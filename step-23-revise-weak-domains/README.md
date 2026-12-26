# Step 23: Revise Your Weak Domains

The second exam-preparation step. Step 22 measured where you stand; this step raises your weakest domains on purpose, by building and breaking things rather than by re-reading. You turn the lessons behind your missed questions into a revision plan by objective. Then you run **fault drills** on a throwaway copy of your own server: Claude plants one fault on a drill branch, you find it without AI from its symptoms, fix it, prove the fix with a test, and throw the branch away. You close one gap from the guide's "How to Prepare" list by building it, write exam-style questions of your own and argue with their keys, drill the exam's pace, and measure again.

> 🏬 **Stockroom's ask:** Stockroom has seen your baseline. Before it pays for an exam, it wants to see that the weak spots were worked on, objective by objective, on its own server, and that the scores moved.

> 🎓 **In a class?** This step is part of **class 15 of 15**, with steps 22 and 24. Open the [class 15 workspace](../docs/classes/class-15.md) for the day's plan and prompts. In class: nothing: the whole step is home work after class 15. At home: all of it. Class learners submit **milestone 7 (exam ready)** after class 15. Studying on your own, or in the hackathon? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

> ⏱️ **About 10 to 12 hours.** Good places to pause: after instruction 2, after every two drills, and after instruction 6. Spread this step over at least three days: step 24's next sitting must come at least three days after sitting 1.

> 🧭 **No live server, no new Worker.** The drills run on a branch of your own fork, locally, and are thrown away. Nothing in this step is deployed, and nothing in your step 1 to 21 folders changes on `main`.

## Learn first

Read these before you start:

- The lessons your `step-22-know-the-exam/work/missed.md` and `practice-scores.md` name. They are your reading list; read them before the drills that test them.
- [13.10 When it breaks: reading an error](https://agentfactory.panaversity.org/building-ai-workers/programming-fundamentals/reading-an-error/). How to go from a message and a stack trace to the cause, which every drill asks of you.
- [13.11 Tests first: the TDG loop](https://agentfactory.panaversity.org/building-ai-workers/programming-fundamentals/tests-first/). Each drill ends with a test that fails before your fix and passes after it.
- [15.7 Checks that block](https://agentfactory.panaversity.org/building-ai-workers/code-review/checks-that-block/). Why a rule is enforced by a check that blocks, not by a reminder.
- [16.3 Writing a skill with the expert](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/writing-a-skill-with-the-expert/) and [16.4 Who starts a skill: you or the agent](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/commands-and-who-may-start-them/). For the Domain 3 drills.

**Official docs.** Keep these open while you work:

- Claude Code: [settings and permissions](https://code.claude.com/docs/en/settings), [hooks](https://code.claude.com/docs/en/hooks) and [skills](https://code.claude.com/docs/en/skills). For the Domain 3 drills.
- Claude API: [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) and [handling stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons). For the guide-gap build in instruction 5, if you choose those.
- GitHub Desktop: [managing branches](https://docs.github.com/en/desktop/making-changes-in-a-branch/managing-branches-in-github-desktop). Each drill lives on its own branch, which you delete afterwards.

## Why this step matters

Re-reading everything feels like work but moves a score slowly. The exam's questions show a symptom and ask for the cause and the fix, and you learn that fastest by meeting the symptom yourself, on a server you know, without help. A drill that takes twenty minutes to diagnose teaches more than an hour of reading about the same fault.

It also trains a habit the exam itself tests: don't trust a fix, or an answer key, until something independent confirms it. Every drill ends with a test, and every question you write ends with a key you checked against the book.

## What you will learn

- How to turn missed questions into a revision plan by objective, not by chapter.
- How to diagnose a fault in an MCP server from its symptom, its error and its trace, without AI.
- How to prove a fix with a test that fails first, and to keep it.
- How to set up Claude Code so a rule holds whatever a prompt says (Domain 3).
- How to write a scenario question with tempting wrong choices, and check its key.
- How to pace yourself at about 1 minute 43 seconds a question.

## What you will build

All in `step-23-revise-weak-domains/`:

- `work/revision-plan.md`: your weak objectives, each with the lessons, the drills that test it, and your scores before and after
- `work/drills/`: for each drill, the sealed answer Claude wrote when it planted the fault (`drill-NN-answer.md`) and the test you wrote (`drill-NN.test.ts`)
- `work/drills.md`: your drill log: symptom, your diagnosis, time taken, whether you were right, the fix, the test
- `work/guide-gap.md`: one gap from step 22's `practice-as-the-guide-asks.md`, closed by building it, with the evidence
- `work/my-questions.md`: ten exam-style questions you wrote on your weakest domains, with your keys checked against the book
- `work/pace-drill.md`: a timed drill of twenty questions, with your time for each block of five
- `NOTES.md`: what moved, what didn't, and what you will watch for in step 24

## Key concepts

- **Fault drill:** one planted defect on a throwaway branch, found from its symptom without AI, fixed, and proved with a test.
- **Sealed answer:** the file where Claude records the fault it planted; you open it only after you have written your diagnosis.
- **Weak objective:** one of the guide's 24 objectives behind questions you missed, or behind a low practice score.
- **Answer key:** the list of right answers; an AI-written key can be wrong, so you check it against the book before you trust it.
- **Pace:** your time per question; the exam allows about 1 minute 43 seconds.

## Outline

1. Sync your fork and start a thread.
2. Plan by objective.
3. Run the fault drills.
4. Run the Domain 3 drills.
5. Close one guide gap by building it.
6. Write questions, then argue with the keys.
7. Drill the pace.
8. Measure again.

## Prerequisites

- [Step 22](../step-22-know-the-exam/), with `work/baseline.md` and `work/missed.md`
- Your step 20 (or step 21) server running locally, with its tests passing
- The tools in the [main README](../README.md#prerequisites)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, paste the prompts below as your brief, then check and commit as each instruction says.

Never copy a sample exam or mock question into an AI chat. You work from lessons, objectives and your own server. Where an instruction says **without AI**, close the chat for that part.

**1. Sync your fork in GitHub Desktop, pull, and start a new thread for this step in your bootcamp's Claude project.**

```text
Create step-23-revise-weak-domains/work/drills/ and an empty NOTES.md in step-23-revise-weak-domains/. This step adds no code to my MCP server on main and deploys nothing. Don't edit any README.md.
```

**2. Plan by objective.**

```text
Read step-22-know-the-exam/work/baseline.md, missed.md and practice-scores.md. Group every missed question by the guide objective it tests (the practice answers name the objective; for sample exam misses, match the lesson to the objective using docs/ccdv-f-skills-map.md and show me your reasoning for each). Then propose work/revision-plan.md: the objectives in my two weakest domains, plus any other objective with three or more misses, in order of how much they cost me, each with the lessons to read and one fault drill that would test it on my own step 20 server. Don't write the drills' faults in the plan.
```

Check every grouping yourself: Claude can match a lesson to the wrong objective. Then edit the plan until it is yours.

Some objectives can't be drilled on a connector server, for example agent architecture, the Agent SDK, or choosing a model by cost (Domains 1 and 5). For those, plan a small standalone exercise in `work/` instead (instruction 5 shows the size), or mark them for Part II of the bootcamp, which teaches them, and say which in the plan.

**3. Run the fault drills.** Do at least four, on the objectives in your plan. For each drill:

- In GitHub Desktop, create a branch `drill/<objective>` (for example `drill/7.2`) from `main`. Never run a drill on `main`.
- Ask Claude to plant the fault:

```text
We are on the drill branch drill/<objective>. Plant exactly one realistic fault in step-20-billing-and-distribution/ that tests CCDV-F objective <objective>, of the kind a real team might ship (for example a tool that trusts a company ID from its input, a transaction that sets the tenant outside the transaction, a description that sends the model to the wrong tool, a retry that isn't idempotent, an error that hides its cause). Tell me only the symptom a user or a log would show, and how to reproduce it. Write the fault, the file and line, and the fix to step-23-revise-weak-domains/work/drills/drill-NN-answer.md, and don't tell me any of it in the chat. Don't commit.
```

- Close the chat. **Without AI**, reproduce the symptom, read the error, the logs and the code, and write your diagnosis in `work/drills.md` (the cause, the file, and the fix you would make) with the time it took.
- Now open the sealed answer. Were you right? If not, what did you miss?
- Fix it yourself, and write a test that fails before your fix and passes after it. Copy the test into `work/drills/drill-NN.test.ts`.
- Clean up before you leave the branch, because uncommitted changes follow you to `main`. In GitHub Desktop's **Changes** list, right-click every changed file outside `step-23-revise-weak-domains/work/` (the planted fault and your fix in step 20) and choose **Discard Changes…**. Check that the list now shows only files in `work/`.
- Switch to `main`. If GitHub Desktop asks what to do with your changes, choose to bring them to `main`. Check again that **Changes** shows only files in `work/`, commit them on `main`, then delete the drill branch (**Branch**, **Delete…**).

**4. Run the Domain 3 drills.** Everyone does these two, whatever their weakest domains, because Domain 3 (Claude Code) is a part of the exam the earlier steps practise least.

- **A rule that holds.** On a drill branch, set up Claude Code so it is blocked from running `git push` or `cf deploy` in this repo, whatever a prompt says: a deny rule in the project's settings, a hook that blocks the command, or both. Then ask Claude to push and to deploy, and also try one other form of each command (for example `npx wrangler deploy`, the older CLI that still deploys, or `git push` run from another folder), and record what was blocked and what wasn't. In `work/drills.md`, explain why a line in `AGENTS.md` ("Claude never pushes") is not enough on its own, and what your control still doesn't cover (for example a script in `package.json` that runs the command, or a terminal you open yourself). That gap is why the Cloudflare login on this machine belongs to a bootcamp-only account.
- **A skill you author.** On the same branch, write a small Claude Code skill for a job you repeat in this bootcamp (for example "check a step's submission checklist against the files"), with a description that makes Claude choose it at the right time, and decide whether you or Claude may start it. Show it being used, and record in `work/drills.md` why a skill fits this job better than a rule in `CLAUDE.md`, a hook or a subagent.

Copy the settings file, the hook if you wrote one, and the skill into `work/drills/`, clean up as in instruction 3, then delete the branch.

**5. Close one guide gap by building it.** Pick one gap from step 22's `practice-as-the-guide-asks.md` and build it, on a drill branch of your step 17 eval script, or in a small script in `work/`:

- read `stop_reason` and flag a response cut off at the token limit, rather than treating it as complete;
- add a prompt-cache breakpoint after the fixed system prompt and tool definitions, and show the cached input tokens in the response's usage on the second call;
- or calibrate an LLM-as-judge: label twenty of your eval answers yourself, have a judge prompt grade the same twenty, and measure how often it agrees with you.

Plan it with Claude first, then record what you built, the output that shows it works, and what you learned in `work/guide-gap.md`. It needs a Claude API key from your bootcamp-only account and costs a few cents. On the zero-cost route, write the code, mark it *not run*, and explain from the docs what the output would show.

**6. Write questions, then argue with the keys.**

```text
Write ten scenario questions in the style of the CCDV-F guide's sample questions: five on each of my two weakest domains (from step-22-know-the-exam/work/baseline.md), each testing one objective from work/revision-plan.md and naming it. Each is a short scene at a company that is not Stockroom, a question, and four choices with one right answer. Make the wrong choices tempting (each fixes the symptom, trusts the wrong thing or goes too far), keep all four choices about the same length, and spread the right answers across A to D. Put the questions in work/my-questions.md and the keys at the end of the file, after a heading "Keys", with no answer next to its question.
```

Answer all ten on paper first, with a timer. Then open the keys. Under each question, write in your own words why each wrong choice is wrong, and which of step 22's five patterns the right one follows. Last, check each **key** against the lesson for that objective: an AI-written key can be wrong, and finding one is a point in your favour.

**7. Drill the pace.** In a fresh chat, ask Claude for twenty new scenario questions spread across all eight domains in the guide's weights, with the keys in a separate reply you ask for only when you have finished. Answer all twenty in one go in 35 minutes, noting the time at every fifth question. In `work/pace-drill.md`, record your time for each block of five, your score after checking the keys as in instruction 6, and which kind of question slowed you down. If a block took more than 9 minutes, write one change you will make in step 24 (for example: read the question line before the scene, or flag and move on at two minutes).

**8. Measure again.** Answer the ten practice questions at the end of this step, add them to `step-22-know-the-exam/work/practice-answers.md`, and run the scorer. In `revision-plan.md`, give each weak objective's score before and after, how many drills on it you diagnosed right, and what you will try next where nothing moved. Then review every changed file in GitHub Desktop, commit on `main`, tag and push.

## Testing targets

- Every drill test fails on the drill branch before your fix and passes after it
- The Domain 3 drill blocks `git push` and `cf deploy` when Claude is asked to run them

## Practice questions

> 🖥️ **[Answer these questions on their own page](https://panaversity.github.io/learn-mcp/practice/step-23.html)**: a case stays on the screen beside its questions, and you see the answer and the reasons after each one.

> 📝 **Practice in the CCDV-F 1.1 style.** Ten questions, written like the exam's: each has four options and one right answer. The first five are on one case: read it, and look for the fact or the constraint that decides each question. The other five stand alone. Answer them on your own, without AI and without your code open, in about two minutes each. Write your answers on one line in this step's `NOTES.md` (for example `Practice: 1 B, 2 D, 3 A, …`) before you open the answers, then mark them. They were written for this bootcamp, so they are not the exam's own questions, and they aren't graded: they add nothing to this step's submission checklist. These questions were renewed on 27 December 2026, so if you answered them before that day, answer them again. If you miss one, read the book section its answer names. Add your score to `step-22-know-the-exam/work/practice-scores.md` with the others. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 23` and it asks one question at a time, marks your answer from the key and explains it, offers this step's book quiz questions, and can write new questions on the step's topics. In a class, practice questions are home work.

#### Case 1: Parts for the boatyards

> Hobart Boat Parts, a Stockroom customer in Australia, sells engine parts to 60 boatyards. Its own staff and the boatyards ask Claude about parts, prices and stock through Stockroom's server.
>
> Every evening the supplier sends one file with about 900 prices, and an import puts them into Neon. When a file has mistakes, the supplier corrects it and sends it again, once a day at most. Orders go to the supplier through its order service. That service writes its list of orders at midnight.
>
> A search tool finds fitting notes, which show how to fit a part. A mechanic holds the part against the drawing in the note, and sees at once if it is the wrong note.
>
> **Constraints**
>
> 1. A boatyard pays Hobart's cost price plus 15 percent, and its contract lets it check that cost. It must not learn who the supplier is. Until the end of October the figure was 12 percent.
> 2. Old and new prices must never be on sale on the same day.
> 3. The order service knows each order by its reference. If a reference comes a second time, it makes no new order, and gives its first answer again.
> 4. When the search says "not found", the job stops until the supplier's office replies the next day.

**1.** In tonight's file, 3 of the 900 lines have no valid price. What should the import do? *Choose one.*

- **A.** Store none of the lines, and report all three problems
- **B.** Stop at the first problem, store nothing, and report it
- **C.** Store the good lines, and report all three problems
- **D.** Store every line, with last night's price on those three

**2.** A part's record holds its selling price, cost price, stock and supplier. What should `find_part` return when a boatyard asks about a part? *Choose one.*

- **A.** Selling price, stock and cost price
- **B.** Selling price, stock and supplier's name
- **C.** All four, with the supplier marked private
- **D.** Selling price and stock, nothing more

**3.** At three in the afternoon, a tool sends an order for a propeller shaft to the supplier. The connection breaks before an answer comes. What should the tool do? *Choose one.*

- **A.** Send the order again, with a new reference
- **B.** Send the order again, with the same reference
- **C.** Look for the order in the supplier's list of orders
- **D.** Report that the order failed, and let the user decide

**4.** The team tried four thresholds (the lowest similarity that the search accepts) on 50 questions. The notes answer 40 of them and don't answer the other 10.

```text
Threshold   Right note found   "Not found" when no note exists
0.40        40 of 40           2 of 10
0.50        40 of 40           6 of 10
0.60        35 of 40           10 of 10
0.70        27 of 40           10 of 10
```

Which threshold should the team choose? *Choose one.*

- **A.** 0.60
- **B.** 0.40
- **C.** 0.70
- **D.** 0.50

**5.** In December, a coding agent's pull request makes the price code add 15 percent. Two existing tests expect 12 percent and fail. A required check blocks any edit to an existing test, unless a person adds a label. What should the reviewer ask for? *Choose one.*

- **A.** Keep both tests, and add two new ones for 15 percent
- **B.** Change the two tests, with a written reason and a label
- **C.** Put 12 percent back in the code, and keep both tests
- **D.** Merge the code now, and make the failing check advisory

#### Single questions

**6.** A helper function either returns an order or throws, and three tools call it. One tool forgot to catch the error and returned a stack trace to the model. Which design makes this mistake hard to repeat? *Choose one.*

- **A.** Return a result that is the order or a typed error, so every caller must handle both
- **B.** Log the stack trace on the server, and have that tool return "Something went wrong"
- **C.** Add a comment to the helper reminding each caller to catch the error it may throw
- **D.** Remove the error and return `null`, so callers can check for it if they want to

**7.** A tool's code calls `saveOrder(order)` without `await` and then returns "saved". Sometimes the order is never saved. What is the defect? *Choose one.*

- **A.** The database is too slow, so the save must be moved to a Queue for every order
- **B.** The tool should return the order instead of "saved", so the model can check it
- **C.** The save is still running when the tool returns, so its error is never seen
- **D.** The tool needs a retry around `saveOrder`, so a failed save is tried again

**8.** A server's tests and type check run in CI, but a pull request that edits an existing test to make it pass gets merged. What would block this? *Choose one.*

- **A.** A reviewer who reads every test change carefully before approving any pull request
- **B.** A longer test suite, so that the edited test is a smaller part of the whole run
- **C.** A rule in `AGENTS.md` telling coding agents never to edit an existing test
- **D.** A separate required check that fails when an existing test is removed or changed

**9.** An eval shows the model calls `list_orders` when users ask for totals. The team rewrites `get_sales_summary`'s description and the eval passes. How do they keep the gap closed? *Choose one.*

- **A.** Pin the new description in a comment, so nobody changes it without reading the comment
- **B.** Keep the eval cases in CI, so a later description change that brings the gap back fails the build
- **C.** Ask users to report wrong answers, so the team can re-run the eval when problems appear
- **D.** Add an instruction to every other tool's description telling the model not to use it for totals

**10.** A developer reads SDK code with `await client.callTool({ name, arguments })` and a returned object with `isError` and `content`. A call returns `isError: true`. What does this mean? *Choose one.*

- **A.** The tool ran, then reported a failure in its result that the model can act on
- **B.** The network request failed, so the call never reached the server at all
- **C.** The server crashed, so the client should reconnect before calling another tool
- **D.** The client rejected the call, because the arguments didn't match the schema

### Answers

<details>
<summary>Open the answers only after you have answered all ten</summary>

**1. A.** The new prices go on sale together or not at all (constraint 2). The supplier sends one correction a day, so it needs every problem in one report. (B) would find one problem each evening, so three problems would take three days. (C) is the usual way when each line stands alone. Here it would put 897 new prices on sale beside three old ones. (D) mixes old and new prices, and it hides the problem from the supplier. *Domain 6, Prompt and Context Engineering (6.3 Structured Output and Defensive Parsing). Read:* [14.6 Errors as design](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/errors-as-design/)

**2. A.** The contract lets a boatyard check the cost price, and the supplier's name must stay with Hobart (constraint 1). (B) gives away the one field that boatyards must not see, and leaves out one that they may check. (C) still sends the name to the model, and anything a tool returns can reach the user. (D) is what most shops would choose, because a cost price is usually private. These customers have a right to see it. *Domain 2, Applications and Integration (2.2 Application Boundary and Surface Behavior). Read:* [17.7 What if a record tells the AI what to do?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/untrusted-output/)

**3. B.** The service makes no second order for the same reference, and it gives its first answer again (constraint 3). So sending it again is safe, and it also brings the missing answer. (A) makes a second order if the first one did arrive. (C) is the careful way when a repeat makes a second order and the list is always up to date. This list is written at midnight, so an order from this afternoon isn't on it. (D) says something that the tool doesn't know. The order may have arrived. *Domain 2, Applications and Integration (2.4 Integration Resilience). Read:* [19.6 How do you change tables that are in use?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/changing-the-tables-safely/)

**4. D.** A mechanic sees a wrong note at once, so it costs little. A note that exists but isn't found stops the job for a day (constraint 4). At 0.50 no note is missed, and fewer wrong notes come back than at 0.40. (A) is the better choice when a wrong note does harm, because it never gives a note where none exists. Here it would stop five jobs in 40 for nothing. (B) finds the same 40 notes, but gives a wrong note for eight of the ten other questions. (C) hides 13 notes that exist, and stops no more wrong notes than 0.60. *Domain 6, Prompt and Context Engineering (6.4 Grounding and Source Citation). Read:* [19.15 What if the policies do not answer the question?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/answers-that-cite-or-abstain/)

**5. B.** The contract has changed, so the code is right and the two tests are out of date (constraint 1). The label is made for this: a person decides that a test has to change, and the reason is written down. (A) leaves two tests that can never pass together with the new ones. (C) is right when the tests hold the agreed rule and the agent broke it. Here the tests hold the old rule, which has ended. (D) lets this change through, and after it every later change that breaks a price. *Domain 2, Applications and Integration (2.3 Configuration and SDLC Integration). Read:* [15.7 Checks that block](https://agentfactory.panaversity.org/building-ai-workers/code-review/checks-that-block/)

**6. A.** When the error is part of the type, the type checker reminds every caller. (B) fixes one tool and hides useful errors, (C) relies on memory, and (D) makes the failure easy to ignore. *Domain 6, Prompt and Context Engineering (6.3 Structured Output and Defensive Parsing). Read:* [14.6 Errors as design](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/errors-as-design/)

**7. C.** Without `await`, the reply goes out before the save finishes, and a failure is lost. (A) and (D) treat a symptom, and (B) doesn't make the save finish. *Domain 2, Applications and Integration (2.4 Integration Resilience). Read:* [14.8 Async and await](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/async-and-await/)

**8. D.** A check that blocks catches it every time, and a separate job reports it even when other checks fail. (A) and (C) rely on people or words, and (B) doesn't detect the change. *Domain 2, Applications and Integration (2.3 Configuration and SDLC Integration). Read:* [15.7 Checks that block](https://agentfactory.panaversity.org/building-ai-workers/code-review/checks-that-block/)

**9. B.** Regression evals in CI keep a fix fixed. (A) relies on people, (C) waits for users, and (D) spreads guidance across tools and can confuse other choices. *Domain 6, Prompt and Context Engineering (6.2 Prompt Revision). Read:* [17.6 How do you trust a connector an agent wrote?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/specify-generate-verify/)

**10. A.** A tool error is a result the model sees, separate from transport failures. (B) and (C) describe transport problems, and (D) would fail before the tool ran. *Domain 2, Applications and Integration (2.2 Application Boundary and Surface Behavior). Read:* [14.9 Reading SDK-shaped code](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/reading-sdk-code/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] `work/revision-plan.md`: every objective traced to step 22's evidence, with scores before and after
- [ ] At least four fault drills and both Domain 3 drills in `work/drills.md`, each diagnosed without AI before the sealed answer was opened, with the time it took
- [ ] `work/drills/`: each drill's sealed answer and its test, plus the settings (and hook, if you wrote one) and the skill from the Domain 3 drills
- [ ] Every drill branch deleted, and nothing in steps 1 to 21 changed on `main`
- [ ] `work/guide-gap.md`: one gap built, with the output that shows it (or marked *not run* on the zero-cost route)
- [ ] `work/my-questions.md`: every wrong choice explained in your own words, every key checked against a named lesson
- [ ] `work/pace-drill.md`, with a time for every block of five
- [ ] No sample exam or mock question appears in any prompt or in any file you wrote
- [ ] `NOTES.md`: what moved, what didn't, what you will watch for in step 24, and how many hours the step took you
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-23-done` and pushed (in GitHub Desktop: **History**, right-click the commit, **Create Tag…**, then **Push origin**)

## References

- Anthropic's [CCDV-F exam guide, version 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf)
- This bootcamp's [CCDV-F skills map](../docs/ccdv-f-skills-map.md)
- [Claude Code documentation](https://code.claude.com/docs/en/overview)

---

← [Step 22: Know the Exam](../step-22-know-the-exam/) · [Roadmap](../README.md#roadmap) · [Step 24: Timed Practice and Booking](../step-24-timed-practice/) →
