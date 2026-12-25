# Executing Plans on omp

Part of superpowers:executing-plans. Read it before Setup, on omp.

## If your tools include `vibe_spawn` but not `task`

**On omp in vibe mode** (your tools include `vibe_spawn` but not `task`)
you are the director, and you cannot execute the plan "yourself": you have
no `bash`, `edit` or `write`. Hand the whole run to ONE `good` worker. It
executes the plan, including the final review it dispatches to
`sdd-final-reviewer` through its own `task` tool. Its brief tells it to
`read skill://executing-plans` and execute `<plan>` in `<worktree>`, and
gives two rules. First, run every test, build and script the skill calls
for: the brief must say so explicitly, because an omp 18.4.12 worker skips
checks unless its assignment explicitly instructs them. Second, when the
skill says to stop and ask your human partner, end the turn with the
question. The worker has no `todo`, so the ledger is its record. You keep
the todo list from its ledger (`<workspace>/progress.md`): each time you
read it, mark every new `Task <N>: complete` line done before you wait
again. Take its questions to your human partner and `vibe_send` the
answers. The worktree and budget limits are in "Vibe mode" in
`skill://using-superpowers/references/pi-tools.md`.

## Running the scripts

**On omp, resolve the scripts directories first.** The relative paths in
this skill (`scripts/task-start`, `../subagent-driven-development/scripts/…`)
do not resolve from the repo root, so each script runs by its absolute path,
and `omp read skill://…` lists the files but gives no filesystem path. Once,
before the first script, run
`realpath skill://executing-plans/scripts` and
`realpath skill://subagent-driven-development/scripts` in the `bash` tool
and add the printed paths to the ledger, after the identity line, as
`Executing-plans scripts: <dir>` and `SDD scripts: <dir>`. omp's shell
resolves `skill://` paths itself (its builtins and in-process coreutils,
`realpath` and `ls` among them), but an external program gets the literal
URL, and an extension can turn a command into one: RTK rewrites `ls` into
`rtk ls`. Use the printed paths everywhere else. Ledger lines are found by
their prefix, never by position. This ledger is shared with
subagent-driven-development, which writes only `SDD scripts:`: add
whichever of the two lines it lacks. Then run each script by its
absolute path, `bash <dir>/<name>`, from the working tree you're executing
in (the scripts act on its repository, as git does): `task-start` and
`task-done` from the executing-plans directory, `sdd-workspace` and
`review-package` from the SDD one. The invocation lines in this skill
stay as upstream wrote them.
