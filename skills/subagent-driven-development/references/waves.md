# A Wave of Two or More Tasks

Part of superpowers:subagent-driven-development. Read it before you dispatch
a wave of two or more tasks: the first part governs the dispatch, the second
the merge. A wave of one runs in the plan checkout and needs none of this.

## Before the dispatch: a worktree per task

**A wave of two or more: one git worktree per task, not omp isolation.**
Implementers sharing one checkout overwrite each other, and
`task.isolation.enabled` does not fit SDD. Under the default
`task.isolation.merge: patch` an isolated run's work lands as an applied
but uncommitted diff, so a review package has no commit range to cut.
`merge: branch` keeps the commits, but omp cherry-picks them onto the plan
branch the moment the task ends, before any review, under new commit ids,
and deletes the task branch. And fix rounds 1-2 resume the implementer,
which an isolated agent cannot take. Measured on omp 18.11.0: a `write
agent://<id>` to an isolated agent answers `Delivered`, the agent commits
its fix in its own copy, and the fix never reaches the plan branch while
the session runs; after the session ended it sat on a leftover
`omp/task/<id>` branch that also repeats the already-merged commit.
Before dispatching the wave, from the plan checkout, add one
worktree per task at the plan branch's head:

```bash
repo=$(basename "$(git rev-parse --show-toplevel)")
omp worktree add -b "sdd/<plan>/task-<N>" ~/.omp/wt/"$repo-<plan>-task-<N>"
```

**With ovnfs on PATH, wave tasks still use `omp worktree add`,** though
omp's system prompt then asks for ovnfs checkouts as second copies. A
wave task's branch must be in the plan checkout's repository, where the
review packages and the merge read it. `omp worktree add` puts it there,
inside an ovnfs checkout too. An ovnfs checkout keeps its commits in its
own private git directory, and its `ovnfs apply --branch` writes them to
the folder ovnfs copied, which is not the plan checkout when the plan
checkout is an ovnfs checkout itself. If a wave task's copy is an ovnfs
checkout anyway, bring its branch into the plan checkout with
`git fetch <its path> +sdd/<plan>/task-<N>:sdd/<plan>/task-<N>` before
each review package and before the merge (the `+` lets a rebased branch
through), never with `ovnfs apply`. Where this skill says `git worktree
remove`, use `ovnfs rm <name>`, only after `git -C <its path> status
--porcelain -uall` prints nothing: it never refuses.

`<plan>` is the plan file's name without `.md`;
superpowers:using-git-worktrees says why `omp worktree add` and
`~/.omp/wt/`. Then, in each new worktree and before dispatching, run the
project's install step there (`npm ci`, `uv sync`, the plan's setup
command), even when the clone succeeded, and copy over an untracked `.env`
the tests need: omp's clone leaves `.env` files out. A clone that fell back to a
plain checkout has no `node_modules` or other build output at all, and a
successful clone copies an in-project virtualenv (`.venv`) that keeps
absolute paths into the plan checkout — its scripts' interpreter, any
editable install — so tests run with it would run the plan checkout's
code. Remove a cloned in-project virtualenv before the install step
recreates it (`uv sync`, or `python3 -m venv .venv` and `.venv/bin/python
-m pip install -e .` — the venv's own pip, not the one on `PATH`). Then
check that the code resolves in the worktree, with `cwd` outside it (`/`)
so the current directory is not on the import path: for Python,
`<worktree>/.venv/bin/python -c 'import <package>;
print(<package>.__file__)'` must print a path under the worktree. Record
`git -C <worktree> status --porcelain` after the install: files the
install wrote are not the implementer's (DONE compares against this). A
wave of one runs in the plan checkout, with no extra worktree.

**Until it merges, a wave task lives in its worktree, not in yours.** The
`task` tool has no `cwd`, so every subagent starts in your checkout, which
does not have the task's commits yet. So every dispatch for the task —
implementer, re-dispatch, escalation, reviewer, re-reviewer — carries its
worktree's absolute path: the implementer template's `Work from:` line
and its wave line (in a wave of two or more, the implementer runs only
the covering tests before committing; you run the full suite after the
wave merges), and for a reviewer a `Checkout: <path>` line saying to
read the changed files and their call sites there. Every command you
run for the task (its tests, a proven-trivial fix and its commit) runs
with the `bash` tool's `cwd` set to that path, and its branch
`sdd/<plan>/task-<N>` stands
in for HEAD in every review-package command for it. The skill's scripts
(`task-brief`, `review-package`) still run from the plan checkout, never
from a task worktree: they write into the workspace of the checkout they
run in, and a task worktree's copy is deleted with it. If the session
never got `/move`d into the plan's worktree (Setup), run every git command
that touches the plan branch with `cwd` set to the plan checkout, too.

## When a task is done: merge, test, clean up

**A wave task merges first, and its tests run before the merge commits.**
From the plan checkout, as soon as the task is done (wave tasks are
independent, so their order does not matter, except that a task which changed
a file outside its brief goes last: see DONE_WITH_CONCERNS in
`skill://subagent-driven-development/references/handling-reports.md`):

```bash
git merge --no-ff --no-commit "sdd/<plan>/task-<N>"
# if the merge changed a manifest or a lockfile, install first (`npm ci`, not `npm install`)
# run the task's covering tests on the merged tree, output to a workspace file
git commit --no-edit
```

If git refuses to start the merge (`untracked working tree files would be
overwritten`, or local changes to a file the merge touches), no merge is
in progress, so `git merge --abort` has nothing to abort, and the fault is
in your checkout, not the task: move the named untracked file out of the
way (it is yours if setup or a script made it; otherwise ask), or commit or
stash a tracked change of yours, then merge again. That costs the task no
round.

If the merge stops on a conflict, or the covering tests fail on the merged
tree, run `git merge --abort` and send the task back to its implementer
(`write agent://<id>`) with the plan branch's name and, for a failure, the
output file's path: rebase onto the plan branch, fix what the merge
exposed, re-run its covering tests, report again. Each such round counts
toward the task's three rounds, with the fix loop's seats: round 3 is a
fresh `sdd-escalation-implementer` whose dispatch names the plan branch,
the worktree, and the conflict or the failing output file, framed as
"rebase this task's branch onto the plan branch and make its covering
tests pass on the result". A task whose three rounds were already spent in
its review loop still gets one merge round, on that seat. Ledger each round
as `Task <N>: rebased (<conflict | failing test>)`. A task that still
conflicts or fails after its last round is never parked and never merged:
ledger `Task <N>: merge stuck (<conflict | failing test>)`, merge the wave's
other tasks, start no new wave, and stop and ask. A `review per-task` task
whose rebase changed code gets its task review again, not a scoped
re-review (there are no open findings to check, and the rebase may have
changed anything): `review-package PLAN_FILE "$(git merge-base
<plan-branch> sdd/<plan>/task-<N>)" sdd/<plan>/task-<N>` — a SHA, since the
plan branch moves when a sibling merges — then `sdd-reviewer`, at `effort:
"hi"` when `task.enableEffort` is on. A failure that belongs to a task
already merged, not to this one: abort this merge, get a fix on the plan
checkout (below), then merge this one.

Right after the merge commit, ledger `Task <N>: merged (<sha7>)`, then
remove the task's worktree and branch: `git worktree remove <path>`, then
`git branch -d "sdd/<plan>/task-<N>"`. If the removal refuses, read
`git -C <path> status --short`: use `--force` only when nothing it lists is
missing from the merge; otherwise ledger it and leave it for Finish. A
refusal that names submodules lists nothing: before `--force`, fetch each
submodule's new commits into the plan checkout's copy of that submodule.

After the last task of a wave of two or more merges, run the full suite once
in the plan checkout, output to a workspace file, and ledger `Wave <K>:
suite pass` or `Wave <K>: suite fail (<failing tests>)`. Implementers ran
only their covering tests, in worktrees without their siblings, so this is
the first full run on the combined tree. Any failure here gets a fix on the
plan checkout before the next wave or the final review — the last wave's
suite runs too. A test on the ledger's `Baseline: fails` line failed before
the plan started: it is not a failure here.

**A fix on the plan checkout:** write a brief,
`<workspace>/wave-<K>-fix-brief.md`: the failing tests, the output file, the
test command to make pass, and the wave's merge commits; when one merged
task owns the failure, that task's brief and report paths. Dispatch a fresh
`sdd-implementer` with the implementer template, task `Wave <K> fix`,
`Work from:` the plan checkout, that brief, and
`<workspace>/wave-<K>-fix-report.md` as its report file, and ledger `Wave
<K>: fix dispatched (implementer <id>)`. Merge nothing else while it works.
When it reports, run the full suite yourself and ledger `Wave <K>: fix
(<failing tests>; commits <a7>..<b7>)`, then `Wave <K>: suite pass`, or
`Wave <K>: suite fail (after fix: <failing tests>)` and stop and ask.
