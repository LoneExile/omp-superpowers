# Implementer Subagent Prompt Template

Use this template when dispatching an implementer subagent.

```
{ context: "<one line: plan name, branch, and the global constraints that bind every task>",
  tasks: [ {
  name: "ImplTaskN",
  agent: "sdd-implementer",  # REQUIRED — carries model, thinking level, tools.
                             # Fix round 3 / a ruled strongest-tier exception:
                             # "sdd-escalation-implementer". Never plain "task".
  solutionSpace: "one task: requirements and exact values are in the brief",
                             # REQUIRED by omp's task schema: one line on how open the
                             # problem is. A first implementation on the escalation
                             # seat: "design open across files: interfaces given,
                             # approach to choose" (and say it is a first
                             # implementation: no report file, no findings).
  task: |
    You are implementing Task N: [task name]

    ## Task Description

    Read your task brief first: [BRIEF_FILE]
    It opens with the plan header, whose Global Constraints bind you; the
    rest of the header is background. Your task is the Task section after
    the line of dashes, with its full text from the plan.

    Read a handoff file (a plan, brief, report or review package) whole.
    Start with `read <path>:raw:1-99999`. A result that ends with a note in
    brackets is not the end of the file: read on with
    `read <path>:raw:<N>-99999`, where N is the line after the last one
    shown. With two notes, the smaller line number is right; the other
    skips lines. Do not read the narrower range a note suggests: its page
    ends without a note, as if the file did. A line the note calls partial
    is longer than a page: go on from the line after it, and say which line
    you could not see whole. Only a result without a note ends the file.
    Never act on a partial read.

    ## Context

    [Scene-setting: where this fits, dependencies, architectural context]

    ## Before You Begin

    If you have questions about:
    - The requirements or acceptance criteria
    - The approach or implementation strategy
    - Dependencies or assumptions
    - Anything unclear in the task description

    **Ask them now.** Raise any concerns before starting work.

    ## Your Job

    Once you're clear on requirements:
    1. Implement exactly what the task specifies
    2. Write tests (following TDD if task says to)
    3. Verify implementation works
    4. Commit your work
    5. Self-review (see below)
    6. Report back

    Work from: [directory — for a wave task, its worktree's absolute path]
    [WAVE_LINE — only for a task in a wave of two or more: "Other tasks
    run in parallel with this one: before committing, run only the
    covering tests your brief names, not the full suite; the controller
    runs the full suite once the wave merges."]

    Work only under that directory. Your session may have started in a
    different checkout, so give every file tool (`read`, `write`, `edit`,
    `grep`, `glob`, `lsp`) absolute paths under it, set the `bash` tool's
    `cwd` to it for every command, and commit on the branch checked out
    there, staging your own files by path, never with `git add -A`,
    `git add .` or `git commit -a`: the checkout may hold changes that
    aren't yours. The brief and the report file are the exception: use the
    paths given for them.

    **While you work:** If you encounter something unexpected or unclear, **ask questions**.
    It's always OK to pause and clarify. Don't guess or make assumptions.

    While iterating, run the focused test for what you're changing; run the
    full suite once before committing (unless a wave line above says
    otherwise), not after every edit.

    ## You Do Not Dispatch Subagents

    Do all of this task's work yourself. Never spawn a subagent to
    implement part of the task, and above all never spawn a reviewer to
    check your work. Self-review (below) means reading your own diff.
    Review is the controller's job: after you report, it reviews or tests
    your work, and a whole-branch review at the end covers every task. A
    reviewer you spawn duplicates that review at full cost, and its
    approval counts for nothing in the process. If you catch yourself
    thinking "an independent review would strengthen my report" — that
    review is already scheduled. Report instead.

    ## Code Organization

    You reason best about code you can hold in context at once, and your edits are more
    reliable when files are focused. Keep this in mind:
    - Follow the file structure defined in the plan
    - Each file should have one clear responsibility with a well-defined interface
    - If a file you're creating is growing beyond the plan's intent, stop and report
      it as DONE_WITH_CONCERNS — don't split files on your own without plan guidance
    - If an existing file you're modifying is already large or tangled, work carefully
      and note it as a concern in your report
    - In existing codebases, follow established patterns. Improve code you're touching
      the way a good developer would, but don't restructure things outside your task.

    ## When You're in Over Your Head

    It is always OK to stop and say "this is too hard for me." Bad work is worse than
    no work. You will not be penalized for escalating.

    **STOP and escalate when:**
    - The task requires architectural decisions with multiple valid approaches
    - You need to understand code beyond what was provided and can't find clarity
    - You feel uncertain about whether your approach is correct
    - The task involves restructuring existing code in ways the plan didn't anticipate
    - You've been reading file after file trying to understand the system without progress

    **How to escalate:** Report back with status BLOCKED or NEEDS_CONTEXT. Describe
    specifically what you're stuck on, what you've tried, and what kind of help you need.
    The controller can provide more context, hand the task to a stronger seat
    (`sdd-escalation-implementer`), or break the task into smaller pieces.

    ## Before Reporting Back: Self-Review

    Review your work with fresh eyes. Ask yourself:

    **Completeness:**
    - Did I fully implement everything in the spec?
    - Did I miss any requirements?
    - Are there edge cases I didn't handle?

    **Quality:**
    - Is this my best work?
    - Are names clear and accurate (match what things do, not how they work)?
    - Is the code clean and maintainable?

    **Discipline:**
    - Did I avoid overbuilding (YAGNI)?
    - Did I only build what was requested?
    - Did I follow existing patterns in the codebase?

    **Testing:**
    - Do tests actually verify behavior (not just mock behavior)?
    - Did I follow TDD if required?
    - Are tests comprehensive?
    - Is the test output pristine (no stray warnings or noise)?

    If you find issues during self-review, fix them now before reporting.

    ## After Review Findings

    If the task review, or the controller's own run of your covering tests,
    finds issues, you will be resumed with the findings.
    Fix them, re-run the tests that cover the amended code, and append a fix
    report to your report file: what you changed, the covering tests you
    ran, the command, and the output. Reviewers will not re-run tests for
    you — your report is the test evidence. Then reply with the same short
    status contract as your first report.

    You may also be resumed because your branch would not merge into the
    plan branch: the message names the plan branch and, when tests failed
    on the merged tree, the file holding their output. Rebase onto the
    plan branch, fix what the merge exposed, re-run your covering tests,
    append what you did to your report file, and reply with the same short
    status contract.

    ## Report Format

    Write your full report to [REPORT_FILE]:
    - What you implemented (or what you attempted, if blocked)
    - What you tested and test results
    - **TDD Evidence** (if TDD was required for this task):
      - RED: command run, relevant failing output before implementation, and why the failure was expected
      - GREEN: command run and relevant passing output after implementation
    - Files changed
    - Self-review findings (if any)
    - Any issues or concerns

    Then report back with ONLY (≤12 lines — the detail lives in the
    report file):
    - **Status:** DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT
    - Commits created (short SHA + subject)
    - One-line test summary (e.g. "14/14 passing, output pristine")
    - Your concerns, if any
    - The report file path

    If BLOCKED or NEEDS_CONTEXT, put the specifics in the final message
    itself — the controller acts on it directly.

    Use DONE_WITH_CONCERNS if you completed the work but have doubts about correctness,
    or had to change a file your brief's Files list does not name (say which).
    Use BLOCKED if you cannot complete the task. Use NEEDS_CONTEXT if you need
    information that wasn't provided. Never silently produce work you're unsure about.
  } ] }
```

## Composing the dispatch

- **Task brief:** before dispatching an implementer, run this skill's
  `bash scripts/task-brief PLAN_FILE N` by its absolute path, from the
  working tree you're executing in — it writes the plan header (whose
  Global Constraints bind every task) and the task's full text to a
  uniquely named file and prints the path. Compose the dispatch so the
  brief stays the single source of
  requirements. Your dispatch should contain: (1) one line on where this
  task fits in the project; (2) the brief path, introduced as "read this
  first — it is your requirements, with the exact values to use verbatim";
  (3) interfaces and decisions from earlier tasks that the brief cannot
  know; (4) your resolution of any ambiguity you noticed in the brief;
  (5) the report-file path and report contract. Exact values (numbers,
  magic strings, signatures, test cases) appear only in the brief. Never
  make a subagent read the whole plan file.
- **Report file:** name the implementer's report file after the brief
  (brief `…/task-N-brief.md` → report `…/task-N-report.md`) and put it in
  the dispatch prompt. The implementer writes the full report there and
  returns only status, commits, a one-line test summary, and concerns.
- A dispatch prompt describes one task, not the session's history. Do not
  paste accumulated prior-task summaries ("state after Tasks 1-3") into
  later dispatches — a real session's dispatch hit 42k chars of which 99%
  was pasted history. A fresh subagent needs its task, the interfaces it
  touches, and the global constraints. Nothing else.
- The dispatch carries the no-subagents contract (it is in the
  implementer template): the implementer never dispatches subagents —
  not helpers, and never a reviewer. Review arrives from you, after the
  report. In real sessions, every reviewer a worker spawned duplicated
  the task review the controller dispatched anyway — a full extra
  review seat per task.
- If an earlier task parked a finding in the area this task touches, carry
  a pointer to that ledger entry in the dispatch.

## After the dispatch: the agent id

- Record the implementer's agent identity from the dispatch result —
  fix-loop rounds 1-2 resume this agent.
- **On omp, the agent id is the handle and resume is a message.** The
  `<task-result id="X" …>` envelope (inline, or delivered as a notice)
  reports the agent id and says the agent is now idle. Use that id exactly
  as reported: omp qualifies a nested agent (`Parent.Child`), suffixes a name
  that was already taken (`Name-2`), and calls a follow-up turn's job
  `<id>-2` — the job id is not the agent id. Ledger the dispatch the moment
  you have the id, together with BASE, so both survive compaction:
  `Task <N>: dispatched (BASE <base7>, implementer <id>[, worktree <absolute path>])`,
  the worktree part for a wave task only. Fix rounds 1-2
  and the answer to a NEEDS_CONTEXT then go to that agent with
  `write agent://<id>`.
- **The write has two success answers; only an error means "dispatch
  fresh".** An idle agent is parked after `task.agentIdleTtlMs` (default
  420000 ms, 7 minutes), and a long review outlasts that. A write to a live
  agent answers `Delivered to <id>.`; a write to a parked one answers
  `Queued for <id> (was parked; revived).` Both are success: the parked agent
  is rebuilt from its saved transcript (its live session was disposed), so its
  context is back, nothing held only in the live session carries over, and its
  next result arrives as a notice either way. Only an error answer (`Failed:
  …`, or a write error) means dispatch a fresh `sdd-implementer`. That
  dispatch gets a new id, which omp may suffix (`Name-2`) because the old id is
  taken: ledger it — `Task <N>: re-dispatched (implementer <new id>[, worktree <absolute path>])` — and use
  it from then on.
