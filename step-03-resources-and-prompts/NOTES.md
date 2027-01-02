`/mcp` URL: `https://learn-mcp-step-03.syedabeerahmed.workers.dev/mcp`

# Step 03 — Resources and Prompts

## What this step added to the notes server

- **Resources.** Every stored note is readable at `note://<id>`. `resources/list` returns one entry per note, `resources/templates/list` returns the `note://{id}` template, and `resources/read` returns the note as `text/plain` (title, blank line, body). A note that does not exist answers JSON-RPC `-32602`, never an empty `contents` array.
- **List-changed notification.** Creating or deleting a note publishes `notifications/resources/list_changed` through the handler's notify control (`handler.notify.resourcesChanged()`).
- **One prompt.** `summarize_notes`, with an optional `tag` argument. Its messages tell the model to call `list_notes`, read what it needs with `get_note`, and that a single note can also be read as a resource at `note://<id>`.

## Why MCP prompts are rarely used today

Prompts are still in the MCP spec and are not deprecated, but few servers ship them, and MCP's maintainers say they have mostly fallen out of use. Three reasons:

1. **They wait for a person to notice them.** A prompt only runs when someone opens the slash menu or prompt picker and chooses it. Most people never look there, so the workflow sits unused even when it is exactly what they wanted.
2. **Host support varies.** A prompt is shown by the client's UI. An app that supports tools only will never surface it, so a server that puts its best workflow behind a prompt makes it invisible to those users.
3. **The server does no work.** A prompt only returns messages. The actual summarizing happens in the model in the app, so the server cannot cache, enforce limits, or record anything while "running" it.

That is why this step keeps prompts small: one, with an argument, to learn the primitive. Step 10 shows the modern way to ship reusable know-how instead.

## How a skill served over MCP differs (step 10)

| | Prompt (step 3) | Skill over MCP (step 10) |
| --- | --- | --- |
| **Who picks it** | The **user**, from a menu or slash command. | The **model**, when its description matches the task in front of it. |
| **When it loads** | Only when the person chooses it, at the start of that message. | Whenever the model decides the task needs it, mid-conversation, in the user's own words with no menu involved. |
| **How it travels** | As a message template returned by `prompts/get`. | As a `skill://` **resource**, read with `resources/read`. |
| **Why it works better across clients** | Needs host UI for a prompt menu. Apps that show tools only never display it. | Any client that can read resources can serve it, so the same skill works in claude.ai, Claude Desktop and ChatGPT without a menu, and it loads whether or not the user knows its name. |

In short: a prompt is a button a person must find; a skill is guidance the model picks up when the work calls for it.

## How ChatGPT shows it today (tested 2 January 2027)

Connected as a custom MCP server (the connector shows as `step 03`).

- **Tools: yes, and the trace is visible.** All four run. The connector's hidden detail dropdown lists each call by hand: "Listing Saved Account Notes", "Listed saved account notes", "Retrieved account note details". A note created in one turn was read back by its ID in a later turn, so the round trip is real, not the model guessing.
- **Resources: yes, through the `+` menu.** Picking a note from the attachment menu inserts it into the chat and the server's `resources/read` returns its text ("Note found", then the body). So ChatGPT does surface `resources/list`; a client that showed tools only would not.
- **Prompts: no menu.** Typing `summarize_notes` as plain text gets "I checked the available Step-03 actions. There is no separate summarize_notes action" — it searched the **tools**, not the prompts, and then summarised with `list_notes` + `get_note` instead. The prompt is on the server (`prompts/list` returns it) but ChatGPT has no prompt picker to show it in. This is the second reason above, observed live.
- **Notifications: not received.** ChatGPT never opens a `subscriptions/listen` stream, so `notifications/resources/list_changed` cannot reach it. It just re-asks `resources/list`. Expected, not a fault.

### Claude Desktop (tested 2 January 2027)

- **Tools: yes.** `list_notes` → `get_note` by ID works, and the trace is visible. `claude1.png` shows `List notes` and `Get note` running under "Used step 03 integration".
- **Prompts: yes, completely.** `claude.png` shows the `Enter prompt inputs` dialog for `summarize_notes` — the description and the **Tag** field come straight from the prompt's `argsSchema`, so the host built a form from our schema. `claude1.png` shows it running: the prompt is read, the tools are called, and the answer comes back with the summary, follow-up actions and the list of notes used.
- **Resources: no picker.** The `+` menu offers no note to attach, so a note cannot be added as a resource in Claude Desktop today — the same kind of client gap as ChatGPT's missing prompt menu, in the other direction. The note data is still fully reachable through the tools, and `resources/list` / `resources/read` were verified against the deployed server and used in ChatGPT (`chatgpt.png`).

## One gap we found: `get_note` does not put the body in its text

`get_note` returns `content[0].text` as `Note "<title>" (id: …, updated: …).` and puts the whole note, body included, in `structuredContent`. Claude Desktop shows the model the text block only, so the model answered *"it returned a title but no body"* — visible in `claude1.png`. That answer was accurate, not a storage bug: the body is stored, and `resources/read` returns the full text, which is why the attached resource answered correctly in ChatGPT (`chatgpt.png`).

The lesson is that `structuredContent` is a bonus and `content[0].text` is the contract every client renders — a tool whose text says less than the answer works in one client and fails in another, and we watched that happen across two clients on the same server. The fix is one line: return `formatNoteText(note)` as the text, the same text `resources/read` already uses. We left the code unchanged for this step and recorded the finding here instead.

## Which primitive is each feature?

| Feature | Primitive | Why it belongs there |
| --- | --- | --- |
| `list_notes` | **Tool** | The model decides when to run it: it needs IDs before it can read or delete anything, and it chooses `limit`/`sort` while reasoning. A person who only wants to browse uses the resource list instead. |
| `get_note` | **Tool** | Parameterized by an ID the model picks, with no person attaching anything first. Read-only, but still a call the model makes on demand. |
| `create_note` | **Tool** | It writes to KV, so it has a side effect. Resources are read-only and a prompt only builds messages, so neither can do this job. |
| `delete_note` | **Tool** | Also a side effect, and a destructive one; its annotations tell the host that. |
| Each note at `note://<id>` | **Resource** | Read-only data at a fixed address that a person or the host app attaches to a chat **on purpose**. The model does not "call" it. |
| The entries in `resources/list` | **Resource** | The same notes, browsable, produced by the `note://{id}` template's list callback — for clients that show resources and let people pick. |
| `summarize_notes` | **Prompt** | A named message template with an argument that a **person** picks to start one repeated task. It returns messages and does nothing else. |
| `notifications/resources/list_changed` | *Not a primitive* | Part of the resources capability: it tells listening clients the list moved. You neither pick it nor call it. |

## What should move

1. **`summarize_notes` → a skill (step 10).** It is a procedure, not data, and that is exactly what skills are for. A skill is chosen by the model when the task needs it, needs no prompt menu, and travels as a `skill://` resource read with `resources/read`, so it works in every client this server targets. The prompt stays here only so the primitive is learned; when step 10 lands, this workflow should move.
2. **The `tag` argument → rename to `keyword`, or add a real tag to notes.** The prompt promises a filter the store does not have: notes carry only `title` and `body`, so the model has to match the word itself. Either call it `keyword` (honest about what it does) or add a `tag` field to the note record, the tool schemas and the resources — a data change, not a primitive change.
3. **`delete_note` → a confirmation, later.** It is the one tool that should not run on the model's word alone. Step 16 adds elicitation-based confirmation for destructive actions; today only its description asks the model to double-check the ID. Again not a move between the three primitives, but the next change this server needs.
4. **Nothing else should move.** The same note data is deliberately reachable three ways — tool, resource, prompt-driven workflow. That overlap is the point of the step: each route has a different controller (model, app or person), so removing one would take away someone's way in. A tools-only client still gets everything through the four tools; a resources-only client still gets every note through `resources/list` and `resources/read`.

## Reflection 
i learn how to use prompts and resourses wisely to get a better result.
hard part was to direct the ai to use tools as we directed.
next i will learn authentication and login.