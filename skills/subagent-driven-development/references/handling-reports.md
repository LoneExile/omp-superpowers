# Handling the Implementer's Report

Part of superpowers:subagent-driven-development. Read it when an implementer
reports. The report has one of four statuses. Handle each appropriately:

**DONE:** First check that the work is committed, in the task's checkout
(`<dir>`: its worktree for a wave task, else the plan checkout). It has
commits past BASE (`git -C <dir> rev-list --count BASE..HEAD` is 1 or more),
and `git -C <dir> status --porcelain` lists nothing beyond what was there
before: the `Setup:` line's untracked files, or what a worktree listed after
its install. Anything else goes back to the implementer. A new file nobody
added passes every test here and is missing from the review package and the
merge. For a wave task, your own checkout must also have gained no changes: a
task that wrote into it goes back to its implementer with the paths. Then
check the task's line in the review list.

- **`review per-task`:** go to step 3 of SKILL.md. BASE is the commit you recorded before dispatching the implementer — never `HEAD~1`, which silently drops all but the last commit of a multi-commit task.
- **`review at final`:** run the covering test command from the brief yourself, once, in the task's checkout, with its output redirected to a file in the plan's workspace; read the tail. A brief that names no test (docs, configuration) gets the cheapest check that can fail instead (a build, a lint, a parse), or goes on the review list. That run is the only check this task gets before the final review, so never take the implementer's report in its place. A pass completes the task (step 5). A failure goes back to the implementer with the output file's path: rounds 1-2 resume it, round 3 is a fresh `sdd-escalation-implementer`, as in the fix loop (`skill://subagent-driven-development/references/fix-loop.md`), and each round ends when your rerun passes, with no re-review. A failure after round 3 is a plan the tests disagree with: stop and ask.

**DONE_WITH_CONCERNS:** The implementer completed the work but flagged doubts. Read the concerns before proceeding. If the concerns are about correctness or scope, address them before review, and put a `review at final` task on the review list (`Task <N>: review per-task — <concern>`). A wave task that changed a file outside its brief's Files list broke its wave's independence: merge it after its wave's other tasks, and run their covering tests too on the merged tree. If the concerns are observations (e.g., "this file is getting large"), note them and proceed.

**NEEDS_CONTEXT:** The implementer needs information that wasn't provided. Provide the missing context and re-dispatch. On omp, message the idle agent instead (`write agent://<id>`, the id from the ledger's `dispatched` line): it keeps its context and yields again. Only a write error means re-dispatch, with the context carried in the brief.

**BLOCKED:** The implementer cannot complete the task. Assess the blocker:
1. If it's a context problem, provide more context and re-dispatch with the same model
2. If the task requires more reasoning, re-dispatch with a more capable model
3. If the task is too large, break it into smaller pieces
4. If the plan itself is wrong, rule on the correction, ledger it, and re-dispatch with the ruling carried in the dispatch

On omp there is no model parameter, so map items 1 and 2 onto seats. "The
same model" is the same seat: `sdd-implementer`, messaged as under
NEEDS_CONTEXT, or dispatched fresh if that write errors. "A more capable
model" is `sdd-escalation-implementer`, dispatched fresh with the brief path
and the blocker. If the blocked implementer wrote a report, the report file
records what it tried, so this is a takeover: pass its path. If it wrote
none, this is a first implementation: say so in the dispatch (no report file,
no findings, start from the brief).

**Never** ignore an escalation or force the same model to retry without changes. If the implementer said it's stuck, something needs to change.

If the implementer asks questions — before starting or mid-task — answer
clearly and completely, provide additional context if needed, and don't
rush it into implementation.

**Trouble signals.** A task joins the list mid-run, ledgered as `Task <N>: review per-task — <reason>`, when its report is DONE_WITH_CONCERNS about correctness or scope, it went BLOCKED, or its implementer needed 100+ turns. An implementer that needs 100+ turns, or a re-review that wanders, is also the signal to rule that task onto the escalation seat (`skill://subagent-driven-development/references/seats.md`).
