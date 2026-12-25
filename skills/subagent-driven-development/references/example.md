# Example Workflow

Part of superpowers:subagent-driven-development. One plan from setup to
finish, for when you want to see the steps together.

```
You: I'm using Subagent-Driven Development to execute this plan.

[Setup: the approval named a new branch feat/hooks in this checkout — git switch -c feat/hooks, project setup and baseline tests in place, no worktree, no /move]
[Read plan file once: docs/plans/feature-plan.md]
[Resolve workspace: bash scripts/sdd-workspace docs/plans/feature-plan.md — no ledger inside, fresh start]
[On omp: scripts dir resolved with realpath skill://subagent-driven-development/scripts and added to the ledger as "SDD scripts: <dir>"; each script runs as bash <dir>/<name>]
[Create todos for all tasks]
[Pre-flight scan → ledger: Tasks 1, 3, 4: review at final · Task 2: review per-task — persisted data (repair rewrites stored records) · Wave 1: tasks 1, 3 · Wave 2: tasks 2, 4]

Wave 1: Task 1 (hook installation script) and Task 3 (help text)

[Two worktrees: omp worktree add -b sdd/feature-plan/task-1 …, and task-3; npm ci in each, and a check that the code resolves in the worktree]
[Run task-brief for Tasks 1 and 3; ONE task call with two implementer items, each naming its worktree]
[Ledger: Task 1: dispatched (BASE a1b2c3d, implementer Impl1, worktree /home/me/.omp/wt/app-feature-plan-task-1)]

Implementer: "Before I begin - should the hook be installed at user or system level?"

You: [write agent://Impl1] "User level (~/.config/superpowers/hooks/)"

Implementer: [Later]
  - Implemented install-hook command
  - Added tests, 5/5 passing
  - Self-review: Found I missed --force flag, added it
  - Committed

[Task 1 is review at final: run the brief's covering test in its worktree — npm test test/install.test.js: 5/5 passing]
[git merge --no-ff --no-commit sdd/feature-plan/task-1; covering test on the merged tree passes; git commit --no-edit]
[Ledger: Task 1: merged (9a8b7c6); worktree and branch removed]
[Ledger: Task 1: complete (commits a1b2c3d..d4e5f6a, review at final — tests: npm test test/install.test.js, pass)]
[Task 3 likewise; its merge was the wave's last, so the full suite runs once in the plan checkout — Ledger: Wave 1: suite pass]

Wave 2: Task 2 (recovery modes, review per-task) and Task 4

[Run task-brief for Task 2; dispatch implementer with brief + report paths + context]
[Ledger: Task 2: dispatched (BASE e5f6a7b, implementer Impl2, worktree /home/me/.omp/wt/app-feature-plan-task-2)]

Implementer: [No questions]
  - Added verify/repair modes
  - 8/8 tests passing
  - Committed

[Run review-package PLAN_FILE BASE sdd/feature-plan/task-2; dispatch sdd-reviewer with the printed path]
sdd-reviewer: spec_compliance: issues · task_quality: needs_fixes
  spec_issues: ["Missing: progress reporting (spec says 'report every 100 items')"]
  findings: [{severity: Important, location: src/recovery.js:7, body: "Magic number (100)"}]

[Fix round 1: write agent://Impl2 with both findings]
Implementer: Added progress reporting, extracted PROGRESS_INTERVAL constant.
  Re-ran test/recovery.test.js — 10/10 passing. Fix report appended.

[Run review-package PLAN_FILE FIX_BASE sdd/feature-plan/task-2; dispatch sdd-rereviewer]
sdd-rereviewer: round_verdict: all_addressed
  finding_verdicts: [{Missing progress reporting: ADDRESSED, src/recovery.js:41},
                     {Magic number: ADDRESSED, src/recovery.js:7}]
  new_breakage: [] · out_of_scope: []

[Ledger: Task 2: fix round 1/3 (2 addressed, 0 open; commits e5f6a7b..b7c8d9e)]
[Merge sdd/feature-plan/task-2 the same way; Ledger: Task 2: merged (c3d4e5f)]
[Ledger: Task 2: complete (commits e5f6a7b..b7c8d9e, review clean)]

...

[After the last wave: read the plan from the end of its last task and run every check its closing sections name]
[Run review-package PLAN_FILE MERGE_BASE HEAD; dispatch sdd-final-reviewer naming Task 2's class, and Tasks 1, 3, 4 as review at final]
[Read the full result at agent://<id>]
sdd-final-reviewer: Ledger triage: deferred minors — none block merge. **Mergeable:** yes

[Final message: "Rulings I made" and "Deferred minors", every ledger line of each]
[Delete this plan's workspace — the record now lives in git]

Done! Using superpowers:finishing-a-development-branch.
```
