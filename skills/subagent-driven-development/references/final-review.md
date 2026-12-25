# Final Review and Finish

Part of superpowers:subagent-driven-development. Read it when every task in
the plan is complete.

## Before the review: the plan's own closing sections

Before building the review package, finish the plan's own closing sections.
The last task's brief ends at the first plan-level heading after that task
(`task-brief` names it on stderr when it stops), so nothing from that heading
to the end of the plan was in any task brief. Read those sections in the plan
and run every check they name, comparing each `Expected:` line (dispatching a
fresh `sdd-implementer` if a check fails) before starting the final review. Notes the
author wrote about writing or handing off the plan (self-review, execution
handoff) are not steps.

## The final whole-branch review

The final whole-branch review gets a package too: run
`bash scripts/review-package PLAN_FILE MERGE_BASE HEAD` by its absolute
path, from the working tree you're executing in (MERGE_BASE = the commit the
branch started from, e.g. `git merge-base main HEAD`) and include the
printed path in the final review dispatch, so the final reviewer reads one
file instead of re-deriving the branch diff with git commands. Dispatch
`sdd-final-reviewer` (the deepest seat, once per plan) with a
`solutionSpace` line ("review only: the branch is given; nothing to design")
and a `task` that says the plan ran subagent-driven and names: the package
path; the plan/spec paths; the plan's Review Focus section verbatim if it
has one; every `review per-task` task with its class, which had its own task
review (so the last review spends its depth on the seams around them); every
`review at final` task, which had none, so the final reviewer does the task
review's work on it first; the ledger's deferred-minor lines and every
`Ruling:` line verbatim; every `rebased` and `Wave <K>: fix` line
(code no task review saw); and every `Task <N>: applied … proof:` line, a
fix you applied yourself on the proven-trivial route without a re-review
(the reviewer checks those as if unreviewed). Do not paste
requesting-code-review's `code-reviewer.md` into the dispatch — that
template asks a prose "Ready to merge?" and has no slot for the package or
the ledger; the agent reads that file's review rubric itself. The agent
file's `<output>` governs: findings with file:line, a `### Ledger triage`
section (each line → fix-before-merge | accept, with reason), a
`### Declined to judge` section, and a closing **Mergeable:** yes | no.
Those sections come last, so read the whole result at `agent://<id>` before
you act. Every "Declined to judge" line is a ruling you make and ledger,
exactly like a plan conflict —
`Final: Ruling: <behavior the reviewer set aside> — <what a reasonable person using this software gets, and why that stands or why it is now a finding> — <cost if wrong>`;
one that becomes a finding joins the findings below, and so does every
triage line marked fix-before-merge. Ledger `Final: review dispatched
(<agent id>)` when you send it.

If a finding goes against a ruling you made, decide that first and ledger it.
Then, for the findings that are left, dispatch ONE fix subagent
(a fresh `sdd-implementer`) with the complete list — not one fixer per finding.
Write the list to `<workspace>/final-fix-brief.md` as its brief, name
`<workspace>/final-fix-report.md` as its report file, and ledger `Final: fix
dispatched (FIX_BASE <sha7>, <agent id>)`.
Per-finding fixers each rebuild context and re-run suites; a real
session's final-review fix wave cost more than all its tasks combined.
Then run exactly one scoped re-review of the fix wave
(`bash scripts/review-package PLAN_FILE FIX_BASE HEAD` by its absolute path,
from the working tree you're executing in, over the fix range,
`skill://subagent-driven-development/re-review-prompt.md`), and check its
result by `skill://subagent-driven-development/references/review-results.md`.
Adjudicate any residual findings as in the fix loop's breaker
(`skill://subagent-driven-development/references/fix-loop.md`): park with
rulings, or rule on the load-bearing ones and ledger what you decided. Only
the four things that stop a running plan (top of SKILL.md) stop you here. There is no second fix wave —
residual load-bearing findings surface to your human partner when
finishing-a-development-branch presents the options.

## Finish

Before you delete anything, collect every ledger line containing `Ruling:` —
preflight rulings, parked findings, breaker adjudications, all of them — into
your final message under "Rulings I made", in the order you made them, each
with what it costs if wrong, and every `minor (deferred)` line under
"Deferred minors". Both lists are exhaustive: if the ledger holds a ruling or
a deferred minor, its list holds it. That list is the only place the decisions you
took on your human partner's behalf reach them — they read it and rework
whatever you got wrong. A ruling that dies with the workspace was a decision
made in secret.

Check that no wave left anything behind: `git worktree list` shows none of
this plan's task worktrees, and `git branch --list 'sdd/<plan>/*'` is empty.
Remove a leftover as in `skill://subagent-driven-development/references/waves.md`, or name it in your final message
if it holds work the merge does not.

When the final whole-branch review is clean and its fixes are merged,
delete this plan's workspace (`rm -rf <workspace>`) — the git history is
the record now. Sibling directories belong to other plans; leave them
alone.

Use superpowers:finishing-a-development-branch.
