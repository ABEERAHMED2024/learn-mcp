# Step 02 Notes

Live MCP URL: https://learn-mcp-step-02.syedabeerahmed.workers.dev/mcp

## What this project is

Step 02 is a remote MCP server for Stockroom, deployed on Cloudflare Workers. It turns the step 01 demo server into a small notes toolset that a model (Claude or ChatGPT) can use to manage account notes.

## What it can do

The server exposes four MCP tools:

- `list_notes` — list saved notes (with `limit` and `sort`: `newest`, `oldest`, `title`).
- `get_note` — fetch one note by its `id`.
- `create_note` — save a new note with a `title` and `body`.
- `delete_note` — delete one note by its `id`.

Notes are stored in a Workers KV namespace bound as `NOTES` (not in Worker memory). Each note is saved as JSON keyed by `note:<id>` and includes `id`, `title`, `body`, `createdAt`, and `updatedAt`.

## How to run, test, and deploy

Run commands from inside `step-02-tool-design/`.

```bash
npm install          # install dependencies
npm run dev          # run locally (cf dev)
npm run typecheck    # generate Worker types + TypeScript check
npm test             # run Vitest tests
npm run deploy       # deploy to Cloudflare (cf deploy)
```

For local MCP testing, point MCP Inspector at the local `/mcp` endpoint (for example `http://localhost:<port>/mcp`). For the deployed server, use the live `/mcp` URL above.

## What else we did in this project

- Copied step 01 into step 02 and renamed it to deploy as `learn-mcp-step-02`.
- Replaced the demo tools with the notes toolset.
- Used precise Zod input schemas (required fields, string limits/trim, enum for sort, id pattern) and clear tool descriptions that say when to use each tool.
- Returned both human-readable `content` and machine-readable `structuredContent` from tools.
- Added tool annotations: `readOnlyHint` on read tools, and destructive/write hints on `create_note`/`delete_note`.
- Added recoverable error handling (`isError` with clear messages and next-step hints) for invalid input, missing notes, invalid stored data, and storage/binding problems.
- Created the KV namespace and added the `NOTES` binding:

```bash
cf kv namespaces create --title learn-mcp-step-02-notes
```

- Added a deliberately bad tool example (`src/bad-create-note-tool.ts`) and a comparison note (`tool-design-comparison.md`) to show why good tool design gets picked more reliably.

## Reflection

i learned why we have to write clear name description and schemas for our tools.
this step was not that hard 
net i will learn resourses and aout prompts
