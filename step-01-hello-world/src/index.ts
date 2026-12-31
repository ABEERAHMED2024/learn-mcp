import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const greetInputSchema = z.object({
	name: z
		.string()
		.min(1, "name must not be empty")
		.max(100)
		.describe("The name to greet, for example a person's first name."),
});
const greetOutputSchema = z.object({
	greeting: z.string(),
	name: z.string(),
});

const getTimeInputSchema = z.object({
	timezone: z
		.string()
		.min(1)
		.max(100)
		.describe("IANA time zone name, for example Europe/London or Asia/Karachi. Defaults to UTC.")
		.optional(),
});
const getTimeOutputSchema = z.object({
	timezone: z.string(),
	time: z.string(),
});

// A fresh server per request: an MCP server is bound to one connection, so
// reusing one across concurrent requests makes calls interfere with each other.
function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-01",
		version: "1.0.0",
	});

	server.registerTool(
		"greet",
		{
			title: "Greet",
			description:
				"Return a friendly welcome for a given name. Use when the user asks to be greeted or welcomed by name; it does not look up any account or personal data.",
			inputSchema: greetInputSchema,
			outputSchema: greetOutputSchema,
			annotations: { readOnlyHint: true },
		},
		({ name }) => {
			const cleanName = name.trim();
			if (cleanName.length === 0) {
				return {
					isError: true,
					content: [{ type: "text", text: "Please provide a non-empty name." }],
				};
			}
			const greeting = `Hello, ${cleanName}! Welcome to Stockroom.`;
			return {
				content: [{ type: "text", text: greeting }],
				structuredContent: { greeting, name: cleanName },
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get current time",
			description:
				"Return the current date and time, optionally in a named IANA time zone (for example Europe/London or Asia/Karachi). Defaults to UTC. Use for 'what time is it' questions; it does not create or change anything.",
			inputSchema: getTimeInputSchema,
			outputSchema: getTimeOutputSchema,
			annotations: { readOnlyHint: true },
		},
		({ timezone }) => {
			const zone = timezone?.trim() || "UTC";
			let time: string;
			try {
				time = new Intl.DateTimeFormat("en-GB", {
					timeZone: zone,
					dateStyle: "full",
					timeStyle: "medium",
				}).format(new Date());
			} catch {
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `Unknown IANA time zone "${zone}". Use a name like "Europe/London" or "Asia/Karachi", or omit timezone for UTC.`,
						},
					],
				};
			}
			return {
				content: [{ type: "text", text: `Current time in ${zone}: ${time}` }],
				structuredContent: { timezone: zone, time },
			};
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
