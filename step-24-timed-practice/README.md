# Step 24: Timed Practice and Booking

The last exam-preparation step, and the last step of the bootcamp. You plan exam day, sit the book's [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/) again against the clock, and keep going until you meet its readiness gate: two sittings in a row at 85 percent or better overall, with no domain below 75 percent. Because those sittings reuse the same questions, you then sit two final rehearsals: two fixed 70-question mocks in this step's folder, in the CCDV-F 1.1 style, on questions you have never seen. You mark them with the scorer you built in step 22. Then you decide, from the evidence, which exam to book and when.

> 🏬 **Stockroom's ask:** Stockroom will book your exam when your scores say you are ready, not before. It wants a short note it can act on: your last two sittings, whether you met the gate, your two mock scores, and the exam and date you want.

> 🎓 **In a class?** This step is part of **class 15 of 15**, with steps 22 and 23. Open the [class 15 workspace](../docs/classes/class-15.md) for the day's plan and prompts. In class: nothing: the whole step is home work after class 15. At home: all of it: the sittings, Mock A and Mock B (in the practice-questions skill's timed mode or on paper), and the booking decision. Class learners submit **milestone 7 (exam ready)** after class 15. Studying on your own, or in the hackathon? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

> ⏱️ **About 10 to 12 hours** if you meet the gate in this step's first sitting, including two hours for that sitting and two for each mock. Each extra sitting adds about three hours with its revision. Good places to pause: after instruction 3, between sittings (at least three days apart), and between the two mocks.

> 🧭 **No live server, no new Worker.** Nothing in this step is deployed. It is graded pass or fail on its evidence, and not meeting the gate yet does not fail it: an honest plan does not fail.

## Learn first

Read these before you start:

- [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/). The timed exam you sit in this step, with its readiness gate on the results page.
- [The FDE 2027 Master Plan: Exam 3](https://agentfactory.panaversity.org/fde-2027-master-plan/#exam-3-pcdv-f-connectors) and [Exam 4](https://agentfactory.panaversity.org/fde-2027-master-plan/#exam-4-pcdv-f-full). Which exam this bootcamp prepares you for now, and which comes after Part II.
- [17.6 How do you trust a connector an agent wrote?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/specify-generate-verify/) Specify, generate, verify: the same habit you apply to your own exam plan and to any key you disagree with.
- Your own `step-22-know-the-exam/work/baseline.md` and `step-23-revise-weak-domains/NOTES.md`: what you will watch for.

**Official docs.** Keep this open while you work:

- Anthropic's [CCDV-F exam guide, version 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf). Its registration, exam-day, retake and renewal sections, for the booking decision.

## Why this step matters

One good score can be luck, or memory of the questions. Two in a row, days apart, with no weak domain, is evidence. That is why the gate asks for both, and why the sittings are spaced: the sample exam shuffles the same questions, so a gap of three days or more makes you answer from understanding rather than memory. The two mocks then test you on questions you have never seen.

A booking is also a decision with a cost, and this bootcamp has taught you to make those from evidence and to write down why, the way you would for a client. This step ends the bootcamp the way it began: a whole job, done, checked and kept.

## What you will learn

- How to plan exam day: pace, flags and reading the question line first.
- How to read a trend across sittings, not a single score.
- Why a score on questions you have seen before can mislead, and how to test yourself on unseen ones.
- How to check a disputed answer key against its source.
- When you are ready to book, and which exam.

## What you will build

All in `step-24-timed-practice/`:

- `work/exam-plan.md`: your plan for exam day, in your own words
- `work/sitting-2.png` (and `sitting-3.png` and so on, if you need more): the results page of each sitting in this step
- `work/trend.md`: every sitting's score overall and in each domain, from sitting 1 on, with what you revised between them, and both mocks
- `work/mock/` and `work/mock-b/`: your answers to each mock (`my-answers.md`) and your `review.md`: the scorer's marking, your score in each domain, and any key you disagree with
- `NOTES.md`: the note for Stockroom, with your booking decision

## Key concepts

- **Readiness gate:** the sample exam's own test of readiness: two sittings in a row at 85 percent or better overall, with no domain below 75 percent.
- **Trend:** how your scores move across sittings; a rising weak domain matters more than one high total.
- **Unseen mock:** a full-length practice exam on questions you have never seen, so your score shows understanding rather than memory.
- **Flag and return:** marking a question you are unsure of, moving on, and coming back at the end, so one hard question doesn't cost you three easy ones.

## Outline

1. Sync your fork and start a thread.
2. Plan exam day.
3. Sitting 2.
4. Check the gate, and sit again if you need to.
5. Teach the scorer to mark a mock.
6. Mock A, then Mock B.
7. Read the trend.
8. Decide and book.

## Prerequisites

- [Step 23](../step-23-revise-weak-domains/), at least three days after your step 22 sitting
- The scorer from [step 22](../step-22-know-the-exam/), with its tests passing

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, paste the prompts below as your brief, then check and commit as each instruction says.

Claude helps you plan, extend your scorer and read your results, but it never sees a sample exam question, and sees a mock question only inside a timed sitting in the practice-questions skill (instruction 6). During every sample exam sitting, close every AI app and your code.

**1. Sync your fork in GitHub Desktop, pull, and start a new thread for this step in your bootcamp's Claude project.**

```text
Create step-24-timed-practice/work/mock/, step-24-timed-practice/work/mock-b/ and an empty NOTES.md in step-24-timed-practice/. Don't open, read or summarize step-24-timed-practice/mock/ or mock-b/ at any point in this thread: those are exams I haven't sat yet. Don't edit any README.md.
```

**2. Plan exam day.** Write `work/exam-plan.md` yourself, **without AI**: your time checkpoints (for example, question 35 at about 60 minutes), when you flag and move on, how you read a question (the question line, then the scene, then the choices), step 22's five patterns as a one-line checklist, and what you watch for from step 23's `pace-drill.md` and `NOTES.md`. Then:

```text
Read step-24-timed-practice/work/exam-plan.md, step-23-revise-weak-domains/work/pace-drill.md and step-23-revise-weak-domains/NOTES.md. Point out anything in my plan that is vague, missing or contradicted by my own pace drill. Don't rewrite it: I will decide what to change.
```

**3. Sitting 2.** At least three days after sitting 1, close every AI app, sign in on the book's site and sit the [Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/) in one sitting, against its 120-minute clock, following your plan. Save the results page as `work/sitting-2.png`, and add the scores, overall and by domain, to `work/trend.md` below sitting 1's. Note how closely you kept to your time checkpoints.

**4. Check the gate, and sit again if you need to.** Look at your two latest sittings. If both are 85 percent or better overall and no domain is below 75 percent, you have met the gate: go on to instruction 5. If not, find the domain that held you back and the lessons the results page names, revise them as in [step 23](../step-23-revise-weak-domains/) (a fault drill on each weak objective), write what you revised in `trend.md`, wait at least three days, and sit again (`sitting-3.png`, and so on). Never copy an exam question into an AI chat.

**5. Teach the scorer to mark a mock.** Before you sit a mock, extend your step 22 scorer so it can mark one without you or Claude reading its keys:

```text
Extend step-22-know-the-exam/scorer/ with a "mock" command: given a folder such as step-24-timed-practice/mock/ and an answer file such as step-24-timed-practice/work/mock/my-answers.md (one line per question, such as "12. B"), it reads the folder's answers.md (each answer starts "**N. K.**" and names "Domain d"), and writes the given review.md with my score overall, a table by domain, and the numbers and book links of the questions I missed, without printing any question or key text. Write the tests first, with a small fixture of your own; don't open the real mock files to build or test it. Show me the plan first.
```

Run its tests yourself.

**6. Mock A, then Mock B.** The sample exam shuffles the same questions each time, so familiarity can lift your score. Before you book, sit the bootcamp's two fixed mocks: Mock A in this step's [`mock/`](mock/) folder, then Mock B in [`mock-b/`](mock-b/). Each has 70 questions in the CCDV-F guide's eight domains, in the same numbers as the Connector sample exam (2 on domain 1, 16 on domain 2, 9 on domain 3, 10 on domain 4, 2 on domain 5, 5 on domain 6, 13 on domain 7 and 13 on domain 8), and none of them is taken from the book's sample exam, from the other mock or from the practice questions. Half of each mock's questions are on eight shared cases: read the case first, and look for the fact or the constraint that decides each question. Every learner sits the same mocks, so scores can be compared. (Version 2 of Mock A dates from 26 December 2026, and Version 2 of Mock B from 27 December 2026. If you sat a mock before its day, don't compare the two scores.)

Don't open a mock's files until you sit it. Sit Mock A one of three ways, in one go, in 120 minutes: **on its own page** ([Mock A](https://panaversity.github.io/learn-mcp/practice/mock-a.html): close every AI app and your code; it runs the clock, keeps each case on the screen beside its questions, shows no answer before the end, and then gives you the lines to paste into `work/mock/my-answers.md`), **in the practice-questions skill's timed mode** (say `Mock A` in a new chat: it starts the clock, shows one question at a time, records each answer with no verdict and no help of any kind, and writes `work/mock/my-answers.md`; download it into your folder in the chat tab), or **on paper**: close every AI app, open only [`mock/questions.md`](mock/questions.md), and write your answers in `work/mock/my-answers.md`, one line per question (`12. B`). Then run your scorer's `mock` command to write `work/mock/review.md`. Now open [`mock/answers.md`](mock/answers.md): under the scorer's table, for every question you missed, write in one line, in your own words, why the right answer is right. If you think a key is wrong, check it against the lesson it names and say what you found: a well-argued disagreement counts in your favour. Record your score overall and by domain in `trend.md`. If a domain falls short, revise it as in step 23. At least three days later, sit Mock B the same way, on [its page](https://panaversity.github.io/learn-mcp/practice/mock-b.html), in the skill or from [`mock-b/questions.md`](mock-b/questions.md), with your work in `work/mock-b/`. Mock B is your last unseen test before you book. Aim for **80 percent or better on Mock B, with no domain under 70 percent** (judge domains 1 and 5 together, as its answers page says). After a sitting, the page or the skill goes through the questions you missed, but the one-line explanations under your `review.md` are still yours to write. Never paste or copy either mock's questions into an AI chat or a file yourself, and never look at a mock before you sit it: once seen, a mock can't measure you again.

**7. Read the trend.**

```text
Read step-24-timed-practice/work/trend.md. For each domain, describe how it moved across my sittings and both mocks, and which revision in the file came before each rise. Quote only figures that appear in the file. Don't judge whether I am ready: I will.
```

Check every figure it quotes against your screenshots and `review.md` files. In your own words under the table: which domain moved most, which still needs care on exam day, and whether your time checkpoints held.

**8. Decide and book.** In `NOTES.md`, write the note for Stockroom, in five lines or fewer: your two latest sittings, whether you met the gate, your two mock scores, which exam you will book and when. Use the FDE plan to choose. This bootcamp prepares you for **PCDV-F Exam 3, the Connector Exam**: book it when you have met the gate and Mock B's target. **CCDV-F** also tests what Part II teaches (the Agent SDK, the Messages API in depth, caching, model choice and agent architecture), so book it after [Part II](https://github.com/panaversity/learn-self-improving-workers) and Exam 4, using the guide's registration section; your blueprint from step 22 shows the gaps. If you haven't met the gate yet, the note gives the domain you are working on and your next sitting date instead. Then review every changed file in GitHub Desktop, commit, tag and push.

## Testing targets

- The scorer's `mock` command passes its tests, built without opening the real mock files
- Every sitting's results page, saved in `work/`

## Practice questions

> 🖥️ **[Answer these questions on their own page](https://panaversity.github.io/learn-mcp/practice/step-24.html)**: a case stays on the screen beside its questions, and you see the answer and the reasons after each one.

> 📝 **Practice in the CCDV-F 1.1 style.** Ten questions, written like the exam's: each has four options and one right answer. The first five are on one case: read it, and look for the fact or the constraint that decides each question. The other five stand alone. Answer them on your own, without AI and without your code open, in about two minutes each. Write your answers on one line in this step's `NOTES.md` (for example `Practice: 1 B, 2 D, 3 A, …`) before you open the answers, then mark them. They were written for this bootcamp, so they are not the exam's own questions, and they aren't graded: they add nothing to this step's submission checklist. These questions were renewed on 27 December 2026, so if you answered them before that day, answer them again. If you miss one, read the book section its answer names. Add your score to `step-22-know-the-exam/work/practice-scores.md` with the others. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 24` and it asks one question at a time, marks your answer from the key and explains it, offers this step's book quiz questions, and can write new questions on the step's topics. In a class, practice questions are home work. The skill never opens the book's sample exam, and runs Mock A and Mock B only as timed sittings (instruction 6).

#### Case 1: Complaints from the pharmacies

> Karachi Medical Stores, a Stockroom customer, delivers medicines to 300 pharmacies in Pakistan. When a pharmacy calls with a complaint, a clerk types it in. Claude first suggests its type, such as "late" or "damaged", and the clerk corrects a wrong type with one click. After the call, Claude looks for the cause.
>
> The cause can be in the order, the bill, the medicine's batch or the driver's record. What one record shows decides which record to open next, and no two complaints are alike. The drivers record each delivery on a phone, and it is in the database within seconds.
>
> Staff also search 5,000 medicine leaflets. Every Monday the makers send all of them again, with a new date as each paragraph's first line. The other words rarely change. The loader embeds a paragraph again when its text differs from the stored text.
>
> **Constraints**
>
> 1. The type must be on the screen within 4 seconds, while the pharmacy is on the phone.
> 2. When the words of a leaflet do change, staff must find the new text the same day.
> 3. About 20 in 1,000 complaints are about medicines that must stay cold. A wrong cause there leaves spoiled medicine on sale. Any other wrong cause costs one phone call.

**1.** You now build the part that looks for the cause of a complaint. Which design fits? *Choose one.*

- **A.** Four subagents that each study one record, and then a summary
- **B.** One request to the model, with all four records in the prompt
- **C.** A fixed workflow that opens the four records in a set order
- **D.** One agent that has read-only tools and picks each next lookup

**2.** The team tests four settings for the step that suggests a complaint's type, on 200 old complaints.

```text
Setting                        Right type    Time for one
Fast model, low effort         178 of 200    2 seconds
Default model, medium effort   187 of 200    7 seconds
Default model, high effort     192 of 200    15 seconds
Strongest model, high effort   197 of 200    31 seconds
```

Which setting should they use? *Choose one.*

- **A.** Strongest model, high effort
- **B.** Fast model, low effort
- **C.** Default model, medium effort
- **D.** Default model, high effort

**3.** Every Monday the loader embeds nearly all the leaflets again, and the bill is high. What should the team change? *Choose one.*

- **A.** Compare whole leaflets with each other, not paragraphs
- **B.** Store the model's name beside each paragraph's embedding
- **C.** Keep the date in a column of its own, outside the text
- **D.** Load the leaflets once a month, not once a week

**4.** At noon a clerk asks about an order. `get_delivery` returns "not delivered", and Claude says so. But the pharmacy signed for the parcel at ten. What should the team look at first? *Choose one.*

- **A.** The description, which may confuse two tools
- **B.** The sign-in, which may name the wrong company
- **C.** The query, which may filter the delivery out
- **D.** The reply, which doesn't say how old its records are

**5.** The team can check 60 old complaints by hand, to test how well Claude finds the cause. Which 60 should they take? *Choose one.*

- **A.** 60 drawn by chance from last month, with one score for them all
- **B.** 30 about the most common type and 30 others, with a score for each group
- **C.** 30 about cold medicines and 30 others, with a score for each group
- **D.** 60 that Claude got wrong last month, with one score for them all

#### Single questions

**6.** A coding session spends half its context reading search results while hunting for one function. Which pattern keeps the main context clean? *Choose one.*

- **A.** A subagent that searches in its own context, then hands back a short summary
- **B.** A larger context window, so the search results fit with room to spare
- **C.** A rule in the rules file telling the agent not to read search results
- **D.** A second session that edits the same files while the first one searches

**7.** An eval prompt picks the right tool in four of five runs with the same model and the same prompt. A teammate calls the eval broken. What is the better reading? *Choose one.*

- **A.** Set temperature to 0, so that the eval gives the same result every run
- **B.** Drop this prompt from the set, since an unstable case can't be scored
- **C.** Count the eval as passed, since the model chose right most of the time
- **D.** Outputs vary between runs, so run each case several times, reporting a pass rate

**8.** A new model version is released, and the team wants to switch the eval pipeline and their recommended client model to it. What should they do first? *Choose one.*

- **A.** Switch in staging first, and watch the error rate for a week
- **B.** Read the release notes, and switch if no breaks are listed
- **C.** Pin the old model's ID, and skip the new release for now
- **D.** Run the regression eval set on the new model and compare

**9.** A test fails with a long stack trace. A learner pastes all of it into Claude and asks it to "fix everything". What should they read first? *Choose one.*

- **A.** The last line of the trace, because it shows the oldest call that started the problem
- **B.** The error message plus the first frame in their own code, to see what failed where
- **C.** The full trace from top to bottom, so nothing in it is missed
- **D.** The test's name only, because it says which feature is broken

**10.** A learner wants Claude Code to add a discount rule. What does the tests-first loop ask them to do before Claude writes the code? *Choose one.*

- **A.** Write a failing test that states the rule, and have the agent pass it
- **B.** Ask Claude Code to write both the code and its tests, then read the tests
- **C.** Write the code by hand first, then ask the agent to add tests for it
- **D.** Deploy the change to staging first, then test it by hand in the chat

### Answers

<details>
<summary>Open the answers only after you have answered all ten</summary>

**1. D.** Each finding decides the next lookup, so nobody can write the steps down beforehand. An agent works in this way: it looks at a result, and then decides the next step. (A) suits parts that can run on their own. Here a helper can't know which record to open before another one has reported. (B) needs all the right records before the search for them has begun. (C) is the better design when the steps are known, and it is easier to check. Here no single order suits two complaints. *Domain 1, Agents and Workflows (1.1 Architecture and Runtime Selection). Read:* [12.1 From a chat to a coding agent](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/from-chat-to-coding-agent/)

**2. B.** Only this setting answers in time (constraint 1), and the clerk puts a wrong type right with one click. (A) is the right choice when nobody waits and nobody checks the type. Here the call would be over before the answer came. (C) is a sensible start for most work, but its answer comes three seconds too late. (D) fits a step that has more time, up to about 15 seconds. *Domain 5, Model Selection and Optimization (5.1 Generation Mechanics and Model Options). Read:* [12.5 Context, sessions and choosing the effort](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/context-sessions-effort/)

**3. C.** The date is part of each paragraph's text, so every paragraph looks changed. Without it, the loader embeds only the few paragraphs whose words are new. (A) makes the bill no smaller, because the date changes every leaflet too. (B) is good practice, and it shows what to embed again after a change of model. The model hasn't changed here. (D) cuts the bill, but a changed leaflet could stay out of the search for weeks (constraint 2). *Domain 5, Model Selection and Optimization (5.3 Cost Diagnosis and Optimization). Read:* [19.5 Where does each fact belong?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/third-normal-form-in-detail/)

**4. C.** A delivery at ten is in the database long before noon, so the tool should have found it. The first place to look is the query, which may leave out some of the deliveries. (A) would matter if Claude had called the wrong tool, or none. It called the right one and repeated its answer. (B) would matter if the order were hidden, or belonged to someone else. The tool did find this order. (D) is the first thing to add when records reach the database hours later. Here they arrive within seconds. *Domain 4, Eval, Testing, and Debugging (4.2 Failure-Mode Diagnosis). Read:* [17.10 How do you see what a connector did?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/watching-a-connector/)

**5. C.** The mistakes that do harm are in a very small group (constraint 3). Drawn by chance, 60 complaints would hold about one of them, so the group needs its own share and its own score. (A) shows best how often Claude is right in a normal month. It would say almost nothing about the cold medicines. (B) tests Claude well where most of the complaints are. The mistakes that do harm are in the rarest group, not the largest. (D) helps to find out why Claude fails, but it can't show how often Claude is right. *Domain 4, Eval, Testing, and Debugging (4.1 Evaluation Design). Read:* [17.6 How do you trust a connector an agent wrote?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/specify-generate-verify/)

**6. A.** A subagent works in its own context and returns a summary. (B) delays the problem, (C) stops the search, and (D) risks two sessions editing the same files. *Domain 1, Agents and Workflows (1.3 Agent Pattern Diagnosis). Read:* [12.6 Many sessions at once: a coordinator, threads and side chats](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/many-sessions/)

**7. D.** Generation is not deterministic, so evals report rates over repeated runs. (A) assumes a setting makes output fully repeatable, which it doesn't, (B) throws away a case that shows real variation, and (C) hides the failure rate instead of reporting it. *Domain 5, Model Selection and Optimization (5.1 Generation Mechanics and Model Options). Read:* [17.6 How do you trust a connector an agent wrote?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/specify-generate-verify/)

**8. D.** Plan for behaviour change across releases with regression evals. (A) watches errors, which miss changes in tool choice, (B) trusts notes over measurement, and (C) delays without evidence. *Domain 5, Model Selection and Optimization (5.2 Model Tier Selection and Release Planning). Read:* [15.9 After the merge](https://agentfactory.panaversity.org/building-ai-workers/code-review/after-the-merge/)

**9. B.** Read what failed and where, in your own code, before asking for a fix. (A) misreads the order, (C) spends time on framework frames before finding the cause, and (D) says nothing about the cause. *Domain 4, Eval, Testing, and Debugging (4.2 Failure-Mode Diagnosis). Read:* [13.10 When it breaks: reading an error](https://agentfactory.panaversity.org/building-ai-workers/programming-fundamentals/reading-an-error/)

**10. A.** A failing test written first states what "done" means, and the agent works to it. (B) lets the author grade itself, (C) and (D) test after the fact. *Domain 4, Eval, Testing, and Debugging (4.1 Evaluation Design). Read:* [13.11 Tests first: the TDG loop](https://agentfactory.panaversity.org/building-ai-workers/programming-fundamentals/tests-first/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] `work/exam-plan.md`, written without AI
- [ ] `work/sitting-2.png`, and any later sittings, each at least three days after the one before
- [ ] `work/trend.md`: every sitting from sitting 1 on, with what you revised between them, and both mocks
- [ ] The scorer's `mock` command, with passing tests, in `step-22-know-the-exam/scorer/`
- [ ] `work/mock/` and `work/mock-b/`: `my-answers.md` and `review.md` for each, every missed question explained in your own words
- [ ] **Checked:** every score in `trend.md` against its screenshot or `review.md`, and the gate against your two latest sittings
- [ ] No sample exam or mock question appears in any prompt or file you wrote (a mock sat in the practice-questions skill's timed mode is fine)
- [ ] `NOTES.md`: the note for Stockroom (your gate result, both mock scores, and the exam you will book and when, or what you will revise first), and how many hours the step took you, with how many sittings
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-24-done` and pushed (in GitHub Desktop: **History**, right-click the commit, **Create Tag…**, then **Push origin**)

## References

- The book's [Developer foundations exams](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/) and its [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/)
- [The FDE 2027 Master Plan](https://agentfactory.panaversity.org/fde-2027-master-plan/)
- Anthropic's [CCDV-F exam guide, version 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf)

---

← [Step 23: Revise Your Weak Domains](../step-23-revise-weak-domains/) · [Roadmap](../README.md#roadmap)
