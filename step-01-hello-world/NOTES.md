https://learn-mcp-step-01.syedabeerahmed.workers.dev/mcp

# Step 01 notes

## What this is
Minimal remote MCP server (TypeScript, Cloudflare Workers, Streamable HTTP) with no auth.
- Endpoint: `/mcp` (stateless `createMcpHandler` from `agents/mcp/server`, MCP SDK v2 `@modelcontextprotocol/server`)
- Tools: `greet` (required `name`) and `get_time` (optional IANA `timezone`, defaults to UTC)

## Run locally
```powershell
npm install
npx cf dev --port 5173
```
- Local MCP endpoint: `http://localhost:5173/mcp`

To open MCP Inspector (separate terminal):
```powershell
npx @modelcontextprotocol/inspector --web --transport http --server-url http://localhost:5173/mcp
```
Open the full printed URL including `?MCP_INSPECTOR_API_TOKEN=...`. In Inspector use Transport **Streamable HTTP** and URL `http://localhost:5173/mcp`.
Note: enter `timezone` as `Asia/Karachi` (no surrounding quotes) in the form field.

## Test
```powershell
npm run typecheck   # cf workers types && tsc (TS7, noEmit)
npm test            # Vitest + @cloudflare/vitest-plugin (Workers runtime)
```

## Deploy
```powershell
npx cf auth login   # approve in browser if not already signed in
npx cf deploy
```

## Deployed MCP URL
- Worker: `https://learn-mcp-step-01.syedabeerahmed.workers.dev`
- MCP endpoint (use in Claude/ChatGPT): `https://learn-mcp-step-01.syedabeerahmed.workers.dev/mcp`

## Reflection
- i learned how to build a custom mcp server with the help of opencode ai assistant as per bootcamp instructions.
- the hard part was when opencode lose the context of the given prompt and respond change as compare to the response i was expecting and after iterating my prompt i get the results i want.
- next i will learn the resourses which are given in the start of step 01 hello world learn mcp repo to understand mcp http json.  