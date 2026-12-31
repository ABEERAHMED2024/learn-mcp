import {
	CLIENT_CAPABILITIES_META_KEY,
	CLIENT_INFO_META_KEY,
	PROTOCOL_VERSION_META_KEY,
} from "@modelcontextprotocol/server";
import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

const PROTOCOL_VERSION = "2026-07-28";

interface ToolCallParams {
	name: string;
	arguments: Record<string, string>;
}

type RpcParams = ToolCallParams | Record<string, never>;

interface CallToolBody {
	result?: {
		content?: Array<{ text?: string }>;
		structuredContent?: { name?: string; timezone?: string; time?: string };
	};
}

interface ListToolsBody {
	result?: {
		tools?: Array<{
			name: string;
			description?: string;
			inputSchema?: {
				required?: Array<string>;
				properties?: Record<string, { type?: string; description?: string }>;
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
					[CLIENT_INFO_META_KEY]: { name: "step-01-test", version: "1.0.0" },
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

it("lists both tools with clear descriptions and the expected input fields", async () => {
	const response = await postRpc(1, "tools/list", {});
	const body = await response.json<ListToolsBody>();
	const tools = body.result?.tools ?? [];
	expect(tools.map((tool) => tool.name).sort()).toEqual(["get_time", "greet"]);

	const greet = tools.find((tool) => tool.name === "greet");
	expect(greet?.description).toContain("greeted");
	expect(greet?.inputSchema?.required).toEqual(["name"]);
	expect(greet?.inputSchema?.properties).toHaveProperty("name");

	const getTime = tools.find((tool) => tool.name === "get_time");
	expect(getTime?.description).toContain("IANA");
	expect(getTime?.inputSchema?.required ?? []).not.toContain("timezone");
	expect(getTime?.inputSchema?.properties).toHaveProperty("timezone");
});

it("answers 20 concurrent greet calls with each caller's own name", async () => {
	const names = Array.from({ length: 20 }, (_, i) => `Guest-${i + 1}`);
	const responses = await Promise.all(
		names.map(async (name, i) => {
			const response = await postRpc(i + 1, "tools/call", {
				name: "greet",
				arguments: { name },
			});
			expect(response.status).toBe(200);
			return response.json<CallToolBody>();
		}),
	);

	responses.forEach((body, i) => {
		expect(body.result?.content?.[0]?.text).toContain(names[i]);
		expect(body.result?.structuredContent?.name).toBe(names[i]);
	});
});

it("returns the current time in UTC by default and in a named IANA zone", async () => {
	const utc = await postRpc(1, "tools/call", {
		name: "get_time",
		arguments: {},
	});
	const utcBody = await utc.json<CallToolBody>();
	expect(utcBody.result?.structuredContent?.timezone).toBe("UTC");
	expect(utcBody.result?.structuredContent?.time).toBeTruthy();

	const karachi = await postRpc(2, "tools/call", {
		name: "get_time",
		arguments: { timezone: "Asia/Karachi" },
	});
	const karachiBody = await karachi.json<CallToolBody>();
	expect(karachiBody.result?.structuredContent?.timezone).toBe("Asia/Karachi");
	expect(karachiBody.result?.structuredContent?.time).toBeTruthy();
});
