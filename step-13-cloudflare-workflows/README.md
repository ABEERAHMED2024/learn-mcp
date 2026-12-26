# Step 13: Durable Jobs with Cloudflare Workflows

Some jobs take minutes, run in several stages, wait for a person, or must survive a crash. Your MCP server handles them with Cloudflare Workflows: the Workflow is defined and bound inside the same Worker that serves `/mcp`, and runs each job as a series of durable steps: each finished step is saved, a failed step is retried, and the job picks up where it left off. An MCP tool starts the job and returns a run ID straight away, and a second tool lets the model check on it. This uses plain tools, so it works in Claude and ChatGPT today, and step 14 puts the standard MCP Tasks extension on top of it.

> 🏬 **Stockroom's ask:** Year-end sales reports take minutes to build and wait for a manager's approval before they are published. Stockroom wants these jobs to survive crashes and let the model check on them.

> 🎓 **In a class?** This step is part of **class 10 of 15**, with steps 14 and 15. Open the [class 10 workspace](../docs/classes/class-10.md) for the day's plan and prompts. In class: instructions 1 to 5. At home: instruction 6. Class learners submit **milestone 4** after class 10. Studying on your own, or in the hackathon? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

This bootcamp is the hands-on companion to [The AI Agent Factory](https://agentfactory.panaversity.org/). Study these lessons from the book **before** you start building this step:

> **Note:** Chapters 12 to 20 of the book, which this bootcamp follows, don't cover durable execution or Cloudflare Workflows. The lessons below give the ideas this step relies on, and the [Cloudflare Workflows docs](https://developers.cloudflare.com/workflows/) teach the feature itself.

- [17.4 What if a different copy answers the next call?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/stateless-servers/). Why a job's progress can't live in the Worker's memory.
- [14.8 Async and await](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/async-and-await/). Waiting on long work in TypeScript.
- [20.14 How does a program sign in with no person?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/machines-with-no-person/). Long work that a client checks on later, which this step builds by hand and step 14 makes standard.
- *Optional:* [17.3 What should a tool say when it fails?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/errors-that-say-what-to-do-next/). Reporting a failed run so the model knows what to do.

**Optional reading.** Not required, and it adds nothing to the submission checklist:

- [Workflows and events of a travel agency](https://github.com/milenvk/agentic-eda/blob/main/design/02_workflows_and_events.adoc) (Milen Kovachev's design for his O'Reilly early release *Event-Driven Agentic Architecture*; the chapters that build these two workflows are not written yet, and the code is Python on Kafka). Read W4, a manager's approval that escalates after 48 hours, and W5, a compensation saga that repairs a confirmed trip when the hotel sells out. Then ask yourself which steps of your own job would need an undo, and who would decide it.

**Official docs.** Keep these open while you build:

- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/). Steps, retries, sleeping and waiting for events.
- [Workflows limits](https://developers.cloudflare.com/workflows/reference/limits/). Step counts, durations and running instances.
- [Workflows pricing](https://developers.cloudflare.com/workflows/reference/pricing/). What durable jobs cost, including the free plan.

## Why this step matters

Real client work includes jobs that don't fit in one request: a year-end report, a month-end close, an approval that waits for a manager. A Worker request that runs too long gets cut off, and anything kept in memory is lost. Workflows gives these jobs a durable home inside the MCP server's own Worker, with retries and waiting built in and nothing extra to host. From this step on, every long or multi-stage job the server runs is a Workflow. This bootcamp standardizes on Workflows for durable execution, and step 14 builds on it.

## Why this technology in an MCP server: Cloudflare Workflows

- **What it is.** Workflows is Cloudflare's durable execution engine. A job is written as named steps whose results are saved, so it survives crashes and redeploys, retries failed steps, and can sleep or wait for an outside event.
- **Why an MCP server uses it.** Some client jobs are multi-stage and slow, or wait for a person: a year-end report, an approval. A tool starts a Workflow and returns a run ID, and the model checks its status with another tool, so long jobs fit the request-and-reply shape of MCP.
- **What it solves.** Jobs that restart from scratch after a failure, approvals with nowhere to wait, and progress nobody can see.
- **Alternatives.** Chaining queue messages or building a state machine on Durable Object alarms by hand, or other engines such as Temporal and Inngest. This bootcamp standardizes on Workflows because they run inside the same Worker.

**In the Agent Factory Stack.** Workflows are one of the Cloudflare services the stack adds only when a step needs them, and the guide is honest about the lock-in they bring. See [The honest trade-off: lock-in](../docs/agent-factory-stack.md#the-honest-trade-off-lock-in) in the stack guide.

## What you will learn

- Explain durable execution: named steps whose results are saved, so a job survives crashes, retries and redeploys
- Write a Workflow class with `step.do` and bind it to your MCP server's Worker, so the server's tools can start and track it
- Start a Workflow instance from an MCP tool and return its run ID right away
- Let the model check progress and fetch the result with a status tool
- Pause a job with `step.sleep`, and wait for a person's approval with `step.waitForEvent`
- Make each step safe to retry (idempotent), and scope every run to the signed-in user
- Know the limits and pricing that matter (Workflows is included in the Workers free plan)

## What you will build

A `generate_sales_report` Workflow that reads a year of Neon sales data in pages, computes the summaries and saves the finished report to Neon. Three tools drive it: `start_sales_report` (returns a run ID), `get_report_status` (shows the current step and, when done, the report) and `approve_report` (sends the approval event that a final "publish" step waits for).

## Key concepts

- **Durable execution**: Running a job as saved steps, so a crash or redeploy resumes the job instead of restarting it.
- **Workflow instance**: One run of a Workflow, with its own ID and status that any copy of your Worker can look up.
- **Steps (`step.do`)**: A named unit of work whose result is saved. A step that already finished is not run again.
- **Retries and idempotency**: Failed steps are retried, so each step must give the same result if it runs twice.
- **Sleeping and waiting (`step.sleep`, `step.waitForEvent`)**: A paused instance uses no CPU while it waits for a time or an outside event.
- **Workflow, Queue or Durable Object**: A Workflow is one job with ordered steps, waits and a status to check. A Queue (step 12) is many independent pieces of work. A Durable Object (step 11) is small per-user state that must always be consistent.

## Outline

1. Why long jobs don't fit in a tool call
2. Durable execution and the Workflows model
3. Writing the report Workflow
4. Starting it from a tool and checking its status
5. Waiting for approval with `step.waitForEvent`
6. Retries, idempotency and per-user scoping
7. Limits, pricing and watching runs with cf
8. Testing in Claude and ChatGPT

## Prerequisites

- [Step 12](../step-12-queues/)
- The tools and accounts listed in the [main README](../README.md#prerequisites)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, paste the prompts below as your brief, then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

Every step is built with **Claude in a thread of your bootcamp's Claude project**, working on your local clone (see [How we work](../README.md#how-we-work-local-first-human-in-the-loop)). Follow the instructions in order and paste each prompt into the thread. Read what Claude proposes before you approve it, because understanding the code is the point. Claude never commits or pushes: you review the changes, then commit and push them in GitHub Desktop. The prompts use Anthropic's `build-mcp-server` and `build-mcp-app` skills (see [Built-in skills](../README.md#built-in-skills)).

**1. Start a new thread for this step in your bootcamp's Claude project, then copy your step 12 code into `step-13-cloudflare-workflows/`.**

```text
Copy my step-12 code into step-13-cloudflare-workflows/ and set it up as a new step by following "Copying a step" in AGENTS.md, so it deploys as learn-mcp-step-13 with its own resources and my earlier steps keep working while they are graded. Before you create anything, list what you will copy, rename and create, and tell me anything I have to do by hand.
```

**2. Switch to plan mode and plan the Workflow.**

```text
Read the Cloudflare Workflows docs (https://developers.cloudflare.com/workflows/) and explain durable execution, steps, retries, step.sleep and step.waitForEvent in plain words. Then plan a generate_sales_report Workflow for this server: its steps, what each step saves, and the tools that start it and check on it. Show me the plan before writing code.
```

**3. Write the Workflow.**

```text
Create the generate_sales_report Workflow class, declare it with exports.workflow and bind it with bindings.workflow in cloudflare.config.ts. Split the work into named steps: read a year of orders from Neon in pages, compute totals by month, product and customer, and save the report to a reports table in Neon owned by the user. Make each step safe to retry, and explain why each one is idempotent.
```

**4. Drive it from tools.**

```text
Add start_sales_report, which creates a Workflow instance for the signed-in user and returns its run ID right away, and get_report_status, which returns the current step, any error and, when finished, a short summary of the report. Pass the step 7 tenant envelope as the Workflow's params, run every step's queries through the tenant router, and make sure a user can only see their own company's runs. Set the right tool annotations.
```

**5. Wait for approval.**

```text
Add a final publish step that waits for an approval event with step.waitForEvent and a sensible timeout. Add an approve_report tool that sends that event to the user's run, and only for an admin of the company (the role from step 4). Right before publishing, re-check in the database that the approver is still an admin of that company and the run's starter is still a member; if either has lost the right, end the run as refused with a clear reason. Explain what happens to the instance while it waits.
```

**6. Deploy and test.**

```text
Deploy, then give me prompts to try in Claude and ChatGPT that start a report, check on it until it finishes, and approve it. Show me how to watch the runs with cf (npx cf workflows instances list, then get for one run), and how to test that a failed step is retried.
```

## Testing targets

- claude.ai and Claude Desktop (primary)
- ChatGPT (custom MCP server)

## Practice questions

> 🖥️ **[Answer these questions on their own page](https://panaversity.github.io/learn-mcp/practice/step-13.html)**: a case stays on the screen beside its questions, and you see the answer and the reasons after each one.

> 📝 **Practice in the CCDV-F 1.1 style.** Fifteen questions, written like the exam's: each has four options and one right answer. The first eight are on two cases about Stockroom's customers, four on each: read the case, and look for the fact or the constraint that decides each question. The other seven stand alone. Answer them on your own, without AI and without your code open, in about two minutes each. Write your answers on one line in this step's `NOTES.md` (for example `Practice: 1 B, 2 D, 3 A, …`) before you open the answers, then mark them. They were written for this bootcamp, so they are not the exam's own questions, and they aren't graded: they add nothing to this step's submission checklist. These questions were renewed on 27 December 2026, so if you answered them before that day, answer them again before you run step 22's scorer. If you miss one, read the book section its answer names. [Step 22](../step-22-know-the-exam/) brings your scores together by exam domain. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 13` and it asks one question at a time, marks your answer from the key and explains it, offers this step's book quiz questions, and can write new questions on the step's topics. In a class, practice questions are home work.

#### Case 1: Timber for the ferry

> Riga Timber, in Latvia, sells sawn wood to builders in Sweden. For each export order, Stockroom's server starts one Workflow run. It reads the order, books a place on a ferry, gives the sales manager time to look at the order, and prints the customs papers.
>
> The ferry company has a booking service. It often takes some minutes to answer. It makes a new booking for every call, and it ignores any number that Stockroom sends along. No program can list the bookings, but the office can see them on the ferry company's website. Places are often gone within an hour. A booking can be cancelled free of charge for two days.
>
> **Constraints**
>
> 1. The customer has signed the order, and the rep has checked it. The manager has until noon the next day to stop it. If she hasn't, it goes out.
> 2. The customs papers must show the address that was given with the ferry booking. For a different address, the office makes a new order.

**1.** Where in the run should the ferry booking come? *Choose one.*

- **A.** Before the wait for the manager, with a cancel step
- **B.** Before the run begins, in the tool that starts the Workflow
- **C.** After the wait for the manager, just before the customs papers
- **D.** In a second run, which begins when the manager has decided

**2.** The run waits for the manager with `step.waitForEvent`. At noon the next day the wait ends, and no event has come. What should the run do? *Choose one.*

- **A.** Ask a second manager to decide
- **B.** Go on, and print the customs papers
- **C.** Remind her, and wait until the next noon
- **D.** End the order, with a reason

**3.** The booking step times out, and the server doesn't know whether the call worked. What should the run do next? *Choose one.*

- **A.** Pause until the office has checked the bookings
- **B.** End here, and let the rep start a new run
- **C.** Call again, with the run ID as the reference
- **D.** Call again, with a longer wait after each try

**4.** The first step saved the order, with the customer's address. During the wait, the customer's address is changed in Neon. Which address should the step for the customs papers use? *Choose one.*

- **A.** The one in Neon, after the office agrees
- **B.** The one that the first step saved
- **C.** The one that is in Neon at that time
- **D.** The one in Neon, with a second booking

#### Case 2: Statements for 900 shops

> Colombo Tea Packers, in Sri Lanka, sends each of its 900 shops a statement every month, by email. The accountant closes the month in Stockroom, by hand, when all the bills are in. That can be any day from the 1st to the 9th. She calls a tool for it, and each closing gets its own number. When she finds a mistake later, she opens the month again, corrects it, and closes it once more.
>
> Stockroom's server sends the statements with a Workflow. It uses an email service that takes up to 100 letters in one call. The service accepts or refuses the 100 as a whole.
>
> **Constraints**
>
> 1. The email service allows Stockroom 50 calls a day.
> 2. The shops compare their statements. Either all of them get one on the same day, or none does.
> 3. The statements go out on the day the month is closed, unless all of them have to wait. After a correction, every shop gets a new one, marked "corrected".

**5.** How should the sending be divided into steps? *Choose one.*

- **A.** One step for each of the 900 shops
- **B.** One step for all 900 shops together
- **C.** One step for each 100 shops
- **D.** One run for each shop, with one step

**6.** Before the first send, a step checks the shops' email addresses. Two of the 900 are not valid. What should the run do? *Choose one.*

- **A.** Send 898 today, and report the two shops in the status
- **B.** Send nothing, and wait for the two corrections
- **C.** Send 898 today, and the last two tomorrow
- **D.** Send all 900, and see which ones come back

**7.** What should start the Workflow each month? *Choose one.*

- **A.** A schedule, at two in the morning on the 1st
- **B.** A schedule on the 1st, and a sleep until the 9th
- **C.** A schedule, at two in the morning on the 10th
- **D.** The tool that the accountant uses for closing

**8.** On June 12 the accountant corrects May, and closes it again. A finished run for May already exists. What should the server do? *Choose one.*

- **A.** Return the run that exists, since May has been sent
- **B.** Start a new run, for the shops whose numbers changed
- **C.** Start a new run, named after the new closing
- **D.** Start a new run, with a random ID

#### Single questions

**9.** Code outside any `step.do` in a Workflow sends an email to the manager. The manager gets the same email several times. Why? *Choose one.*

- **A.** The email provider retries on its side, so each send is delivered more than once
- **B.** Code outside steps can run again on replay; put the send inside a named step
- **C.** The manager's mail client shows one copy per alias, so one send looks like several
- **D.** The manager's address appears in the params twice, so the loop sends to it twice

**10.** `get_report_status` takes a run ID and returns the report. A user from another company passes a run ID they guessed and gets the report. What was missing? *Choose one.*

- **A.** A longer run ID, so that guessing one becomes practically impossible
- **B.** A check that the run's tenant matches the caller's company
- **C.** A rate limit on the status tool, so guessing many run IDs takes too long
- **D.** Run IDs built from a hash of the company and a timestamp

**11.** Developers keep typing the same eight-line prompt to copy a step, changing only the step number each time. What is the best way to reuse it in Claude Code? *Choose one.*

- **A.** A command or skill in the repo's `.claude/` folder, taking the step number
- **B.** Put the whole prompt in `CLAUDE.md`, so the agent runs it at the start of each session
- **C.** A `SessionStart` hook that asks which step to copy whenever a session opens
- **D.** A saved prompt in the team wiki, which each developer pastes in and edits

**12.** A learner is about to have Claude in the Code tab add a Workflow with five ordered steps across several files. They want to read and agree on the approach before any source file changes. What should they do? *Choose one.*

- **A.** Choose Accept edits, then read each change in the diff view after it has landed
- **B.** Ask Claude to describe its approach, then switch to Bypass permissions to save time
- **C.** Choose Plan mode, review the plan Claude proposes, then switch to a mode that edits
- **D.** Turn on Worktree, so the edits wait on their own branch until the learner reads them

**13.** A status tool returns the Workflow's entire saved state, including every page of raw sales data. Answers get slow. What should it return? *Choose one.*

- **A.** The saved state, paged into chunks of 100 rows, and a cursor for more
- **B.** The last 50 log lines from the run, so the model can see how far it got
- **C.** The full saved state, with long field names shortened to save tokens
- **D.** The run's status, the current step, and the finished report when it is done

**14.** A manager approved a report two days ago. They were removed from the company before the publish step runs. What should the publish step do? *Choose one.*

- **A.** Re-check the approver's current membership and role just before publishing, and stop if they're gone
- **B.** Publish, because the approval was valid when it was given and is saved in the Workflow's state
- **C.** Publish, then send the remaining managers a note that the approver has since left the company
- **D.** Restart the Workflow from the beginning, so a new manager approves the report from scratch

**15.** A developer names Workflow steps with the time, such as `step.do("load-" + Date.now(), ...)`. After a restart, finished steps run again. Why? *Choose one.*

- **A.** `Date.now()` is blocked in Workflows, so the name becomes empty and the step can't save its result
- **B.** Saved results are matched by step name, so a name that changes never matches and the step reruns
- **C.** Step names must be shorter than ten characters, and longer names make the step's result fail to save
- **D.** Each restart deletes the saved results, and the time in the name has nothing to do with it

### Answers

<details>
<summary>Open the answers only after you have answered all fifteen</summary>

**1. A.** A place is gone within an hour, and the manager has until noon the next day. A booking made early can still be cancelled free if she stops the order. (B) makes the tool call wait for minutes, and a call that is cut off leaves a booking that no run knows about. (C) is the usual order, because a step that is hard to undo should come after a person's decision. Here there would be no place left. (D) also comes after her decision, when the places are gone. *Domain 1, Agents and Workflows (1.1 Architecture and Runtime Selection). Read:* [20.14 How does a program sign in with no person?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/machines-with-no-person/)

**2. B.** The order is signed and checked already, so no answer means that it goes out (constraint 1). The event is there to stop an order, not to allow it. (A) adds a decision that the company doesn't ask for. (C) gives her time that the rule doesn't give, and the ferry may leave. (D) is right for a step that needs a yes, such as a payment or a deletion. Here a yes was never needed. *Domain 1, Agents and Workflows (1.1 Architecture and Runtime Selection). Read:* [20.14 How does a program sign in with no person?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/machines-with-no-person/)

**3. A.** The first call may have made a booking, and only a person can see it. The run pauses until the office tells it what the website shows. (B) moves the problem to the new run, which books a place again. (C) is the best cure when a service knows a number that it has seen before. This one ignores it. (D) is what a step does by itself, and it is fine when a second call does no harm. Here each call can book another place. *Domain 2, Applications and Integration (2.4 Integration Resilience). Read:* [19.6 How do you change tables that are in use?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/changing-the-tables-safely/)

**4. B.** The booking was made with the saved address, and the papers must match the booking (constraint 2). A saved step result stays the same for the whole run. (A) adds a person's check, but the papers still wouldn't match the booking. (C) is the better habit when a step acts on something that must be up to date, such as a person's role. Here the papers and the booking would differ. (D) pays for two places. A different address needs a new order (constraint 2). *Domain 2, Applications and Integration (2.4 Integration Resilience). Read:* [19.5 Where does each fact belong?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/third-normal-form-in-detail/)

**5. C.** Nine steps make nine calls, which fits the day's limit (constraint 1). If one call fails, only that step runs again. (A) is the finest division, so a retry repeats the least work. But it needs 900 calls, and 50 are allowed. (B) makes all nine calls again when the last one fails, so many shops get the same letter twice. (D) gives each shop its own status, and also needs 900 calls. *Domain 1, Agents and Workflows (1.1 Architecture and Runtime Selection). Read:* [19.6 How do you change tables that are in use?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/changing-the-tables-safely/)

**6. B.** All the shops get their statement on the same day, or none does (constraint 2). Nothing has gone out yet, so the run can still wait. (A) is good practice when the letters have nothing to do with each other, because two bad rows shouldn't hold up 898 good ones. (C) puts two shops a day behind the others, which the company wants to avoid. (D) loses more than two letters, because the service refuses the whole call that has a bad address in it. *Domain 2, Applications and Integration (2.4 Integration Resilience). Read:* [19.11 How does each company keep its own rules and data?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/each-companys-own-rules-and-data/)

**7. D.** The numbers are ready only when she has closed the month, and the statements go out that same day (constraint 3). No date in the calendar tells the server when that is. (A) is the usual start for a monthly job that runs without a person. On the 1st, some bills may still be missing. (B) waits a fixed time, and it knows no more about the closing than a schedule does. (C) is late enough for the bills, but the statements should have gone out on the day of the closing. *Domain 1, Agents and Workflows (1.1 Architecture and Runtime Selection). Read:* [20.14 How does a program sign in with no person?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/machines-with-no-person/)

**8. C.** Every shop gets a new statement after a correction (constraint 3). The new closing makes this a different job, and a repeated call for the same closing still finds the same run. (A) protects the shops from a second copy when a call is repeated. But this is a new closing, not a repeated call. (B) sends fewer letters, but the rule asks for a new statement for every shop. (D) sends the corrected statements, but if the call is repeated, nothing stops a third set. *Domain 2, Applications and Integration (2.4 Integration Resilience). Read:* [19.6 How do you change tables that are in use?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/changing-the-tables-safely/)

**9. B.** Only a step's result is saved; code outside steps may run again when the run resumes. (A), (C) and (D) invent causes. *Domain 1, Agents and Workflows (1.3 Agent Pattern Diagnosis). Read:* [17.4 What if a different copy answers the next call?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/stateless-servers/)

**10. B.** Every lookup checks ownership against the caller's company. (A) and (D) rely on IDs being hard to guess, and (C) slows guessing but doesn't stop a correct guess. *Domain 7, Security and Safety (7.2 Deterministic Guardrails and Least Privilege). Read:* [18.12 What can still leak after the token is checked?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/what-else-carries-the-company/)

**11. A.** A shared, parameterised command or skill makes a repeated procedure one step. (D) still means pasting and editing by hand every time, (B) runs it when nobody asked, and (C) fires on every session instead of when someone wants a copy. *Domain 3, Claude Code (3.2 Claude Code Customization and Extension). Read:* [16.4 Who starts a skill: you or the agent](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/commands-and-who-may-start-them/)

**12. C.** Plan mode explores the code and proposes a plan without editing source files, so the approach is agreed first. (A) reviews after the change, (B) removes the checks it was meant to give, and (D) still edits files, only on another branch. *These app details were checked against Anthropic's docs in December 2026, and the app's names may change.* *Domain 3, Claude Code (3.1 Claude Code Operation). Read:* [12.3 Permissions, and plan before you act](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/permissions-and-plan/)

**13. D.** Shape the result to what the model needs. (A) still feeds raw data to the model a page at a time, (B) gives noisy logs instead of a status and result, and (C) trims a little text while every page of raw data still comes back. *Domain 8, Tools and MCP (8.1 Tool Design and Response Shaping). Read:* [17.2 How does the model pick the right tool?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/a-tool-is-its-description/)

**14. A.** Authority is checked at the moment of the consequential action, not only when the work began. (B) trusts a right that no longer exists, (C) publishes first and reports later, and (D) redoes all the work when the step only needed to stop. *Domain 7, Security and Safety (7.2 Deterministic Guardrails and Least Privilege). Read:* [20.14 How does a program sign in with no person?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/machines-with-no-person/)

**15. B.** Step names must be fixed, as the Workflow matches each step with its saved result by name. (A) invents a rule; the problem is a name that changes; (C) invents a length limit; and (D) is false; keeping results across restarts is the point of durable execution. *Domain 4, Eval, Testing, and Debugging (4.2 Failure-Mode Diagnosis). Read:* [17.4 What if a different copy answers the next call?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/stateless-servers/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-13-cloudflare-workflows/` and pushed to your fork
- [ ] No secrets are committed (`.dev.vars.example` only)
- [ ] The server is deployed to your own Cloudflare account and the `/mcp` URL works
- [ ] Tenant isolation: every Workflow run carries the tenant envelope, and status and approval tools refuse another company's runs
- [ ] Authority at run time: a test demotes the approver between approval and publish, and the report is not published
- [ ] It works in claude.ai or Claude Desktop
- [ ] It works in ChatGPT (custom MCP server)
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a report being started, checked until it finishes, and approved in **Claude** and **ChatGPT**
- [ ] NOTES.md starts with this step's live `/mcp` URL
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-13-done` and pushed (in GitHub Desktop: **History**, right-click the commit, **Create Tag…**, then **Push origin**)
- [ ] Submitted once through the [form](https://forms.gle/u1m8F7UjDJxk3J9M6), or your response there updated: fork URL, the last step you completed and its live server URL (see [SUBMITTING.md](../SUBMITTING.md#8-submit-your-work))

## References

- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/)
- [Rules of Workflows](https://developers.cloudflare.com/workflows/build/rules-of-workflows/)
- [Workflows limits](https://developers.cloudflare.com/workflows/reference/limits/)
- [Workflows pricing](https://developers.cloudflare.com/workflows/reference/pricing/)

---

← [Step 12: Background Work with Queues](../step-12-queues/) · [Roadmap](../README.md#roadmap) · [Step 14: Long-Running Work with Tasks](../step-14-tasks/) →
