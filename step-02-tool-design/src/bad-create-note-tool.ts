import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Deliberately BAD tool design for comparison only. Do not register this in the server.
// Problems: vague name, no description, loose schema, no annotations, no structured output.
export function registerBadCreateNoteTool(server: McpServer): void {
	server.registerTool(
		"do_thing",
		{
			// No title/description: the model has no guidance on when (or when not) to use this.
			inputSchema: z.object({
				// Loose schema: everything optional, no lengths/formats, unclear field names.
				title: z.string().optional(),
				body: z.string().optional(),
				stuff: z.string().optional(),
			}),
		},
		async (input) => {
			// No validation or recoverable error; returns only unstructured text.
			return {
				content: [{ type: "text", text: `done: ${input.title ?? input.stuff ?? "ok"}` }],
			};
		},
	);
}
