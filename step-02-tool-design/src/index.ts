import { env } from "cloudflare:workers";
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

interface Note {
	id: string;
	title: string;
	body: string;
	createdAt: string;
	updatedAt: string;
}

const noteIdSchema = z
	.string()
	.trim()
	.min(1, "note id is required")
	.max(100)
	.regex(/^[A-Za-z0-9._:-]+$/, "note id must use letters, numbers, '.', '_', ':' or '-'")
	.describe("The note's unique ID, returned by create_note or list_notes.");

const noteSchema = z.object({
	id: z.string(),
	title: z.string(),
	body: z.string(),
	createdAt: z.string(),
	updatedAt: z.string(),
});

type NoteLookup =
	| { status: "found"; note: Note }
	| { status: "not_found" }
	| { status: "invalid"; message: string };

function toolError(message: string) {
	return {
		isError: true as const,
		content: [{ type: "text" as const, text: message }],
	};
}

function asErrorMessage(error: unknown): string {
	return error instanceof Error ? error.message : "Unknown error";
}

function formatIssues(issues: Array<{ path: PropertyKey[]; message: string }>): string {
	return issues
		.map((issue) => `${issue.path.length > 0 ? issue.path.join(".") : "input"}: ${issue.message}`)
		.join("; ");
}

function invalidInput(tool: string, issues: Array<{ path: PropertyKey[]; message: string }>, hint: string) {
	return toolError(`Invalid input for ${tool}: ${formatIssues(issues)}. ${hint}`);
}

const listNotesInputSchema = z.object({
	limit: z
		.number()
		.int()
		.min(1)
		.max(50)
		.default(10)
		.describe("Maximum number of notes to return (1-50). Defaults to 10."),
	sort: z
		.enum(["newest", "oldest", "title"])
		.default("newest")
		.describe(
			"Sort order: 'newest' (most recently updated first), 'oldest' (least recently updated first), or 'title' (A-Z by title). Defaults to 'newest'.",
		),
});
const listNotesOutputSchema = z.object({
	notes: z.array(noteSchema),
	count: z.number().int(),
});

const getNoteInputSchema = z.object({
	id: noteIdSchema,
});
const getNoteOutputSchema = z.object({
	note: noteSchema,
});

const createNoteInputSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, "title must not be empty")
		.max(120)
		.describe("Short note title, for example 'Karachi Foods follow-up'. Max 120 characters."),
	body: z
		.string()
		.trim()
		.min(1, "body must not be empty")
		.max(4000)
		.describe("The note content. Max 4000 characters."),
});
const createNoteOutputSchema = z.object({
	note: noteSchema,
});

const deleteNoteInputSchema = z.object({
	id: noteIdSchema,
});
const deleteNoteOutputSchema = z.object({
	deleted: z.boolean(),
	id: z.string(),
});

function noteKey(id: string): string {
	return `note:${id}`;
}

function asNotesEnv(value: unknown): { NOTES: KVNamespace } {
	const candidate = value as { NOTES?: KVNamespace };
	if (!candidate || typeof candidate.NOTES !== "object" || candidate.NOTES === null) {
		throw new Error(
			"NOTES KV binding is missing. Add a NOTES KV namespace binding in cloudflare.config.ts and redeploy/restart dev.",
		);
	}
	return { NOTES: candidate.NOTES };
}

function parseStoredNote(value: string, id: string): NoteLookup {
	try {
		const parsed = JSON.parse(value) as Partial<Note>;
		if (
			typeof parsed.id !== "string" ||
			typeof parsed.title !== "string" ||
			typeof parsed.body !== "string" ||
			typeof parsed.createdAt !== "string" ||
			typeof parsed.updatedAt !== "string"
		) {
			return {
				status: "invalid",
				message: `Note "${id}" is stored in an invalid format. Delete it and create it again.`,
			};
		}
		if (parsed.id !== id) {
			return {
				status: "invalid",
				message: `Note "${id}" is stored with a mismatched id. Delete it and create it again.`,
			};
		}
		return { status: "found", note: parsed as Note };
	} catch {
		return {
			status: "invalid",
			message: `Note "${id}" could not be read because its stored data is corrupted. Delete it and create it again.`,
		};
	}
}

async function readNote(id: string): Promise<NoteLookup> {
	const { NOTES } = asNotesEnv(env);
	const value = await NOTES.get(noteKey(id), "text");
	if (value === null) {
		return { status: "not_found" };
	}
	return parseStoredNote(value, id);
}

async function writeNote(note: Note): Promise<void> {
	const { NOTES } = asNotesEnv(env);
	await NOTES.put(noteKey(note.id), JSON.stringify(note));
}

function formatNoteSummary(note: Note): string {
	return `- ${note.title} (id: ${note.id}, updated: ${note.updatedAt})`;
}

// A fresh server per request: an MCP server is bound to one connection, so
// reusing one across concurrent requests makes calls interfere with each other.
function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-02",
		version: "1.0.0",
	});

	server.registerTool(
		"list_notes",
		{
			title: "List notes",
			description:
				"List saved account notes. Use when the user asks to see, browse, or find existing notes. Returns note IDs needed by get_note and delete_note. Does not read full note bodies in bulk beyond the stored note records; use get_note for one specific note.",
			inputSchema: listNotesInputSchema,
			outputSchema: listNotesOutputSchema,
			annotations: { readOnlyHint: true },
		},
		async (rawInput) => {
			const parsed = listNotesInputSchema.safeParse(rawInput ?? {});
			if (!parsed.success) {
				return invalidInput(
					"list_notes",
					parsed.error.issues,
					'Use limit 1-50 and sort "newest", "oldest", or "title". Example: {"limit":10,"sort":"newest"}.',
				);
			}
			const { limit, sort } = parsed.data;
			try {
				const { NOTES } = asNotesEnv(env);
				const listed = await NOTES.list({ prefix: "note:", limit: 100 });
				const notes = (
					await Promise.all(listed.keys.map((key) => NOTES.get(key.name, "text")))
				)
					.flatMap((value, index) => {
						if (value === null) {
							return [];
						}
						const id = listed.keys[index]?.name.replace(/^note:/, "") ?? "unknown";
						const parsed = parseStoredNote(value, id);
						return parsed.status === "found" ? [parsed.note] : [];
					})
					.sort((a, b) => {
						if (sort === "title") {
							return a.title.localeCompare(b.title);
						}
						const diff = Date.parse(a.updatedAt) - Date.parse(b.updatedAt);
						return sort === "oldest" ? diff : -diff;
					})
					.slice(0, limit);

				const text =
					notes.length === 0
						? "No notes found. Use create_note to save one."
						: `Found ${notes.length} note(s):\n${notes.map(formatNoteSummary).join("\n")}`;

				return {
					content: [{ type: "text", text }],
					structuredContent: { notes, count: notes.length },
				};
			} catch (error) {
				return toolError(
					`Could not list notes: ${asErrorMessage(error)}. Check that the NOTES KV binding is configured, then try again.`,
				);
			}
		},
	);

	server.registerTool(
		"get_note",
		{
			title: "Get note",
			description:
				"Get one account note by its ID. Use when the user asks to read or recall a specific note and you already know the note ID (from list_notes or create_note). Returns a recoverable error if the ID does not exist or the stored note is invalid.",
			inputSchema: getNoteInputSchema,
			outputSchema: getNoteOutputSchema,
			annotations: { readOnlyHint: true },
		},
		async ({ id }) => {
			try {
				const result = await readNote(id);
				if (result.status === "not_found") {
					return toolError(
						`Note "${id}" was not found. Use list_notes to see available note IDs, or create_note to save a new note.`,
					);
				}
				if (result.status === "invalid") {
					return toolError(result.message);
				}
				const note = result.note;
				return {
					content: [
						{
							type: "text",
							text: `Note "${note.title}" (id: ${note.id}, updated: ${note.updatedAt}).`,
						},
					],
					structuredContent: { note },
				};
			} catch (error) {
				return toolError(
					`Could not read note "${id}": ${asErrorMessage(error)}. Check the NOTES KV binding and try again.`,
				);
			}
		},
	);

	server.registerTool(
		"create_note",
		{
			title: "Create note",
			description:
				"Create and save a new account note. Use when the user asks to record, save, or remember account information (for example a call summary or follow-up). Do not use for reading or deleting notes.",
			inputSchema: createNoteInputSchema,
			outputSchema: createNoteOutputSchema,
			annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
		},
		async (rawInput) => {
			const parsed = createNoteInputSchema.safeParse(rawInput);
			if (!parsed.success) {
				return invalidInput(
					"create_note",
					parsed.error.issues,
					'Provide a non-empty title (max 120 chars) and body (max 4000 chars). Example: {"title":"Karachi Foods follow-up","body":"Called Ali..."}',
				);
			}
			const { title, body } = parsed.data;
			try {
				const now = new Date().toISOString();
				const note: Note = {
					id: crypto.randomUUID(),
					title,
					body,
					createdAt: now,
					updatedAt: now,
				};
				await writeNote(note);
				return {
					content: [
						{
							type: "text",
							text: `Saved note "${note.title}" (id: ${note.id}).`,
						},
					],
					structuredContent: { note },
				};
			} catch (error) {
				return toolError(
					`Could not save the note: ${asErrorMessage(error)}. Check the NOTES KV binding and try again.`,
				);
			}
		},
	);

	server.registerTool(
		"delete_note",
		{
			title: "Delete note",
			description:
				"Delete one account note by its ID. Use only when the user clearly asks to remove or delete a specific note. This action is permanent for the stored note; confirm the right note ID with get_note or list_notes first when there is any doubt.",
			inputSchema: deleteNoteInputSchema,
			outputSchema: deleteNoteOutputSchema,
			annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
		},
		async (rawInput) => {
			const parsed = deleteNoteInputSchema.safeParse(rawInput);
			if (!parsed.success) {
				return invalidInput(
					"delete_note",
					parsed.error.issues,
					'Provide the note id to delete (from list_notes/get_note). Example: {"id":"<note-id>"}.',
				);
			}
			const { id } = parsed.data;
			try {
				const { NOTES } = asNotesEnv(env);
				const existing = await readNote(id);
				if (existing.status === "not_found") {
					return toolError(
						`Note "${id}" was not found, so nothing was deleted. Use list_notes to see available note IDs.`,
					);
				}
				if (existing.status === "invalid") {
					await NOTES.delete(noteKey(id));
					return {
						content: [
							{
								type: "text",
								text: `Note "${id}" had invalid stored data and was removed. You can create a new note with create_note.`,
							},
						],
						structuredContent: { deleted: true, id },
					};
				}
				await NOTES.delete(noteKey(id));
				return {
					content: [{ type: "text", text: `Deleted note "${existing.note.title}" (id: ${id}).` }],
					structuredContent: { deleted: true, id },
				};
			} catch (error) {
				return toolError(
					`Could not delete note "${id}": ${asErrorMessage(error)}. Check the NOTES KV binding and try again.`,
				);
			}
		},
	);

	return server;
}

// Created once at module level: the handler holds no request data, only the
// factory that builds each request's server.
const handler = createMcpHandler(createServer, { route: "/mcp" });

export default {
	fetch(request, env, ctx) {
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler;
