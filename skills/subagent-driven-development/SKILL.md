---
name: subagent-driven-development
description: Use when executing implementation plans with independent tasks in the current session
---

# Subagent-Driven Development

Execute a plan by dispatching a fresh implementer subagent per task — independent tasks in parallel waves, each in its own worktree — with a task review (spec compliance + code quality) for each task on the review list, and one broad whole-branch review at the end that also does the task review's work for every other task.

**Why subagents:** You delegate tasks to specialized agents with isolated context. By precisely crafting their instructions and context, you ensure they stay focused and succeed at their task. They should never inherit your session's context or history — you construct exactly what they need. This also preserves your own context for coordination work.

**Core principle:** Fresh subagent per task + parallel waves for independent tasks + a task review where risk earns it + one broad final review = high quality, fast iteration

**Narration:** between tool calls, narrate at most one short line — the
ledger and the tool results carry the record.

**Continuous execution:** Do not pause to check in with your human partner between tasks. Execute all tasks from the plan without stopping. The only reasons to stop are the four named below, or all tasks complete. "Should I continue?" prompts and progress summaries waste their time — they asked you to execute the plan, so execute it.

**Rulings, not stalls.** A running plan does not wait on a human. Conflicts,
ambiguities, plan defects, a cap you would have asked to exceed — decide
them. The spec is the binding authority, the plan is its argument, and your
judgment settles what neither answers. Record every decision in the ledger as
`Ruling: <what you decided> — <why> — <what it costs if wrong>`, and keep
going. A wrong ruling costs rework your human partner can see and undo; a
session parked on a question costs their whole day and buys nothing.

Four things stop you, and only these: an irreversible or destructive
operation; a security-sensitive action; a side effect outside this worktree
that norms say you ask about first (a merge, a push to a shared branch, a
publish); and a plan so broken that every path forward is a guess. For those,
stop and ask. This skill's own wave merges into the plan branch, and the task
worktrees it creates and removes, are not among them. It adds three stops
of its own: a wave task that still will not merge after its rounds (`merge
stuck`), a wave suite still red after its one fix, and a `review at final`
task whose tests still fail after round 3.

**The steps' details are in `references/`.** When a step names a file, read it
then, before you act, and follow it. Read it as `skill://…`, never by its path
on disk: omp shortens a file read by path.

**On omp in vibe mode** (your tools include `vibe_spawn` but not `task`)
you are the director, and this loop cannot run in your session. Hand the
whole run to ONE `good` worker, briefed as "Vibe mode" in
`skill://using-superpowers/references/pi-tools.md` says.

## When to Use

```dot
digraph when_to_use {
    plan [label="Have implementation plan?" shape=diamond];
    independent [label="Tasks mostly independent?" shape=diamond];
    inline [label="Inline approved at the handoff, or no subagent tool?" shape=diamond];
    manual [label="Manual execution or brainstorm first" shape=box];

    plan -> independent [label="yes"];
    plan -> manual [label="no"];
    independent -> inline [label="yes"];
    independent -> manual [label="no - tightly coupled"];
    inline -> "executing-plans" [label="yes"];
    inline -> "subagent-driven-development" [label="no"];
}
```

**vs. Executing Plans (inline):**
- Fresh subagent per task (no context pollution) instead of one context doing every task
- Independent tasks run in parallel; inline runs every task in turn
- A task review (spec compliance + code quality) for each high-risk task, plus the final review; inline has only the final review
- Costs a fresh context per task and per task review; inline costs one context plus one final reviewer
- Both run in this session, share the same plan workspace and ledger, and never pause between tasks

## The Process

```dot
digraph process {
    rankdir=TB;
    node [shape=box];
    setup [label="Setup: branch, ledger check, read plan, pre-flight (review list + waves)"];
    wave [label="Start the next wave: a worktree per task when it has 2+"];
    impl [label="Dispatch implementer; answer its questions"];
    listed [label="On the review list?" shape=diamond];
    tests [label="Run the brief's covering tests yourself"];
    resume [label="Resume implementer with the failure"];
    review [label="Generate review package, dispatch task reviewer"];
    ok [label="Spec and quality approved?" shape=diamond];
    rule [label="A finding conflicts with the plan: rule on it, ledger the ruling"];
    fix [label="Fix round R of 3: R<=2 resume implementer; R=3 fresh sdd-escalation-implementer"];
    rereview [label="Dispatch scoped re-review"];
    addressed [label="All findings addressed?" shape=diamond];
    breaker [label="R = 3: adjudicate each open finding, park it with a ruling or rule and continue"];
    done [label="Merge the task branch (wave of 2+), ledger completion, mark todo complete"];
    more [label="More waves remain?" shape=diamond];
    final [label="The plan's closing checks, then sdd-final-reviewer; ONE fix dispatch, one scoped re-review"];
    finish [label="Report rulings and deferred minors, delete this plan's workspace"];
    integrate [label="Use superpowers:finishing-a-development-branch" style=filled fillcolor=lightgreen];

    setup -> wave -> impl -> listed;
    listed -> tests [label="no - review at final"];
    tests -> done [label="pass"];
    tests -> resume [label="fail"];
    resume -> tests;
    listed -> review [label="yes"];
    review -> ok;
    ok -> done [label="yes"];
    ok -> fix [label="no"];
    ok -> rule [label="no, against the plan"];
    rule -> fix;
    fix -> rereview -> addressed;
    addressed -> done [label="yes"];
    addressed -> fix [label="no, R < 3"];
    addressed -> breaker [label="no, R = 3"];
    breaker -> done;
    done -> more [label="after the wave's last task"];
    more -> wave [label="yes"];
    more -> final [label="no"];
    final -> finish -> integrate;
}
```

## Setup

Ensure the work happens in an isolated workspace. If the plan's approval
named a new branch in this checkout (writing-plans' default), that approval
was your human partner's answer to superpowers:using-git-worktrees' consent
question: work in place, with no worktree and no `/move`.

- **A ledger for this plan exists** (below): `git switch` to the branch its
  `Setup:` line names, and resume from the ledger. Run nothing else here.
- **First run:** run `git status --porcelain`. If it lists a change to a
  tracked file, or anything staged, ask your human partner to commit or
  stash it first: a run in place commits from this index and tests this
  working tree, so their uncommitted work would land in task commits and in
  every test result. Untracked files may stay; note them, and they stay out
  of every commit. If a branch with the approved name already exists, ask,
  or name another. Then `git switch -c <branch>`, run
  using-git-worktrees' Step 2 (project setup) and Step 3 (baseline tests)
  here, and, once the ledger exists, ledger `Setup: branch <branch> in this
  checkout; untracked before start: <paths | none>`.

Otherwise use superpowers:using-git-worktrees to create a worktree or
verify the existing one, and before you dispatch Task 1,
`read skill://subagent-driven-development/references/branch-guard.md`
and follow it. Never start implementation on a main/master branch without
your human partner's explicit consent. Once the ledger exists, ledger
`Setup: branch <branch>` here too.

**On omp, a session worktree needs `/move` before you dispatch.** The `task`
tool has no `cwd` argument, so until your human partner runs `/move <path>`
every subagent works in the ORIGINAL checkout. If you cannot get `/move`,
put the worktree's absolute path in every dispatch and tell the subagent to
use absolute paths and the `bash` tool's `cwd` parameter throughout.

Conversation memory does not survive compaction. In real sessions,
controllers that lost their place have re-dispatched entire completed task
sequences — the single most expensive failure observed. Track progress in
a ledger file, not only in todos.

- Each plan owns a workspace: at skill start, run this skill's
  `bash scripts/sdd-workspace PLAN_FILE` by its absolute path, from the
  working tree you're executing in — it prints the plan's git-ignored
  directory (under `<repo-root>/.superpowers/sdd/`), home to
  every artifact for THIS plan: ledger, briefs, reports, review packages.
  Another plan's directory is never yours to read or write.
- **On omp, resolve the scripts directory first.** Once, before the first
  script, run `realpath skill://subagent-driven-development/scripts` in the
  `bash` tool and add the printed path to the ledger, after the identity
  line, as `SDD scripts: <dir>`. Then run every `bash scripts/<name>` in
  this skill as `bash <dir>/<name>`, with the working directory at the repo
  root — the scripts call `git rev-parse`.
- Check for this plan's ledger at `<workspace>/progress.md`. If one exists,
  `read skill://subagent-driven-development/references/resuming.md`
  before anything else: it says whose ledger it is and where to resume.
- Create the ledger with its identity as the first line:
  `# SDD ledger — plan: <plan file path>`.
- The ledger is your recovery map: the commits it names exist in git even
  when your context no longer remembers creating them. After compaction,
  trust the ledger and `git log` over your own recollection.
- `git clean -fdx` will destroy the workspace (it's git-ignored scratch); if
  that happens, recover the completed tasks from `git log`. Rulings and
  deferred minors are not in git: they are lost.

Read the plan once, note its context and Global Constraints, and create a
todo per task. If the plan names a Spec, read that too: the spec is the
authority the plan argues from, and conflicts inside the plan resolve
against it. A plan with no reachable spec gets a ledger note saying so —
rulings made without one are provisional.

Read a handoff file (a plan, brief, report or review package) whole. Start
with `read <path>:raw:1-99999`. A result that ends with a note in brackets
is not the end of the file: read on with `read <path>:raw:<N>-99999`, where
N is the line after the last one shown. With two notes, the smaller line
number is right; the other skips lines. Do not read the narrower range a
note suggests: its page ends without a note, as if the file did. A line the
note calls partial is longer than a page: go on from the line after it, and
say which line you could not see whole. Only a result without a note ends
the file. Never act on a partial read.

Before dispatching Task 1, `read skill://subagent-driven-development/references/preflight.md`
and follow it. It gives you the conflict scan, the review list (which tasks
get their own review) and the waves (which run in parallel).

## Seats

On omp the `task` tool has no `model:` field (unless `task.perCallModel`,
default `off`, adds one) — the agent TYPE carries the model, the thinking
level, and the tool set. **Always dispatch SDD work with one of these
agents,** never with the bundled `task` or `reviewer`.

| Role | `agent:` | Shipped default · thinking | Falls back to | Tools |
|---|---|---|---|---|
| Implementer (every task, fix rounds 1-2) | `sdd-implementer` | sonnet-5-6 · medium | sonnet-5-5, `@task` | edit/test set, no subagents |
| Fix round 3, a BLOCKED takeover, or a ruled strongest-seat first implementation | `sdd-escalation-implementer` | opus-5-6 · **max** | opus-5-5, `@slow` | same as implementer |
| Task reviewer | `sdd-reviewer` | sonnet-5-6 · high | sonnet-5-5, `@task` | `read`, `grep`, `glob` — no edit, bash, or file-write tool |
| Scoped re-review | `sdd-rereviewer` | sonnet-5-6 · low | sonnet-5-5, `@task` | `read`, `grep`; ≤4 working calls plus `yield` (a justified fifth working call is allowed) |
| Final whole-branch review | `sdd-final-reviewer` | opus-5-6 · **max** | opus-5-5, `@slow` | read-only + focused bash |

Before Task 1, run `omp config get task.capEffortAtParent`: on `true`, your
own thinking level caps every seat. For that, overrides, fallbacks, what a
reviewer can reach, and tasks for the strongest seat:
`read skill://subagent-driven-development/references/seats.md`.

## The Task Loop

Everything you paste into a dispatch prompt — and everything a subagent
prints back — stays resident in your context for the rest of the session
and is re-read on every later turn. Hand artifacts over as files.

**Waiting on dispatched subagents:** never poll a wait interface with
short timeouts, and never sit in one silent, open-ended wait either.
While you have local work — ledger updates, packaging the next review,
reading reports — keep working; child results arrive on their own.
When you are genuinely idle, wait in bounded stretches (five to ten
minutes, where your platform allows), and between stretches post one
line of status and reconcile your live children: list them, and chase
any that finished without reporting. A bounded stretch keeps nearly
all of a long wait's efficiency while guaranteeing a stuck or lost
child is noticed within minutes, not at the end of the session.

**Reading results:** a result that carries a `<preview full-output="agent://<id>">`
pointer is cut. Read `agent://<id>` in full before you act on it.

### 1. Dispatch the implementer

Record BASE (`git rev-parse HEAD` in the plan checkout) before dispatching —
the review package and fix-round diffs need it. Every task in a wave shares
the wave's BASE. For a wave of two or more, first
`read skill://subagent-driven-development/references/waves.md`.

Run `bash scripts/task-brief PLAN_FILE N` by its absolute path, from the
working tree you're executing in: it writes the task's brief and prints the
path. Then `read skill://subagent-driven-development/implementer-prompt.md`
and dispatch with it. Dispatch a wave's implementers together: ONE `task`
call with one item per task. A task runs only in the wave the ledger gave it.

Ledger each dispatch the moment you have the agent id, so it and BASE survive
compaction:
`Task <N>: dispatched (BASE <base7>, implementer <id>[, worktree <absolute path>])`,
the worktree part for a wave task only.

### 2. Handle the report

Now `read skill://subagent-driven-development/references/handling-reports.md`
and follow it for the status reported: DONE, DONE_WITH_CONCERNS,
NEEDS_CONTEXT or BLOCKED.

### 3. Review the task

Task reviews run for the tasks on the review list (Setup); every other task
gets its review from the final whole-branch review. Per-task reviews are
task-scoped gates; the broad review happens once, at the end. For a task on
the list, never skip the review, and never accept a report missing either
verdict — spec compliance AND task quality are both required. Implementer
self-review never replaces a review: for a listed task the task review is
it, for any other the final review is.

Run `bash scripts/review-package PLAN_FILE BASE HEAD` by its absolute path,
from the working tree you're executing in; it prints the package's path. (An
unmerged wave task: its branch `sdd/<plan>/task-<N>` in place of HEAD.) Then
`read skill://subagent-driven-development/task-reviewer-prompt.md` and dispatch
`sdd-reviewer` with it, at `effort: "hi"` when `task.enableEffort` is on. When the result arrives,
`read skill://subagent-driven-development/references/review-results.md`;
if it lists `cannot_verify` items,
`read skill://subagent-driven-development/references/cannot-verify.md`
and resolve each one.

### 4. The fix loop

The loop triggers when the review reports `spec_compliance: issues`, any
Critical or Important finding, or a `cannot_verify` item you confirmed as a
real gap. Now `read skill://subagent-driven-development/references/fix-loop.md`
and follow it. **Three rounds maximum per task.** Minor findings never enter
the loop: ledger each as `Task <N>: minor (deferred): <one-liner>`.

### 5. Complete the task

A task is done when its review comes back clean, when every open finding is
parked with a ruling at the cap, or, for a `review at final` task, when your
own run of its covering tests passes.

A task of a wave of two or more merges first, and the wave's full suite runs
after its last merge: follow the second part of
`skill://subagent-driven-development/references/waves.md`.

Then append the completion line to the ledger in the same message as your
other bookkeeping:

- `Task <N>: complete (commits <base7>..<head7>, review clean)`
- `Task <N>: complete (commits <base7>..<head7>, <K> parked)` after a
  tripped breaker
- `Task <N>: complete (commits <base7>..<head7>, review at final — tests: <command>, pass)`

Then mark the todo complete. Start the next wave only when every task of
this one is complete and merged; never start it while a task has open
Critical/Important issues that are neither fixed nor parked-with-ruling at
the cap.

## Final Review and Finish

When every task is complete, `read skill://subagent-driven-development/references/final-review.md`
and follow it to the end. Your final message lists every ruling you made and
every deferred minor.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Close enough on spec compliance" | Reviewer found spec gaps = not done. Fix or hit the cap and adjudicate — those are the only exits. |
| "I'll fix it myself, dispatching is overhead" | Only when the reviewer gave the exact replacement AND you can prove it in one command — then ledger the proof. Anything else: resume the implementer. |
| "One more round will converge" | Past three rounds, rounds don't converge — the failure is structural. Adjudicate and route. |
| "The reviewer will just find something new anyway" | Scoped re-reviews verify fixes; they cannot wander. New findings on untouched code go to the ledger, not the loop. |
| "This finding is obviously wrong, I'll drop it" | You adjudicate only at the cap, and every ruling is a ledger entry. Silent discards are forbidden. |
| "The fix was small, skip the re-review" | Small is not the test — proven is. If you cannot run one command that proves the exact property (and ledger it), the round ends with a scoped re-review. |
| "This auth change is one line — review it at final" | Risk class, not size, puts a task on the review list. One line of auth gets its own review. |
| "The report says the tests pass, skip my run" | For a `review at final` task, your run is the only check before the merge. Run it. |
| "These two tasks barely touch — same wave" | A shared file or a Consumes/Produces link means separate waves. A conflict costs a rebase round; a silent clash between them costs the final review. |
| "Ledger bookkeeping is overhead" | The ledger is what survives compaction. Controllers without one have re-dispatched entire completed task sequences. |
| "The implementer spawned its own reviewer — free extra assurance" | It's a duplicate seat reviewing the same diff; the task review is the gate. A worker-spawned reviewer is a defect to flag, not rigor. |

One plan from setup to finish, as an example:
`skill://subagent-driven-development/references/example.md`.
