# Step 09: Generative UI with MCP Apps

Give the server a face. Tools return interactive React widgets (tables, charts, forms) that render inside the chat in Claude and ChatGPT, and the model picks which widget to show based on what the user asked.

> 🏬 **Stockroom's ask:** Customers' staff find long text tables hard to read in a chat. Stockroom wants real screens (an orders table, a sales chart, an order form) that appear in Claude and ChatGPT when someone asks.

> 🎓 **In a class?** This step is part of **class 8 of 15**, with step 10. Open the [class 8 workspace](../docs/classes/class-08.md) for the day's plan and prompts. In class: instructions 1 to 6. At home: instruction 7. Class learners submit **milestone 3** after class 8. Studying on your own, or in the hackathon? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

This bootcamp is the hands-on companion to [The AI Agent Factory](https://agentfactory.panaversity.org/). Study these lessons from the book **before** you start building this step:

- [20.1 What is an MCP extension?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/what-an-mcp-extension-is/). Extensions, their stages and fallbacks.
- [20.2 When does a screen beat text?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/when-a-screen-beats-text/). When a widget is worth it.
- [20.3 How does a tool get a screen?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/how-an-mcp-app-works/). The `ui://` resource, the tool pointer, the sandbox and messaging.
- [20.6 What can the page reach?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/the-sandbox/). What the iframe can and cannot do.
- [20.9 What if the AI app shows no screens?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/a-text-answer-behind-every-screen/). Making the same widget work in Claude and ChatGPT.

**Official docs.** Keep these open while you build:

- [MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview). The standard for interactive UI in MCP.
- [MCP Apps: build an app](https://modelcontextprotocol.io/extensions/apps/build). Registering `ui://` resources and linking them to tools.
- [Extensions client support matrix](https://modelcontextprotocol.io/extensions/client-matrix). Which clients render MCP Apps today.

**Optional viewing.** Not required, and it adds nothing to the submission checklist:

- [Generative UI for any agent, anywhere: A2UI, AG-UI, MCP Apps, and more](https://www.youtube.com/watch?v=UsMDkEsR-ok) (Google Cloud Tech, a Google Cloud Next 2026 session; the speakers include Ido Salomon, a co-creator of MCP Apps). A survey of the ways an agent can show an interface, MCP Apps among them, with a comparison of when to use which. Watch it for the MCP Apps part and the comparison. The talk also covers A2UI and AG-UI, which need a chat front end you host yourself. This bootcamp teaches MCP Apps only, on purpose: they render inside the AI apps your clients already use, Claude and ChatGPT, through one open standard, so you build no front end of your own. The other approaches are worth knowing about, but they don't change what you build in this step.

## Why this step matters

Text is a poor interface for data. MCP Apps is the open standard for interactive UI in MCP: the server ships an HTML/JS app as a `ui://` resource, and the host renders it in a sandboxed frame. Building with the standard `@modelcontextprotocol/ext-apps` APIs, and nothing client-specific, lets one server work in both Claude and ChatGPT.

## Why this technology in an MCP server: MCP Apps (interactive UI in the chat)

- **What it is.** MCP Apps is the MCP extension for interactive UI. The server registers an HTML/JS app as a `ui://` resource, a tool points to it, and the host renders it in a sandboxed frame inside the chat. It grew out of the community's MCP-UI project and OpenAI's Apps SDK, and it was MCP's first official extension, so the same app works in ChatGPT, Claude, Goose and Visual Studio Code. Real products already ship this way: AllTrails, for example, shows hikes on a map right in the chat ([MCP blog](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/)). We build the apps with React.
- **Why an MCP server uses it.** Text is a poor way to show a table of orders, a chart or a form. MCP Apps lets a tool return a real interface in Claude and ChatGPT, built once with the standard APIs, and lets the widget call tools back through the host.
- **What it solves.** Users get screens they can read and act on without leaving the chat, and you ship one UI that works in both major clients instead of building a separate web app.
- **Alternatives.** Client-specific APIs such as ChatGPT-only `window.openai` calls (we avoid them to stay portable), markdown tables or images in text replies, or a separate web app that users have to switch to.

**In the Agent Factory Stack.** MCP Apps widgets are how a connector-native app shows screens without building a website. See [From a traditional app to a connector-native app](../docs/agent-factory-stack.md#from-a-traditional-app-to-a-connector-native-app) in the stack guide.

## What you will learn

- Explain the MCP Apps model: UI resources, linking a tool to its UI, and the sandboxed iframe
- Build React widgets and bundle them as `ui://` resources
- Pass tool results into a widget, and let the widget call tools back
- Place this step among the three ways to make a screen in book lesson 20.10 (fixed, from approved parts, open): here the model picks one fixed screen per request and fills it with data; step 19 lets it compose from approved parts
- Keep widgets portable across Claude and ChatGPT
- Respect payload size, theming and accessibility inside the chat

## What you will build

Sales widgets for the step 8 server, each showing only the signed-in company's data: an orders table, a sales chart and an order-entry form. The model picks whichever fits the request.

## Key concepts

- **UI resources (`ui://`)**: HTML/JS bundles that the server registers and the host renders.
- **Tool to UI linkage**: How a tool tells the host which UI to show with its result.
- **Widget to host messaging**: Widgets can call tools and send messages back through the host.
- **Fixed, approved-parts and open screens (book lesson 20.10)**: This step builds fixed screens that the model selects. Composing a screen from approved parts comes in step 19. Open screens, where the model writes its own HTML, are out of scope because they are hard to keep safe.

## Outline

1. How MCP Apps works
2. Setting up React and a bundler for widgets
3. Registering a UI resource
4. Linking tools to widgets
5. Two-way communication between widget and server
6. Letting the model choose the widget
7. Portability checklist for Claude and ChatGPT
8. Testing in both clients

## Prerequisites

- [Step 8](../step-08-semantic-search-pgvector/)
- The tools and accounts listed in the [main README](../README.md#prerequisites)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, paste the prompts below as your brief, then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

Every step is built with **Claude in a thread of your bootcamp's Claude project**, working on your local clone (see [How we work](../README.md#how-we-work-local-first-human-in-the-loop)). Follow the instructions in order and paste each prompt into the thread. Read what Claude proposes before you approve it, because understanding the code is the point. Claude never commits or pushes: you review the changes, then commit and push them in GitHub Desktop. The prompts use Anthropic's `build-mcp-server` and `build-mcp-app` skills (see [Built-in skills](../README.md#built-in-skills)).

**1. Start a new thread for this step in your bootcamp's Claude project, then copy your step 8 code into `step-09-generative-ui-mcp-apps/`.**

```text
Copy my step-08 code into step-09-generative-ui-mcp-apps/ and set it up as a new step by following "Copying a step" in AGENTS.md, so it deploys as learn-mcp-step-09 with its own resources and my earlier steps keep working while they are graded. Before you create anything, list what you will copy, rename and create, and tell me anything I have to do by hand.
```

**2. Switch to plan mode and plan the widgets.**

```text
Use the build-mcp-app skill. Plan how to add MCP Apps widgets to this server using React and the standard @modelcontextprotocol/ext-apps APIs only, with nothing Claude-specific or ChatGPT-specific, so it works in both. Propose the build setup for bundling widgets.
```

**3. Set up the widget build.**

```text
Set up a React widget build that outputs self-contained bundles the server can serve as ui:// resources. Add a script that builds the widgets before deploying.
```

**4. Build the first widget.**

```text
Build an OrdersTable widget and link it to list_orders, so the table renders in the chat with the tool's result. Follow the skill's guidance on payload size and theming.
```

**5. Add more widgets.**

```text
Add a SalesChart widget for get_sales_summary and an OrderForm widget that calls create_order from inside the widget. Show how the widget calls the tool back through the host.
```

**6. Let the model choose.**

```text
Improve the tool and widget descriptions so the model picks the table, chart or form based on what the user asks. Give me prompts that should each produce a different widget.
```

**7. Test portability.**

```text
Deploy, then give me a test checklist for Claude (web and Desktop) and ChatGPT covering rendering, theming, tool callbacks and error states. Note anything that behaves differently between clients.
```

## Testing targets

- claude.ai and Claude Desktop (primary)
- ChatGPT (custom MCP server)

## Practice questions

> 🖥️ **[Answer these questions on their own page](https://panaversity.github.io/learn-mcp/practice/step-09.html)**: a case stays on the screen beside its questions, and you see the answer and the reasons after each one.

> 📝 **Practice in the CCDV-F 1.1 style.** Fifteen questions, written like the exam's: each has four options and one right answer. The first eight are on two cases about Stockroom's customers, four on each: read the case, and look for the fact or the constraint that decides each question. The other seven stand alone. Answer them on your own, without AI and without your code open, in about two minutes each. Write your answers on one line in this step's `NOTES.md` (for example `Practice: 1 B, 2 D, 3 A, …`) before you open the answers, then mark them. They were written for this bootcamp, so they are not the exam's own questions, and they aren't graded: they add nothing to this step's submission checklist. These questions were renewed on 27 December 2026, so if you answered them before that day, answer them again before you run step 22's scorer. If you miss one, read the book section its answer names. [Step 22](../step-22-know-the-exam/) brings your scores together by exam domain. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 9` and it asks one question at a time, marks your answer from the key and explains it, offers this step's book quiz questions, and can write new questions on the step's topics. In a class, practice questions are home work.

#### Case 1: Eight clerks and a price list

> Osaka Kitchenware, in Japan, sells pans and knives to restaurants. Its whole list is 60 products. `list_products` returns all of them in one result, with name, code, price and size, and a widget shows them as a table.
>
> Eight clerks answer the phone. Most callers ask for one pan. It is often sold out, and then they want to hear what else there is in that size. `get_stock` gives the number for one pan. It changes all day.
>
> The table is for larger orders. A clerk looks through it and asks Claude about the products in it, for example which of the pans fit into an oven of 40 cm.
>
> Every product has a small line drawing, about 2 KB in size. The drawings are on Stockroom's public image server, and they stay the same for years.
>
> **Constraints**
>
> 1. During a call, the clerk must have the whole answer in one look.
> 2. The table must show the drawings even when the image server is down.

**1.** A designer offers to improve `get_stock`. What should a clerk see when Claude uses it? *Choose one.*

- **A.** The number, above a chart of its past sales
- **B.** The number, in a table with similar pans
- **C.** The number, in a sentence, with no widget
- **D.** The number, on a card with the pan's drawing

**2.** What should the text part of the result of `list_products` hold? *Choose one.*

- **A.** The five cheapest products, and a total of 60
- **B.** The number of products, and what the table shows
- **C.** The 60 products, with all that the table shows
- **D.** The 60 products, as the HTML code of the table

**3.** The table gets a new button, "Most in stock first". What should happen when a clerk presses it? *Choose one.*

- **A.** The page sends Claude a message to sort the rows
- **B.** The page asks the app to call a tool, and then sorts
- **C.** The page shows a second list, sent with the first
- **D.** The page sorts the rows that it already has

**4.** How should the pictures get into the table? *Choose one.*

- **A.** By their address, with the image server on the page's allowed list
- **B.** Inside the page's HTML file, which is built at each deploy
- **C.** Inside the tool's result, with each picture written as base64 text
- **D.** By their address, with no allowed list, since the pictures are public

#### Case 2: Uniforms for a whole school

> Durban Uniforms, in South Africa, makes school uniforms. An order from a school has 60 to 200 lines, one for each pupil. Before it goes out, the clerk compares it with the school's own list. Many mistakes show only when all lines of a class are on the screen together.
>
> Clerks change sizes in two ways. Some of them click in a small order form in the chat. Others type a request, such as "Make all jackets for Grade 8 one size larger."
>
> The packers have a tablet, and a widget that shows the lines to pack. The hall is loud and they wear gloves, so they never speak or type to the app. They tap on a line when they want Claude to explain it. The boxes on the shelves have no text. They have stickers, with one colour for each size.
>
> **Constraints**
>
> 1. The clerks' chat app shows every widget in a small panel. It can't open one in full size.
> 2. A packer must find the right box by the widget, also in the evening, when the tablets change to dark mode.
> 3. Some packers can't tell red from green. They learn the place of each size on the shelf.

**5.** The order form has a button that calls `change_size`. To whom should the server offer this tool? *Choose one.*

- **A.** To the model only, so the chat shows each change
- **B.** To the page only, since a button calls it
- **C.** To both the model and the page, as one tool
- **D.** To the page only, and name it in the instructions

**6.** How should an order open for the check against the school's list? *Choose one.*

- **A.** In the chat, as a small box that scrolls to every line
- **B.** In the chat, five lines at a time, with a Next button
- **C.** On Stockroom's own website, through a link in the chat
- **D.** In the chat, with a button that opens it in full size

**7.** A packer taps on a line that is marked "late". What should the page send at that moment? *Choose one.*

- **A.** A screen update that names this line
- **B.** A chat message that asks about this line
- **C.** A screen update with all the lines on show
- **D.** A tool call that loads the line once more

**8.** The packers' widget shows a label with the size on each line. How should this label look? *Choose one.*

- **A.** In the app's theme colours, with the size written on it
- **B.** In the sticker's colour, with the size written on it
- **C.** In the sticker's colour, with no text, as on the boxes
- **D.** In the sticker's colour by day, and the app's at night

#### Single questions

**9.** A `show_orders` tool is meant to display an orders table widget. In Claude, the tool returns data, but no widget appears. The `ui://orders-table` resource exists. What is the most likely missing piece? *Choose one.*

- **A.** The tool's metadata doesn't name the `ui://` resource, so the host has no screen to show
- **B.** The host caches each connector's tool list, so the widget appears only after the connector is re-added
- **C.** The tool returns no `structuredContent`, and hosts render a widget only when that field is present
- **D.** The server didn't send a list-changed notification after the widget had first been rendered

**10.** A team wants a CI job where Claude Code fixes lint errors in the widgets and the pipeline reads what it changed. Nobody watches the job. How should they run Claude Code? *Choose one.*

- **A.** Headless with `-p` and plain text output, which the pipeline searches with grep
- **B.** Headless with all permission checks turned off, so the job never stops for a prompt
- **C.** Headless with `-p` and JSON output, allowing the same tools a developer uses
- **D.** Headless with `-p`, a JSON output format and only the tools the job needs allowed

**11.** A customer's name contains `<img src=x onerror=alert(1)>`. The orders widget shows it with `innerHTML`, and the script runs. What should the widget do? *Choose one.*

- **A.** Strip the word `onerror` from names on the server, and keep using `innerHTML` in the widget
- **B.** Show only names that pass a list of allowed characters, and hide customers whose names fail it
- **C.** Ask the model to clean each name before the widget receives the result of the tool call
- **D.** Render untrusted text as text, for example with React's normal rendering, never as HTML

**12.** A learner starts a thread for step 9 in a folder on their laptop, then closes the lid and goes to class. What happens to that thread? *Choose one.*

- **A.** It moves itself to the cloud and finishes the widget work there in the meantime
- **B.** It keeps running, because a project runs all its threads on Anthropic's servers
- **C.** It pauses while the computer sleeps, and carries on once the laptop is awake
- **D.** It ends with an error, and the unsaved work in the folder is lost

**13.** A user asks "show me last month's orders", and the model calls the sales chart tool instead of the orders table tool. Both widgets render correctly when called directly. Which fix is most direct? *Choose one.*

- **A.** Merge the two tools into one that returns both widgets, so the right one is always on screen
- **B.** Rewrite each tool's description to say which question it answers and which screen it shows
- **C.** Add a server instruction that sends order questions to the table tool and sales questions to the chart
- **D.** Set `tool_choice` so that the table tool is preferred when a question mentions orders

**14.** A team asks how to test a widget before trying it in Claude and ChatGPT. Which approach fits the book's advice? *Choose one.*

- **A.** Type-check the widget bundle and run its linter, then try it once in Claude
- **B.** Deploy to a preview Worker and click through it in Claude with a colleague
- **C.** Test the page in a test host with sample results, and check each of its states
- **D.** Take a screenshot of the widget in one client and compare it with the designer's mock-up

**15.** A delete button in the orders widget calls `delete_order`. The tool is marked as app-only, so the model never sees it. Is that enough protection? *Choose one.*

- **A.** No: the server must still check the role, then confirm the delete, as anyone can call the tool
- **B.** Yes: a tool the model can't see can only be called from the widget, which shows the button to admins only
- **C.** Yes, as long as the widget itself checks the user's role before it shows the delete button to them
- **D.** No: app-only tools are refused by ChatGPT, so the delete button must be removed from the widget

### Answers

<details>
<summary>Open the answers only after you have answered all fifteen</summary>

**1. B.** Most calls end with a choice between pans of one size. A table with the similar pans has the whole answer in one look (constraint 1). (A) suits a buyer who plans the next order, not a clerk on the phone. (C) is best when the number is the whole answer. Here the pan is often sold out, and the clerk would have to ask again while the caller waits. (D) looks good, but the caller can't see the drawing, and it doesn't say what else there is. *Domain 2, Applications and Integration (2.2 Application Boundary and Surface Behavior). Read:* [20.2 When does a screen beat text?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/when-a-screen-beats-text/)

**2. C.** The clerks ask Claude about the products after the table appears, and the model reads the text, not the screen. Sixty short rows are not too much. (A) lets the model answer about five products, and the clerks ask about any of them. (B) is a good short text when people only look and click. Here the model could not say which pans fit the oven. (D) holds the same facts, but page code makes them longer and harder to read. *Domain 8, Tools and MCP (8.1 Tool Design and Response Shaping). Read:* [20.9 What if the AI app shows no screens?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/a-text-answer-behind-every-screen/)

**3. B.** The rows hold name, code, price and size, but no stock, and the stock changes all day. So the page has to get the numbers from the server at that moment. (A) uses a turn of the model for a simple click. Typed questions belong in the chat, and a click belongs on the page. (C) is ready at once, but its numbers are as old as the table. (D) is right for a button such as "Sort by price", because every row has its price. No row has its stock. *Domain 8, Tools and MCP (8.2 MCP Server Development and Integration). Read:* [20.3 How does a tool get a screen?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/how-an-mcp-app-works/)

**4. B.** The drawings are small and don't change, so the page can bring them with it: about 120 KB for all 60. Then it needs no image server (constraint 2). (A) is right for big photos that change every day. Here the table would have no pictures whenever the image server is down. (C) doesn't need the image server, but it sends the same 60 drawings again with every result. (D) fails, because the sandbox blocks every address that isn't declared, public or not. *Domain 2, Applications and Integration (2.2 Application Boundary and Surface Behavior). Read:* [20.6 What can the page reach?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/the-sandbox/)

**5. C.** Some clerks click and others type. A typed request needs a tool that the model can see, and a click needs one that the page may call. (A) stops the button, because the app refuses a page's call to such a tool. (B) keeps the model's list short, and it suits a tool that only a button needs. Here the clerks who type could change nothing. (D) tells the model about a tool that the app has left out of its list, so the model can't call it. *Domain 8, Tools and MCP (8.3 Capability Mechanism Selection). Read:* [20.5 Does hiding a tool protect it?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/hidden-is-not-protected/)

**6. C.** A class has to be seen as a whole, and a small panel can't show it. The clerks' app has nothing larger (constraint 1), so this check needs a page of its own. (A) holds all the lines, and it still shows only a few of them at once. (B) is a good size for a panel in a chat. But the clerk could never see a class together. (D) is the best way in an app that can do it, because the clerk stays in the chat. This app can't. *Domain 2, Applications and Integration (2.2 Application Boundary and Surface Behavior). Read:* [20.2 When does a screen beat text?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/when-a-screen-beats-text/)

**7. B.** The tap is the packer's whole question. A chat message starts an answer, as if she had written it, and she will not say or type anything else. (A) is the usual way to tell the model what a person is looking at. But it may wait for the person's next message, and hers never comes. (C) waits in the same way, and doesn't say which line she means. (D) brings the line's data to the page, and Claude explains nothing. *Domain 8, Tools and MCP (8.2 MCP Server Development and Integration). Read:* [20.8 What does the model know about the screen?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/what-the-model-knows-about-the-screen/)

**8. B.** The colour is how a packer finds the box, so it has to stay the same in dark mode (constraint 2). The written size helps those who can't tell the colours apart (constraint 3). (A) is the rule for the rest of the widget. But then nothing on the screen matches the stickers. (C) copies the boxes, and leaves out the packers who can't tell red from green. (D) takes the colour away in the evening, when the packers still need it. *Domain 2, Applications and Integration (2.2 Application Boundary and Surface Behavior). Read:* [20.3 How does a tool get a screen?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/how-an-mcp-app-works/)

**9. A.** A tool links to its screen through its metadata, which names the `ui://` resource. (B) blames a cache, but reconnecting doesn't add a link the tool never declared, (C) invents a rule, since the widget comes from the tool's metadata whatever the result holds, and (D) is about list changes, not rendering. *Domain 8, Tools and MCP (8.2 MCP Server Development and Integration). Read:* [20.3 How does a tool get a screen?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/how-an-mcp-app-works/)

**10. D.** Non-interactive runs use print mode with machine-readable output and a narrow set of allowed tools. (A) gives the pipeline free text to scrape and sets no tool limit, (B) removes every guard on an unwatched job, and (C) gives an unwatched job far more tools than fixing lint needs. *Domain 3, Claude Code (3.1 Claude Code Operation). Read:* [12.7 The same agent outside the app](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/outside-the-app/)

**11. D.** Text you didn't write is shown as text. (A) is a fragile blocklist, (B) hides real customers, and (C) asks the model to do a security job. *Domain 7, Security and Safety (7.1 Prompt Injection and Jailbreak Defense). Read:* [20.7 What if the data holds page code?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/untrusted-text-on-the-screen/)

**12. C.** A thread on your own computer runs only while that computer is awake with Remote Control on. (A) doesn't happen on its own, (B) is true only of cloud threads, and (D) is false: the thread pauses and nothing is lost. *These app details were checked against Anthropic's docs in December 2026, and the app's names may change.* *Domain 3, Claude Code (3.1 Claude Code Operation). Read:* [12.6 Many sessions at once: a coordinator, threads and side chats](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/many-sessions/)

**13. B.** The model chooses screens through the tools' names and descriptions. (A) doubles the payload, (C) adds guidance far from the tools while their descriptions still mislead, and (D) is a Messages API setting, not something a server can set for Claude or ChatGPT. *Domain 6, Prompt and Context Engineering (6.2 Prompt Revision). Read:* [17.2 How does the model pick the right tool?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/a-tool-is-its-description/)

**14. C.** Test the page on its own with sample data first, then in each client. (A) checks the code, not how the page behaves with real results, (B) tests by hand in one client with no fixed sample data, and (D) is one manual look. *Domain 4, Eval, Testing, and Debugging (4.1 Evaluation Design). Read:* [MCP Apps field guide F1, Testing a page](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/field-guide-mcp-apps/#f1-testing-a-page)

**15. A.** Hiding a tool from the model is not access control; the server checks every call, whoever sends it. (B) trusts the screen to protect a tool anyone with a token can call, (C) puts the check in code the user's browser runs, and (D) invents a ChatGPT rule and misses the real problem. *Domain 7, Security and Safety (7.2 Deterministic Guardrails and Least Privilege). Read:* [20.5 Does hiding a tool protect it?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/hidden-is-not-protected/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-09-generative-ui-mcp-apps/` and pushed to your fork
- [ ] No secrets are committed (`.dev.vars.example` only)
- [ ] The server is deployed to your own Cloudflare account and the `/mcp` URL works
- [ ] Tenant isolation: widgets show only the signed-in company's data, and every tool a widget calls re-checks the caller's company
- [ ] It works in claude.ai or Claude Desktop
- [ ] It works in ChatGPT (custom MCP server)
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a React widget (table, chart or form) rendering in the chat in **Claude** and **ChatGPT**
- [ ] NOTES.md starts with this step's live `/mcp` URL
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-09-done` and pushed (in GitHub Desktop: **History**, right-click the commit, **Create Tag…**, then **Push origin**)
- [ ] Submitted once through the [form](https://forms.gle/u1m8F7UjDJxk3J9M6), or your response there updated: fork URL, the last step you completed and its live server URL (see [SUBMITTING.md](../SUBMITTING.md#8-submit-your-work))

## References

- [MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview)
- [SEP-1865: MCP Apps](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp)
- [`ext-apps` SDK](https://github.com/modelcontextprotocol/ext-apps)
- [Built-in skill: `build-mcp-app` (see `.claude/skills/`)](../.claude/skills/build-mcp-app/SKILL.md)

---

← [Step 08: Search by Meaning with pgvector: Answers That Cite or Abstain](../step-08-semantic-search-pgvector/) · [Roadmap](../README.md#roadmap) · [Step 10: Skills over MCP](../step-10-skills-over-mcp/) →
