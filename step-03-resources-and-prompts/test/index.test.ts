import {
	CLIENT_CAPABILITIES_META_KEY,
	CLIENT_INFO_META_KEY,
	PROTOCOL_VERSION_META_KEY,
} from "@modelcontextprotocol/server";
import { env, exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

const PROTOCOL_VERSION = "2026-07-28";

interface ToolCallParams {
	name: string;
	arguments: Record<string, unknown>;
}

type RpcParams = ToolCallParams | { uri?: string };

interface Note {
	id: string;
	title: string;
	body: string;
	createdAt: string;
	updatedAt: string;
}

interface CallToolBody {
	result?: {
		isError?: boolean;
		content?: Array<{ text?: string }>;
		structuredContent?: {
			note?: Note;
			notes?: Note[];
			count?: number;
			deleted?: boolean;
			id?: string;
		};
	};
}

interface ListToolsBody {
	result?: {
		tools?: Array<{
			name: string;
			description?: string;
			inputSchema?: {
				required?: string[];
				properties?: Record<
					string,
					{ type?: string; description?: string; enum?: string[]; minimum?: number; maximum?: number }
				>;
			};
		}>;
	};
}

// The 2026-07-28 stateless protocol carries version, client info and
// capabilities on each request instead of using an initialize handshake.
function postRpc(id: number, method: string, params: RpcParams) {
	const headers: Record<string, string> = {
		"content-type": "application/json",
		accept: "application/json",
		"mcp-protocol-version": PROTOCOL_VERSION,
		"mcp-method": method,
	};
	// SEP-2243: `Mcp-Name` mirrors `params.name`, `params.uri` or `params.taskId`,
	// so a request that carries one of them must send it as a header too.
	const nameSource = "name" in params ? params.name : "uri" in params ? params.uri : undefined;
	if (typeof nameSource === "string") {
		headers["mcp-name"] = nameSource;
	}
	const request = new Request("https://example.com/mcp", {
		method: "POST",
		headers,
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method,
			params: {
				...params,
				_meta: {
					[PROTOCOL_VERSION_META_KEY]: PROTOCOL_VERSION,
					[CLIENT_INFO_META_KEY]: { name: "step-03-test", version: "1.0.0" },
					[CLIENT_CAPABILITIES_META_KEY]: {},
				},
			},
		}),
	});
	return exports.default.fetch(request).then(async (response) => {
		return response;
	});
}

async function callTool(id: number, name: string, arguments_: Record<string, unknown>) {
	const response = await postRpc(id, "tools/call", { name, arguments: arguments_ });
	if (!response.ok) {
		throw new Error(`MCP request failed (${response.status}): ${await response.text()}`);
	}
	return response.json<CallToolBody>();
}

// Protocol errors (such as reading a note that does not exist) come back as a
// JSON-RPC error answer, so this helper reads the body without throwing.
type RawBody = ReadResourceBody & ListResourcesBody & ListTemplatesBody & ListPromptsBody & GetPromptBody;

async function postRpcRaw(id: number, method: string, params: RpcParams) {
	const response = await postRpc(id, method, params);
	return response.json<RawBody>();
}

interface ReadResourceBody {
	result?: { contents?: Array<{ uri?: string; mimeType?: string; text?: string }> };
	error?: { code?: number; message?: string };
}

interface ListResourcesBody {
	result?: {
		resources?: Array<{ uri?: string; name?: string; description?: string; mimeType?: string }>;
	};
}

interface ListTemplatesBody {
	result?: { resourceTemplates?: Array<{ name?: string; uriTemplate?: string }> };
}

interface ListPromptsBody {
	result?: {
		prompts?: Array<{
			name?: string;
			title?: string;
			description?: string;
			arguments?: Array<{ name?: string; description?: string; required?: boolean }>;
		}>;
	};
}

interface GetPromptBody {
	result?: {
		description?: string;
		messages?: Array<{ role?: string; content?: { type?: string; text?: string } }>;
	};
	error?: { code?: number; message?: string };
}

it("lists the notes tools with clear descriptions and precise input schemas", async () => {
	const response = await postRpc(1, "tools/list", {});
	const body = await response.json<ListToolsBody>();
	const tools = body.result?.tools ?? [];
	expect(tools.map((tool) => tool.name).sort()).toEqual([
		"create_note",
		"delete_note",
		"get_note",
		"list_notes",
	]);

	const create = tools.find((tool) => tool.name === "create_note");
	expect(create?.description?.toLowerCase()).toContain("create");
	expect(create?.description?.toLowerCase()).toContain("note");
	expect(create?.inputSchema?.required?.sort()).toEqual(["body", "title"]);
	expect(create?.inputSchema?.properties?.title?.type).toBe("string");
	expect(create?.inputSchema?.properties?.body?.type).toBe("string");

	const list = tools.find((tool) => tool.name === "list_notes");
	expect(list?.description?.toLowerCase()).toContain("list");
	expect(list?.inputSchema?.required ?? []).toEqual([]);
	expect(list?.inputSchema?.properties?.sort?.enum).toEqual(["newest", "oldest", "title"]);
	expect(list?.inputSchema?.properties?.limit?.minimum).toBe(1);
	expect(list?.inputSchema?.properties?.limit?.maximum).toBe(50);

	const get = tools.find((tool) => tool.name === "get_note");
	expect(get?.description?.toLowerCase()).toContain("id");
	expect(get?.inputSchema?.required).toEqual(["id"]);

	const del = tools.find((tool) => tool.name === "delete_note");
	expect(del?.description?.toLowerCase()).toContain("delete");
	expect(del?.inputSchema?.required).toEqual(["id"]);
});

it("creates, lists, reads, and deletes notes in KV", async () => {
	const created = await callTool(1, "create_note", {
		title: "Karachi Foods follow-up",
		body: "Called Ali. Wants a price list on Friday.",
	});
	const note = created.result?.structuredContent?.note;
	expect(note?.id).toBeTruthy();
	expect(note?.title).toBe("Karachi Foods follow-up");
	expect(note?.body).toContain("price list");
	expect(created.result?.content?.[0]?.text).toContain(note?.id ?? "");

	const listed = await callTool(2, "list_notes", { limit: 10, sort: "newest" });
	expect(listed.result?.structuredContent?.count).toBeGreaterThanOrEqual(1);
	expect(
		listed.result?.structuredContent?.notes?.some((item) => item.id === note?.id),
	).toBe(true);

	const fetched = await callTool(3, "get_note", { id: note?.id });
	expect(fetched.result?.structuredContent?.note?.title).toBe("Karachi Foods follow-up");

	const deleted = await callTool(4, "delete_note", { id: note?.id });
	expect(deleted.result?.structuredContent?.deleted).toBe(true);
	expect(deleted.result?.structuredContent?.id).toBe(note?.id);

	const missing = await callTool(5, "get_note", { id: note?.id });
	expect(missing.result?.isError).toBe(true);
	expect(missing.result?.content?.[0]?.text?.toLowerCase()).toContain("not found");
});

it("stores notes in the NOTES KV binding (not process memory)", async () => {
	const created = await callTool(10, "create_note", {
		title: "Persistent note",
		body: "This should survive because it is in KV.",
	});
	const id = created.result?.structuredContent?.note?.id;
	expect(id).toBeTruthy();

	const stored = await (env as unknown as { NOTES: KVNamespace }).NOTES.get(`note:${id}`, "text");
	expect(stored).toBeTruthy();
	expect(stored).toContain("Persistent note");

	await callTool(11, "delete_note", { id });
});

it("lists notes as resources under a note://{id} template and reads them back", async () => {
	const templates = await postRpcRaw(20, "resources/templates/list", {});
	const uriTemplates = templates.result?.resourceTemplates ?? [];
	expect(uriTemplates.map((template) => template.uriTemplate)).toContain("note://{id}");

	const created = await callTool(21, "create_note", {
		title: "Hotel Lira promise",
		body: "We promised a revised quote by Thursday.",
	});
	const id = created.result?.structuredContent?.note?.id;
	expect(id).toBeTruthy();

	const listed = await postRpcRaw(22, "resources/list", {});
	const uris = (listed.result?.resources ?? []).map((resource) => resource.uri);
	expect(uris).toContain(`note://${id}`);

	const entry = (listed.result?.resources ?? []).find((resource) => resource.uri === `note://${id}`);
	expect(entry?.name).toBe("Hotel Lira promise");
	expect(entry?.mimeType).toBe("text/plain");

	const read = await postRpcRaw(23, "resources/read", { uri: `note://${id}` });
	expect(read.error).toBeUndefined();
	expect(read.result?.contents?.[0]?.text).toContain("revised quote by Thursday");
	expect(read.result?.contents?.[0]?.mimeType).toBe("text/plain");

	await callTool(24, "delete_note", { id });
});

it("answers a missing note resource as a JSON-RPC error, not an empty result", async () => {
	const read = await postRpcRaw(25, "resources/read", { uri: "note://no-such-note" });
	expect(read.result).toBeUndefined();
	expect(read.error?.code).toBe(-32602);
	expect(read.error?.message?.toLowerCase()).toContain("not found");
});

it("offers one summarize_notes prompt whose messages point the model at the tools and resources", async () => {
	const listed = await postRpcRaw(30, "prompts/list", {});
	const prompts = listed.result?.prompts ?? [];
	expect(prompts.map((prompt) => prompt.name)).toEqual(["summarize_notes"]);

	const prompt = prompts[0];
	expect(prompt?.arguments?.map((argument) => argument.name)).toEqual(["tag"]);
	expect(prompt?.arguments?.[0]?.required).toBe(false);

	const tagged = await postRpcRaw(31, "prompts/get", {
		name: "summarize_notes",
		arguments: { tag: "Hotel Lira" },
	});
	expect(tagged.error).toBeUndefined();
	expect(tagged.result?.messages?.[0]?.role).toBe("user");
	const taggedText = tagged.result?.messages?.[0]?.content?.text ?? "";
	expect(taggedText).toContain('mentions "Hotel Lira"');
	expect(taggedText).toContain("list_notes");
	expect(taggedText).toContain("get_note");
	expect(taggedText).toContain("note://");

	const untagged = await postRpcRaw(32, "prompts/get", {
		name: "summarize_notes",
		arguments: {},
	});
	expect(untagged.result?.messages?.[0]?.content?.text).toContain("Cover every note");
});
