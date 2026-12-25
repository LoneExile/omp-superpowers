# Final Review and Finish

Part of superpowers:executing-plans. Read it when every task in the plan is
complete.

## Final Review

Before the review package, finish the plan's closing sections. The last
task's brief ends at the first plan-level heading after it (`task-brief`
names it), so nothing from there on is in any brief. Read those sections
and run every check they name, comparing each `Expected:` line; fix any
failure like a failing step before building the package. Plan-authoring
notes (self-review, execution handoff) are not steps.

Run `bash ../subagent-driven-development/scripts/review-package PLAN_FILE MERGE_BASE HEAD`
by its absolute path, from the working tree you're executing in (MERGE_BASE = the commit the branch started from, e.g.
`git merge-base main HEAD`) and review from the file it prints.

**With a subagent tool:** dispatch the reviewer on the most capable
available model — the whole-branch review is a judgment task — using
superpowers:requesting-code-review's
`skill://requesting-code-review/code-reviewer.md`, with the
package path, the plan and spec paths, the plan's Review Focus section
verbatim if it has one (the input classes and failure modes the plan's
tests do not exercise — the reviewer checks each deliberately), and a
pointer to the ledger's `Ruling:` lines so it can weigh the calls you
made. Specify the model
explicitly; an omitted model inherits the session's, which may not be the
most capable. This is the one fresh context the whole run buys. Do not
skip it, and do not replace it with your own read of the diff.

**On omp:** the `task` tool has no `model:` field by default — the agent type
carries the model — so choosing the reviewer's model means choosing its
agent. Dispatch `sdd-final-reviewer`, the whole-branch reviewer this
plugin ships, not the bundled `reviewer` or `task` agent. Give it the
inputs above and say the plan ran inline, with no task reviewed, so it
checks every change rather than only cross-task seams. Name every task the
plan marks `**Review:** per-task`, with its class, so it goes deepest
there. Do not paste
code-reviewer.md into the dispatch: the agent reads the review rubric from
it itself, and its own `<output>` governs. Its model is whatever this host
maps that agent to: opus-5-6 · max by default (opus-5-5, then `@slow`, on a
host without it), re-pointed with `task.agentModelOverrides`. Its result has
findings with severities, a `### Ledger triage` over the `Ruling:` lines you
passed (a line it marks fix-before-merge is a finding like any other), a
`### Declined to judge` list, and **Mergeable:**, in that order. The task
result can arrive cut to its first 5,000 characters, and those sections come
last, so read the whole result at `agent://<id>` — the id exactly as the
result reports it — before you sort any finding.

The reviewer starts in the session's cwd — the `task` tool has no `cwd`
argument. If the plan runs in a worktree made with `omp worktree add` and
your human partner has not run `/move <path>`, it would read and run `git`
in the ORIGINAL checkout. Get `/move` first. If you cannot, put the
worktree's absolute path in the dispatch and tell the reviewer to use
absolute paths and the `bash` tool's `cwd` parameter throughout.

**Without a subagent tool:** read code-reviewer.md and perform that review
yourself against the package, as a separate pass after the last task's
ledger line. Write `Final review: self-review (no subagent tool)` to the
ledger, and say so in your final message: a self-review by the author is
weaker than a fresh reviewer, and your human partner decides whether that
is enough before merge.

Sort the findings before you act on any of them. The reviewer's severity
labels are advice; the gate is yours. Its "Declined to judge" list is
yours too: every line there is a ruling you make and ledger, exactly like
a plan conflict — `Final: Ruling: <behavior the reviewer set aside> —
<what a reasonable person using this software gets, and why that stands
or why it is now a finding> — <cost if wrong>`. Re-grade first, by effect: the
spec is a vision document, and a finding's grade is what a reasonable
person using this software gets if it ships, not whether the spec names
the input that triggers it — a reviewer who set a finding at Minor
because the spec was silent has graded the spec, not the effect. Then:

- **Critical and Important** enter the fix pass.
- **Minor** goes to the ledger as `Final: minor (deferred): <one-liner>`
  and to your final message under "Deferred minors". Minors never enter
  the fix pass, and never become rulings — a ruling is a decision about a
  conflict, not a note that you declined a polish suggestion.

Fix the Critical and Important findings yourself — you are the
implementer here — in ONE pass. Each fix is verified by TDD, not by a
second reviewer: write the test that reproduces the finding, watch it
fail, make it pass, then run the whole suite. Record each in the ledger as
`Final: fixed <finding> — <test name> RED→GREEN, suite <N>/<N>`. A fix
without a test that failed first is not verified; a suite that is not
green after the pass (but for the ledger's `Baseline: fails` tests) means
the pass is not over. Do not dispatch a
re-review: it would re-read a diff whose covering tests already answer
"addressed" and whose suite run already answers "broke nothing".

A finding you decide not to fix is a ruling — `Final: Ruling: <finding> —
<why the code stands> — <cost if wrong>` — and reaches your human partner
in the rulings list. There is no second fix pass.

## Finish

Before you delete anything, collect every ledger line containing
`Ruling:` into your final message under "Rulings I made", in the order you
made them, each with what it costs if wrong, and every `minor (deferred)`
line under "Deferred minors". Both lists are exhaustive. Your final
message is the only place the decisions you took on your human partner's
behalf — and the findings you chose not to act on — reach them.

When the final review is clean and its fixes are committed, delete this
plan's workspace directory — the git history is the record now. Sibling
directories belong to other plans; leave them alone.

Use superpowers:finishing-a-development-branch.
