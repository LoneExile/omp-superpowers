# Building a Small Change

Part of superpowers:brainstorming. Read it once your human partner has
approved a small change to software, before you touch a file.

1. Run `git status --short` first and note anything that isn't yours. If
   anything is staged (`git diff --cached --quiet` exits non-zero), ask
   before you start: a commit takes the whole index. On the default
   branch or a detached HEAD, start a branch for the change
   (`git switch -c <topic>`), unless they told you to work where you are.
   Run the full suite once before you change anything: a failure there
   isn't yours. Report it with the rest; don't fix it unasked.
2. Test first (superpowers:test-driven-development): a failing test,
   then the code that makes it pass. A change no test can cover
   (configuration, docs) gets the cheapest check that can fail instead:
   a build, a lint, a parse. Their approval of the description covers
   that exception.
3. Run the tests that cover the change, then the full suite once.
4. Commit once, staging your own files by path, never with `-a` or `-A`.
   A file step 1 showed as changed also holds someone else's edits:
   stage only your hunks (`git apply --cached` with a patch of just them;
   `git add -p` needs a terminal), or ask.
5. Before you call it done, follow
   superpowers:verification-before-completion: name the commit and its
   branch, the command you ran, what it printed, and any changes in the
   tree that aren't yours.

Your human partner reviews that commit; it is the only review a small
change gets.

**If it grows while you build,** stop before committing, say so, and step up a
size: say what the uncommitted work holds, and ask whether the design should
keep it or start clean. A plan never starts on top of it uncommitted.
