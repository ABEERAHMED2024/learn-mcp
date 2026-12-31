# Tool design comparison: good vs deliberately bad

This compares the real `create_note` tool (`src/index.ts`) with a deliberately bad version (`src/bad-create-note-tool.ts`).

## Side by side

| Aspect | Good: `create_note` | Bad: `do_thing` |
|---|---|---|
| Name | `create_note` — says the action and the resource. | `do_thing` — vague; could mean anything. |
| Description | Explains when to use it ("record/save/remember account information") and when not to ("Do not use for reading or deleting notes"). | None — the model must guess from the name alone. |
| Input schema | `title` and `body` are required, trimmed, with clear limits (1–120, 1–4000) and field descriptions. | `title`, `body`, `stuff` all optional, no limits, no descriptions; unclear what matters. |
| Safety metadata | `readOnlyHint: false`, `destructiveHint: false`, `idempotentHint: false` — tells the host this writes but does not delete. | No annotations — host cannot make an informed permission choice. |
| Output | Short human-readable summary **and** `structuredContent` with the saved note (including generated `id`). | Only vague text (`"done: ..."`) — hard for the model/client to reuse the note ID. |
| Errors | Invalid input / storage failures return `isError` with a recoverable message and an example of what to pass. | No validation or recoverable error path. |

## Why the good version gets called correctly more often

1. **The model picks by name + description.** When a user says "save a note about this call", `create_note` matches the intent directly. `do_thing` gives no signal, so the model may skip it, pick the wrong tool, or guess at arguments.
2. **A tight schema prevents bad calls.** Required fields, length limits, and descriptions tell the model exactly what to send. A loose schema invites missing/empty fields (`title` omitted, or everything stuffed into `stuff`), which causes ambiguous or useless records.
3. **"When not to use it" avoids misfires.** The good description says not to use `create_note` for reading or deleting, so the model is less likely to call it for "show my notes" or "delete that note".
4. **Structured output makes the next step reliable.** Returning the created note (with `id`) in `structuredContent` lets the model immediately follow up with `get_note`/`delete_note` when asked. A vague "done" text forces guessing.
5. **Recoverable errors teach the next attempt.** A clear error like "provide a non-empty title..." lets the model fix the call. Throwing or returning vague failures wastes turns and can make the model give up.

The result: the good tool is easier to *select*, easier to *call correctly*, and easier to *recover from* when something is wrong.
