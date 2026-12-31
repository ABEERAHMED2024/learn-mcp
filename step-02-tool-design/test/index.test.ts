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

type RpcParams = ToolCallParams | Record<string, never>;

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
	if ("name" in params && typeof params.name === "string") {
		headers["mcp-name"] = params.name;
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
					[CLIENT_INFO_META_KEY]: { name: "step-02-test", version: "1.0.0" },
					[CLIENT_CAPABILITIES_META_KEY]: {},
				},
			},
		}),
	});
	return exports.default.fetch(request).then(async (response) => {
		if (!response.ok) {
			throw new Error(`MCP request failed (${response.status}): ${await response.text()}`);
		}
		return response;
	});
}

async function callTool(id: number, name: string, arguments_: Record<string, unknown>) {
	const response = await postRpc(id, "tools/call", { name, arguments: arguments_ });
	return response.json<CallToolBody>();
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
