---
name: finishing-a-development-branch
description: Use when implementation is complete, all tests pass, and you need to decide how to integrate the work
---

# Finishing a Development Branch

## Overview

**Core principle:** Verify tests → Detect environment → Present options → Execute choice → Clean up.

**Announce at start:** "I'm using the finishing-a-development-branch skill to complete this work."

## Never-committed files are not yours to delete

A file in a worktree that was never committed (anything `git status
--porcelain` lists) exists nowhere else: not on any branch, not in git
history, not recoverable. Do not delete it yourself, by any route: no
`rm`, no `git clean`, no `git stash`, no `git checkout`/`git restore`, no
`git worktree remove --force`, no `ovnfs rm`. "Clean up", "remove the
worktree" and "delete the branch" do not cover these files. Only your human
partner's answer about these specific files does.

If you ask and get no answer (the question is skipped, the session is
non-interactive, or they don't reply), the answer is **keep them**: leave
the files and their worktree in place, finish the rest of the work, and
end your turn with the file list and the question.

## Step 1: Verify Tests

Run the project's full test suite (`npm test` / `cargo test` / `pytest` / `go test ./...`).

**If tests fail**, report the failures and stop — the menu comes after a green suite:

```
Tests failing (<N> failures). Must fix before completing:

[Show failures]
```

**If tests pass:** continue to Step 2.

## Step 2: Detect Environment

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" 2>/dev/null && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" 2>/dev/null && pwd -P)
# Capture now, while still inside the workspace — Step 5 changes directory
# before cleanup (Step 6) needs this value
WORKTREE_PATH=$(git rev-parse --show-toplevel)
printf 'GIT_DIR=%s\nGIT_COMMON=%s\nWORKTREE_PATH=%s\n' "$GIT_DIR" "$GIT_COMMON" "$WORKTREE_PATH"
```

If your shell keeps no variables between calls, write the printed paths into
the later commands: an empty `$WORKTREE_PATH` makes every check print nothing.

In an ovnfs checkout (`git config --get ovnfs.checkout` prints its name), run
both checks below too: there `GIT_DIR == GIT_COMMON`. Its removal has more
checks, at the end of Step 5.

If `GIT_DIR != GIT_COMMON`, list files that exist only in this worktree:

```bash
git status --porcelain -uall
```

If it prints anything, the worktree or checkout cannot be cleaned up until
your human partner decides what happens to those files (see Step 6). Tests
and the chosen integration can still go ahead.

Superpowers' own plan workspaces and persisted brainstorm sessions ignore
themselves, so `git status` omits them and Step 6's `git worktree remove`
deletes them without refusing; `ovnfs rm` deletes every file without
refusing. From the top of the worktree or checkout, check for surviving
directories there too:

```bash
find .superpowers -mindepth 2 -maxdepth 2 -type d \( -path '*.superpowers/sdd/*' -o -path '*.superpowers/brainstorm/*' \) 2>/dev/null || true
```

Keep the single starting directory: omp's built-in `find`, given one that
does not exist and one that does, prints nothing and no error.

Each printed directory (an unfinished or sibling plan workspace, or a
persisted `--project-dir` brainstorm session) counts alongside the
`git status` listing above and stops cleanup until your human partner
decides (see Step 6).

On omp, run these two checks in a `bash` call of their own, here and before
any removal, never chained to a merge or a test run: omp shortens long
output, and a file cut from the list is one your human partner never gets
asked about.

This determines which menu to show and how cleanup works:

| State | Menu | Cleanup |
|-------|------|---------|
| `GIT_DIR == GIT_COMMON` (normal repo) | Standard 3 options | No worktree to clean up |
| `GIT_DIR != GIT_COMMON`, named branch | Standard 3 options | Provenance-based (see Step 6) |
| `GIT_DIR != GIT_COMMON`, detached HEAD | Reduced 2 options (no merge) | Externally managed — leave in place |

**On omp, check for an ovnfs checkout too:** `git config --get ovnfs.checkout`
prints the checkout's name inside one and nothing elsewhere. An ovnfs
checkout is a copy-on-write copy of your human partner's folder with its
own private git directory. The table calls it a normal repo
(`GIT_DIR == GIT_COMMON`), but nothing committed in it is in their
repository until it is applied, and the `MAIN_ROOT` lines below fail there
(`fatal: not a git repository`). Present the standard 3 options and carry
out the choice as *In an ovnfs checkout* (end of Step 5) says.

## Step 3: Determine Base Branch

The base branch is whatever this work forked from — usually named in the
plan, the conversation, or the branch's upstream. If it is not already
known, ask: "This branch split from <your best guess> - is that correct?"
Confirm before merging: merging into the wrong base is expensive to undo.

## Step 4: Present Options

**Normal repo and named-branch worktree — present exactly these 3 options:**

```
Implementation complete. What would you like to do?

1. Merge back to <base-branch> locally
2. Push and create a Pull Request
3. Keep the branch as-is (I'll handle it later)

Which option?
```

**Detached HEAD — present exactly these 2 options:**

```
Implementation complete. You're on a detached HEAD (externally managed workspace).

1. Push as new branch and create a Pull Request
2. Keep as-is (I'll handle it later)

Which option?
```

Present the menu exactly as written — concise, with every option coming
from the list above. Discarding the work happens only in response to your
human partner explicitly asking for it (see "If your human partner asks to
discard the work" below). Wait for their answer; the integration decision
is theirs.

## Step 5: Execute Choice

### Option 1: Merge Locally

```bash
# Get main repo root for CWD safety
MAIN_ROOT=$(git -C "$(git rev-parse --git-common-dir)/.." rev-parse --show-toplevel)

# Merge first — verify success before removing anything. One chain: if the
# checkout fails, a merge would land on whatever branch is checked out.
# Then verify the tests on the merged result.
cd "$MAIN_ROOT" && git checkout <base-branch> &&
  { git pull; git merge <feature-branch>; } && <test command>
```

If `<base-branch>` can't be checked out (another worktree has it, or local
changes are in the way), stop and say so: nothing was merged.

If tests fail on the merged result: stop, leave the worktree and branch in
place, and investigate — nothing has been pushed, so the merge is local
and recoverable.

Once the merged result is green: clean up the worktree (Step 6), then
delete the branch:

```bash
git branch -d <feature-branch>
```

### Option 2: Push and Create PR

```bash
git push -u origin <feature-branch>
# From a detached HEAD, name the new branch on the remote:
# git push origin HEAD:refs/heads/<new-branch>
```

Then create the pull/merge request against <base-branch> with the forge's
tooling — its CLI if one is available, or the creation URL most forges
print when you push — following the repo's PR template and conventions if
present, and report the URL to your human partner.

If a plan executor's final message listed deferred minors or parked
findings, copy those lines into the PR description under
"Deferred items": that is where your human partner reviews, and it
outlives the session.

Keep the worktree — your human partner iterates on PR feedback there.

### Option 3: Keep As-Is

Report: "Keeping branch <name>. Worktree preserved at <path>."

### If your human partner asks to discard the work

This path exists only as a response to an explicit request to throw the
work away. Confirm first:

```
This will permanently delete:
- Branch <name>
- All commits: <commit-list>
- Worktree at <path>

Type 'discard' to confirm.
```

Wait for that exact confirmation. When it arrives:

```bash
MAIN_ROOT=$(git -C "$(git rev-parse --git-common-dir)/.." rev-parse --show-toplevel)
cd "$MAIN_ROOT"
```

Then clean up the worktree (Step 6) and force-delete the branch. If Step 6
has to ask about files, leave out its answer (a) and its "Merged and tested":
the branch (a) commits to is about to be deleted. In a
normal repo (`GIT_DIR == GIT_COMMON`, for example a branch made in this
checkout) the branch is still checked out here, and git refuses to delete
it, so switch away first:

```bash
git switch <base-branch>   # normal repo only
git branch -D <feature-branch>
```

### In an ovnfs checkout

`<checkout>` is the name Step 2 printed. Your human partner's repository is
the folder `ovnfs ls` lists as that checkout's SOURCE. Run these from the
checkout, still on `<feature-branch>`: ovnfs applies the checkout's HEAD.

**Option 1:**

```bash
ovnfs apply <checkout> --branch <feature-branch>
```

That makes the checkout's commits `<feature-branch>` in the folder's
repository and changes no file there. Then merge in the folder, with the
`bash` tool's `cwd` set to it: if `git branch --show-current` prints
`<base-branch>` and `git status --porcelain` prints nothing, run `git pull`,
`git merge <feature-branch>` and the tests there, and once they pass,
`git branch -d <feature-branch>`. Otherwise stop and tell your human partner
that `<feature-branch>` is now in their repository and why you did not merge
it. If the merged tests fail, stop as Option 1 above does: keep the branch
and the checkout, and skip *The checkout itself* below.
Never apply to the branch the folder has checked out, be it `<base-branch>`
or `<feature-branch>`: ovnfs moves that branch and its index but leaves the
folder's files as they were, so they show as uncommitted changes that undo
the work. Give it another branch name there. Plain `ovnfs apply <checkout>`, without `--branch`, brings the
changes back as uncommitted edits, without the commits.

**Option 2:** as above; the push goes from the checkout.

**Option 3:** report "Keeping branch <name> in ovnfs checkout <checkout>
(<path>). `ovnfs apply <checkout> --branch <name>` puts it in your
repository."

**Discard:** in the checkout, `git switch <base-branch>` and
`git branch -D <feature-branch>`. The branch never reached the folder.

**The checkout itself:** after Option 1 or a discard, from the folder, check
what only the checkout holds. `ovnfs rm` never refuses: it deletes
uncommitted files, git-ignored files, and every branch, commit and stash
the folder never got. Run all three checks before you ask or remove:

- Files: both Step 2 checks, against the checkout's path
  (`git -C "$WORKTREE_PATH" status --porcelain -uall`, and the
  `find "$WORKTREE_PATH/.superpowers" …` line of Step 6), print nothing.
- Commits, after Option 1: the checkout's HEAD
  (`git -C "$WORKTREE_PATH" rev-parse HEAD`) is in the folder's base branch
  (`git merge-base --is-ancestor <that sha> <base-branch>`).
- Other branches, tags and stashes: this prints one line, `<checkout>`, and
  nothing else. `<folder>` is the folder's path.

```bash
git -C "$WORKTREE_PATH" config --get ovnfs.checkout
git -C "<folder>" config --get ovnfs.checkout
{ git -C "$WORKTREE_PATH" for-each-ref --format='%(objectname) %(refname:short)' refs/heads
  git -C "$WORKTREE_PATH" stash list --format='%H %gd: %gs'; } |
  while read -r sha name; do git -C "<folder>" cat-file -e "$sha" 2>/dev/null || echo "$name"; done
git -C "$WORKTREE_PATH" for-each-ref --format='%(objectname) %(refname:short)' refs/tags |
  while read -r sha tag; do [ "$(git -C "<folder>" rev-parse -q --verify "refs/tags/$tag")" = "$sha" ] || echo "$tag"; done
```

No line, or `<checkout>` twice: a path is empty or wrong, so none of the
three checks counts. Fix it and rerun them. Any other line names a branch,
tag or stash only the checkout has.

If a check lists files, stop. Leave the checkout as it is and ask Step 6's
question, where `<path>` is the checkout, "worktree" means the checkout and
`<main repo root>` is the folder. Copying the files out unasked is choosing
(b) for them; no answer means the checkout stays. On (a), commit in the
checkout, then repeat Option 1 from `ovnfs apply`, so the folder has the
commit. On (b), never overwrite a file the folder already has: ask.

If the commits check fails, or the last check names a branch, tag or stash,
stop too: that work exists only in the checkout. List it, ask what to do
with it (together with any files), and don't suggest `ovnfs rm`. No answer
means the checkout stays. Then do what they chose, and rerun the checks:

- Bring a branch over, in the folder:
  `git fetch "$WORKTREE_PATH" refs/heads/<name>:refs/heads/<name>` (a tag:
  `refs/tags/` on both sides). If git refuses, the folder has its own
  `<name>`: use a new name on the right-hand side and say which.
- Bring a stash over, oldest first, with `<sha>` from
  `git -C "$WORKTREE_PATH" stash list --format='%H %gs'`, in the folder:
  `git fetch "$WORKTREE_PATH" <sha>`, then `git stash store -m "<message>" <sha>`.
- Delete, only what they named: `git branch -D`, `git tag -d` or
  `git stash drop` in the checkout.

Before removing, see each thing you brought over in the folder's
`git branch`, `git tag` or `git stash list`: a commit fetched without a name
passes the check, and git deletes it later.

Once every check passes, remove the checkout with `ovnfs rm <checkout>`, run
from the folder, only if this session opened it with `ovnfs new` and the
session's working directory is not inside it. Otherwise leave it and tell
your human partner that `ovnfs rm <checkout>`, run from their folder, removes
it.

## Step 6: Cleanup Workspace

**Runs for Option 1 and confirmed discards.** Options 2 and 3 always
preserve the worktree. Both callers have already changed directory to the
main repo root — worktree removal must run from outside the worktree —
and use the `GIT_DIR`/`GIT_COMMON`/`WORKTREE_PATH` values captured in
Step 2, from before that directory change.

**If `GIT_DIR == GIT_COMMON`:** Normal repo, no worktree to clean up. Done.
(An ovnfs checkout: *The checkout itself*, end of Step 5.)

**If `WORKTREE_PATH` is under `.worktrees/` or `worktrees/`, or under the worktree directory your instructions declare (on omp, `~/.omp/wt/` or the configured `worktree.base`):** Superpowers
created this worktree — we own cleanup:

Run the block below only when both Step 2 checks, re-run against
`"$WORKTREE_PATH"` (`git -C "$WORKTREE_PATH" status --porcelain -uall` and
`find "$WORKTREE_PATH/.superpowers" -mindepth 2 -maxdepth 2 -type d \( -path '*.superpowers/sdd/*' -o -path '*.superpowers/brainstorm/*' \) 2>/dev/null || true`),
print nothing (`git worktree remove` deletes `.superpowers/` without
refusing):

```bash
git worktree remove "$WORKTREE_PATH"
git worktree prune  # Self-healing: clean up any stale registrations
```

On omp, when the session itself works in that worktree (it was moved there
with `/move` or `/wt`), removal deletes the session's own directory. Ask your
human partner to run `/move <main repo root>` first, then remove it.

**If removal is refused** (`contains modified or untracked files`), or
Step 2 listed files: the worktree holds files that exist nowhere else —
uncommitted plans, notes, or scratch work. Stop cleanup here. Leave the
worktree, its files, and its branch exactly as they are, and ask:

```
Merged and tested. I stopped before removing the worktree, because these
files in <path> were never committed and exist nowhere else (not in git
history):

<file list>

a. Commit them to <branch>, then I remove the worktree
b. Move them into <main repo root>, then I remove the worktree
c. Delete them permanently
d. Leave the worktree as it is

Which?
```

Act only on the choice they pick. No answer means (d), leave the
worktree. Never pick (c), delete, for them, and never describe deleted
files as recoverable. After (a), merge the branch again and rerun the tests
before you remove anything: the first merge doesn't have that commit. For
(b), never overwrite a file that is already there: ask.

Directories under `.superpowers/` are local scratch and mockups, not
branch commits — move them into `<main repo root>`, delete them, or leave
the worktree as it is; never commit or force-add (`git add -f`) them.
Once both Step 2 checks print nothing, remove the worktree.

**Otherwise:** The host environment owns this workspace — leave it in
place. If your platform provides a workspace-exit tool, use it.

## Quick Reference

| Option | Merge | Push | Keep Worktree | Cleanup Branch |
|--------|-------|------|---------------|----------------|
| 1. Merge locally | yes | - | - | yes |
| 2. Create PR | - | yes | yes | - |
| 3. Keep as-is | - | - | yes | - |
| Discard (explicit request only) | - | - | - | yes (force) |

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Tests passed earlier this session" | Run the suite on the tree you are about to integrate. A green run only proves the tree it ran on. |
| "They obviously want it merged" | Integration is your human partner's decision. Present the menu and wait. |
| "They seem done with this feature — I'll offer to discard it" | The menu is complete as written. Discard happens only when your human partner asks for it in so many words. |
| "'Yeah, get rid of it' counts as confirmation" | Only the typed word `discard` authorizes deletion. |
| "The PR is up, so the worktree is clutter now" | PR feedback gets fixed in that worktree. It stays until the work lands. |
| "This other worktree looks stale — I'll clean it too" | Clean up only the worktree this work was done in, and only where Step 6 says it is ours. Everything else belongs to the host. |
| "Removal refused — `--force` is just finishing the cleanup" | The refusal means files exist only in that worktree. `--force` destroys them permanently. Show your human partner and ask. |
| "I'll delete the untracked files first, so removal works without `--force`" | Same loss as `--force`. `rm`, `git clean`, and `git stash` are all deletion here. Show the list and ask. |
| "They said clean up, so that covers these files" | They asked to clean up a worktree. They have not seen these files. Ask about the files. |
| "I asked, the question was skipped, so I'll use my judgment" | A skipped question is not a yes. Keep the files, leave the worktree, ask in your final message. |
| "They're only scratch notes" | You can't know what they're worth. Only your human partner can. |
| "They can be restored from git history" | Never-committed files are not in git history. Once deleted, they are gone. |
| "The merged-result failure is probably flaky" | A failing merged result stops everything. Branch and worktree stay put while you investigate. |
| "The base branch is obviously main" | Confirm the fork point or ask. Merging into the wrong base is expensive to undo. |
| "The push was rejected — force-push will fix it" | A rejected push means the remote moved. Investigate; force-push only on your human partner's explicit request. |
