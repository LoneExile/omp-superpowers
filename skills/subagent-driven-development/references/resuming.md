# Resuming From an Existing Ledger

Part of superpowers:subagent-driven-development. Read it when this plan's
workspace already has a ledger at `<workspace>/progress.md`, before anything
else.

First get onto the branch the ledger's `Setup:` line names (`git switch`, or
its worktree): every check below compares against that branch's HEAD.

If its first line names your plan file, first find wave tasks that merged
before the ledger caught up: for every wave task whose branch still exists
and that has no `merged` line, whatever its last line, the merge happened
when the branch has commits past its BASE
(`git rev-list --count <BASE>..<branch>` is 1 or more) AND its tip is an
ancestor of the plan branch (`git merge-base --is-ancestor <branch> HEAD`);
ledger `merged` for it. A branch with no commits past BASE also passes the
ancestor test; it is an unstarted or lost task, never a merged one. Then
take each task by its last ledger line:
- `complete`: DONE — do not re-dispatch it; resume at the first task
  without one.
- Any wave task without a `complete` line: before you act on it, read
  `skill://subagent-driven-development/references/waves.md`. Until it merges,
  its worktree and its branch stand in for your checkout and HEAD.
- `merged`: clean up its worktree and branch
  (`skill://subagent-driven-development/references/waves.md`) and
  write its `complete` line.
- `dispatched` or `re-dispatched`: mid-implementation. Check `git log`
  from its BASE (on its task branch, for a wave task whose line names a
  worktree) and read `agent://<id>` before you dispatch anything. In a new
  session the agent is gone and that read fails: go by the commits, the
  report file and `git status`, and send later rounds to a fresh agent.
- `started inline`: executing-plans was on it, with the BASE that line
  names. Same check; dispatch what is left with that BASE, never a newer one.
- `fix round` or `rebased`: read `agent://<id>` first, and wait for a
  round still running. A `rebased` round that reported goes back to its
  merge; a `fix round` line with findings open goes to the next round,
  and one with none open completes the task
  (`skill://subagent-driven-development/references/fix-loop.md`). The two kinds of line
  together count toward the task's three rounds.
- `review per-task — <class or reason>`: with no `dispatched` line before
  it, the task has not started; after one, the task reported and awaits
  that review.
- `merge stuck`: the run is stopped; wait for your human partner.
- A worktree that exists for a task with no `dispatched` line is reused,
  not added again, and gets the install step and its check again
  (`skill://subagent-driven-development/references/waves.md`).

Then the final review's own lines
(`skill://subagent-driven-development/references/final-review.md`), the last
one first:
- `Final: fix dispatched`: read `agent://<id>` first, and wait for a fix
  still running: a second implementer in the same checkout would overwrite
  it. If the read fails, go by the commits since FIX_BASE,
  `<workspace>/final-fix-report.md` and `git status`, and hand what is not
  fixed yet of `<workspace>/final-fix-brief.md` to a fresh
  `sdd-implementer`. Either way, then run the one scoped re-review. The
  final review itself is not repeated.
- `Final: review dispatched`: read `agent://<id>`. If it answers, go on from
  that result, or wait for a review still running. If the read fails, as it
  does in a new session, the findings are lost: dispatch the final review
  again. Never finish on a review whose result you have not read.

Then check the plan checkout. A merge in progress (`git rev-parse -q
--verify MERGE_HEAD` prints a commit) was interrupted. If that commit is the
tip of one of this plan's `sdd/<plan>/task-<N>` branches, run `git merge
--abort` and redo that task's merge (`skill://subagent-driven-development/references/waves.md`).
Any other merge is your human partner's, with work an abort would destroy:
ask. A wave of two or
more whose tasks are all complete still needs its suite run, or its fix
and rerun, before the next wave or the final review unless its last
`Wave <K>:` line is `suite pass`
(`skill://subagent-driven-development/references/waves.md`).

A ledger whose first line names a different plan file — or a stray
ledger at the old flat path `.superpowers/sdd/progress.md` — is another
plan's progress: leave it in place and start your own, fresh.

Ledger lines are found by their prefix, never by position: another
executor sharing this ledger (executing-plans) adds its own `… scripts:`
line, and each executor adds the one it lacks. 
