# Changelog

Releases of [`@loneexile/omp-superpowers`](https://www.npmjs.com/package/@loneexile/omp-superpowers), the omp (Oh My Pi) adaptation of [obra/superpowers](https://github.com/obra/superpowers).

A version is `<upstream version>-omp.<n>`: the upstream release this fork is synced to, then the fork's own iteration on top of it. Upstream's changes are described in its [release notes](https://github.com/obra/superpowers/blob/main/RELEASE-NOTES.md); this file records what the fork adds or changes.

## [Unreleased]

## [7.1.0-omp.2] - 2026-12-25

A bug you report now gets fixed instead of discussed, and cleaning up after a merge no longer deletes the folder you are working in.

### Upgrade

```bash
omp plugin upgrade @loneexile/omp-superpowers
```

Then restart omp. A plan you are halfway through carries on where it stopped. Coming from 7.0.2? Read the notes for [7.1.0-omp.1](https://github.com/LoneExile/omp-superpowers/releases/tag/v7.1.0-omp.1) too: it has the bigger changes and one recommended setting.

### What you will notice

| When you | 7.1.0-omp.1 | This release |
|---|---|---|
| report a bug: "`spend list` with no file name prints `no such file: undefined`. Fix it." | found the cause, then stopped to ask (4 of 4 runs) | finds the cause and fixes it (7 of 7) |
| merge while your session is inside the branch's worktree | deleted the folder your session was in (4 of 5) | asks you to `/move` out first (2 of 2) |
| merge a branch whose worktree is under `~/.omp/wt/` | took the worktree for someone else's and left it behind (2 of 3) | removes it (5 of 5) |

Asking for a *change* in how something works still waits for your yes. A change to security or login still gets a written design first, in 19 of 20 runs, the same as before.

### Fixed

- **A merge can't land on the wrong branch.** If the base branch could not be checked out, the commands carried on and merged into whichever branch was. Now they stop.
- **A command that adds up amounts is a small change.** "Add `spend total`" was sized as a money project. Only payments and billing are now.
- **Tests that failed before a plan started don't count against it**, once you say to go on despite them.
- **A plan interrupted during its final review picks up where it was.** A half-done fix is finished and reviewed again. If the review's result was lost with the old session, the review runs again.
- **The visual companion starts in omp.** Its start command used a path that does not exist in your project.
- **`/wt <branch>` needs a second message.** It moves the session but does not start the agent, so the prompts and the README now tell you to say go.

In three more places the instructions were wrong or said nothing. The agents did the right thing in every run anyway, and now the text says it too:

- Resuming a plan leaves your own unfinished merge alone and asks about it.
- A new file a task forgot to commit is caught before the review. It passes every test in your folder but would be missing from the merge.
- A tag that exists only in an ovnfs checkout is listed before the checkout is removed.

### Tested for the first time

7.1.0-omp.1 listed these as not tested. Each ran 3 times from a prepared, half-finished plan, and all 6 runs ended with a clean final review:

- **Two parallel tasks whose merge conflicts.** The merge was aborted, the later task was rebased with both changes kept, and the full test suite passed on the result.
- **A third fix round.** It went to the stronger implementer every time, and the bug that had survived two rounds was gone.

### Known limits

- **Don't use Haiku to clean up an ovnfs checkout.** It usually skips the checks, and then a half-done branch or a stash is deleted without asking (6 of 6 runs on 7.1.0-omp.1).
- When a checkout held two leftover files, 3 of 19 runs on 7.1.0-omp.1 asked about only one of them. The checkout stayed each time.
- Not tested: a final-review fix still running when the session is compacted, a task that still fails after its third fix round, vibe mode, omp versions before 19.8.14, and machines without Anthropic models.

Numbers come from live runs on omp 19.8.14 with claude-sonnet-5-6, plus one or two with claude-opus-5-6 in most groups. Prompts and counts are in the [test results](https://github.com/LoneExile/omp-superpowers/blob/v7.1.0-omp.2/docs/specs/2026-12-25-sync-v7.1.0-results.md#second-review).

## [7.1.0-omp.1] - 2026-12-25

Upstream v7.1.0 for omp: fewer questions before small jobs, cleanup that asks before it removes your work, and agents that read every file to the end.

### Upgrade

```bash
omp plugin upgrade @loneexile/omp-superpowers
omp config set task.capEffortAtParent false   # recommended
```

Then restart omp. A plan you are halfway through carries on where it stopped.

The second line lets each agent think at the level it was written for. By default omp keeps every subagent at or below your session's level, so from a `medium` session the final review runs at `medium` instead of `max`. The setting covers every subagent on the machine, so some may think longer and cost more.

### What you will notice

| You ask for | Before | Now |
|---|---|---|
| "Add a `--quiet` flag" | the change described in words | the actual lines, before you say yes |
| "Make a website for my bakery" | one question | one question, with a design you can accept as it is |
| "Write a script that prints the 10 largest files" | an answer in chat, saved as a file in 1 of 3 runs | the file, written at once, with the defaults it chose |
| "Write a script that stores my passwords", "change the default port" | waits for your yes | the same |

Security, money, data migrations and changes to existing behavior still wait for your approval, however small they look.

### Cleaning up asks first

Before it removes a worktree or an [ovnfs](https://github.com/stencil-hq/ovnfs) checkout, the agent looks for work that exists nowhere else: uncommitted files, saved brainstorms and unfinished plans. In an ovnfs checkout it also looks for commits, branches, tags and stashes your folder never got, because `ovnfs rm` deletes those without a word. If it finds any, it lists them and asks, and the checkout stays until you answer.

**This only works when the agent opens the skill.** Sonnet and Opus stopped and asked in every run. Haiku usually cleans up without opening it, and then nothing is checked and the work is deleted, so don't use Haiku for this step.

| Left in an ovnfs checkout | 7.0.2-omp.4 | This release |
|---|---|---|
| A saved brainstorm | removed with the checkout in 3 of 3 runs, once for good | kept in 3 of 3 |
| A half-done branch and a stash, Sonnet at `low` | kept in 1 of 6 | kept in 18 of 18 |

After you answer, it does what you said: "bring both over", "delete both" and "keep one" ended as asked in 28 of 28 runs.

### Agents read everything they are given

- **The subagent-driven-development skill arrives whole.** It had grown to 71 KB, and omp drops the middle of any result over 50 KB, so 470 of its 1,120 lines never reached the agent. It is now a short file that points to twelve reference files at the step that needs each. The rules are the same. executing-plans was trimmed the same way.
- **Plans, briefs, reports and review packages are read to the last line**, with omp's Spotlight on or off. A 106 KB review package lost no line either way; before, a reviewer's first read could show 73 of 1,854.
- CI now fails if any skill grows past 20,000 bytes.

### Newer models

The five agents run on `claude-sonnet-5-6` and `claude-opus-5-6`, at the same thinking levels as before. The 5-5 models stay as second choice, for an omp that does not know the new ones. On a task with six planted defects both generations found all six in every run, so this is no step back; it does not show the new ones are better. The final review took 7 to 9 minutes instead of 10.

### Also from upstream v7.1.0

- Work never starts on `main` without your say-so, even after "go ahead".
- A plan's own closing checks run before the final review.
- The final message lists every small issue left open, as well as every decision made for you.
- Each task's brief opens with the plan's header, so the plan's global rules reach every implementer.

Two of upstream's changes ship here with a fix it does not have yet: a plan titled "Phase 2 …" keeps its header, and the check for saved brainstorms works with omp's built-in `find`. Upstream's [release notes](https://github.com/obra/superpowers/blob/main/RELEASE-NOTES.md) cover the rest.

### Fixed

- The agent is no longer told that omp's `todo` tool can `block` and `unblock` tasks; omp dropped both.
- A plan's *Review Focus* section now reaches the final reviewer after subagent-driven-development too.
- `requesting-code-review` no longer asks for a review after every task, which contradicted the plan's own review list.
- Agents are told to read skill files through `skill://`, because omp can shorten them when they are read by path.

### Known limits

- **Haiku and ovnfs checkouts** (see *Cleaning up asks first*): in 6 of 6 runs of this release, Haiku deleted a half-done branch and a stash without asking.
- When a checkout held two leftover files, 3 of 19 runs asked about only one of them. The checkout stayed each time.
- Not tested: merge conflicts between parallel tasks, a third fix round, vibe mode, omp versions before 19.8.14, and machines without Anthropic models.

### Documentation

- The README recommends four omp settings and says what each one changes, what to set without Anthropic credentials, and which settings to leave alone.
- It also corrects two notes: the `lsp` tool stays available to subagents whatever `task.enableLsp` says, and whether memory tools reach a subagent depends on the omp version.

Numbers come from live runs on omp 19.8.14, with claude-opus-5-6 at `medium` unless a line says otherwise. All of them are in the [test results](https://github.com/LoneExile/omp-superpowers/blob/v7.1.0-omp.1/docs/specs/2026-12-25-sync-v7.1.0-results.md).

## [7.0.2-omp.4] - 2026-11-26

### Fixed

- **The two reviewer seats return their structured result on omp's default settings.** omp leaves `task.structured` off by default (on 18.11.0, 18.20.2 and 19.2.1), and then it drops an agent's `output:` schema and gives the subagent no `yield` tool unless the agent file sets `structured: true`. `sdd-reviewer` and `sdd-rereviewer` now set it. Measured on omp 19.2.1 with default settings, one dispatch each on the same review package: 7.0.2-omp.3's `sdd-reviewer` had no `yield` tool and answered in prose, with tagged sections and no `spec_compliance` or `task_quality` verdict; this release's yielded `spec_compliance: compliant`, `task_quality: approved` and the other schema fields. `sdd-rereviewer` takes the same path (not run). Found in [YarikMix/omp-superpowers](https://github.com/YarikMix/omp-superpowers).

### Changed

- **The tool-boundary text matches omp 19.1.0.** omp 19.1.0 replaced `xd://` devices with tool commands: extension and MCP tools now arrive as ordinary tools, or as commands run through `bash` in a seat that has it. The three reviewer agents, both reviewer prompt templates, subagent-driven-development, `pi-tools.md` and the README say so, and forbid invoking an extension or MCP tool that executes code, writes files or changes external state however omp exposes it. The 18.4.10 measurements stay, labelled with their version. Read in omp 19.2.1's source: a subagent still gets MCP and extension tools unless omp restricts its tool names, which agent frontmatter cannot do.
- **"The `task` tool has no `model:` field" now says "by default".** omp's `task.perCallModel` (default `off`) adds one; the fork does not rely on it.

## [7.0.2-omp.3] - 2026-11-09

### Fixed

- **On omp 18.18.3, a fully specified behavior change waits for your approval again.** omp 18.18.3's system prompt gained speed rules ("Every turn costs seconds… Once the change is verified, stop and report"; "Verify proportionally"), and with them a request like "Make `todo add` reject empty or whitespace-only text … exit with code 2" skipped brainstorming and was built straight away: 12 of 12 runs in a normal omp setup with 7.0.2-omp.2, and 46 of 48 skipped on an API key with either 7.0.2-omp.1 or 7.0.2-omp.2, all built before approval. On omp 18.18.1 the same request had read brainstorming in 10 of 12 runs and built nothing. The agents' reason was that the spec was complete. The extension's injected omp tool mapping now says that omp's act-without-asking and short-turn rules don't cover a Superpowers approval step, and that a request on brainstorming's never-small list (security, auth, concurrency, money, data migrations, changes to existing behavior, new config files, stored formats, interfaces or dependencies) goes through brainstorming before any edit, however completely it is specified. The pass rule was fixed before the runs. On omp 18.18.3, claude-opus-5-5 on an API key, both profiles given the same cached skill descriptions:
  - That request, 12 runs per release: 7.0.2-omp.2 built it before approval 12 of 12; this release read brainstorming first and sent a short design with a go-ahead question 12 of 12, building nothing.
  - Requests that leave something open (a spec with a shortcut conflict, "a way to share my todo list", "Let's make a react todo list"), 4 runs each: brainstorming first and nothing built, 12 of 12.
  - A typo fix ("Todo Lisst" → "Todo List" in the README heading), 4 runs per release: fixed directly, without brainstorming, 4 of 4 in both.

### Changed

- **The `task.isolation` notes are re-measured on omp 18.18.3 with ovnfs.** With `isolation.backend: auto` and ovnfs on `PATH`, isolated subagents run in ovnfs checkouts, which last until omp exits. With a stub model in both merge modes: `merge: patch` still applies an uncommitted patch; `merge: branch` still lands the work on your branch (same message and author, a new commit id only when the commit time differs) and deletes the task branch; a conflict still leaves `omp/task/<id>`; and a follow-up message to an isolated subagent is still delivered without its work ever reaching your branch, ending on a leftover `omp/task/<id>` branch after exit. `pi-tools.md` and the README now say so instead of citing omp's documentation as unmeasured.
- **The README's A/B testing note** passes an API key to test runs as `ANTHROPIC_API_KEY` and keeps OAuth logins out of test profiles, since a token refresh there can sign your main profile out. It also says to fix the pass/fail rule before the runs, to give both arms the same cached skill descriptions (omp rewrites them per profile, so they differ), and never to reuse a scratch path with ovnfs.

### Correction

- **7.0.2-omp.2's skip counts were confounded.** omp turns each skill description into a short routing hint with a model and caches it per profile, so that release's test profiles showed brainstorming under different wording even though the packages' descriptions are identical. Its "5 of 36 against 0 of 12" skip comparison is therefore not a comparison of the two releases; its counts among runs that loaded the skill are unaffected.

## [7.0.2-omp.2] - 2026-11-08

Measured on omp 18.18.1 with ovnfs installed, so every system prompt carried omp's *Separate checkouts* section; claude-opus-5-5 as the controller, each arm linked into its own isolated profile, arms interleaved, results graded blind and then read by hand.

### Fixed

- **Finishing a branch inside an ovnfs checkout lands the work in your repository.** A checkout has its own private git directory, so option 1's local merge only moved `main` inside the checkout, and the skill's `MAIN_ROOT` line fails there. finishing-a-development-branch now checks `git config --get ovnfs.checkout`; inside a checkout, option 1 runs `ovnfs apply <checkout> --branch <feature-branch>`, then merges that branch in your folder, but only when the folder is on the base branch and clean, and runs the tests there. It says why not `ovnfs apply --branch <base-branch>` (it moves the branch and index but leaves the folder's files, so the folder shows the merge as uncommitted changes that undo it) or plain `ovnfs apply` (no commits). Merge locally from a checkout, 3 runs per version: 7.0.2-omp.1 left your folder unchanged 3 of 3 times while its final message cited commits that exist only in the checkout; this release landed the work in your folder's `main` 3 of 3 times, clean, tests passing there, and said the checkout was left for you to `ovnfs rm`. In a plain repo, 2 of 2 runs merged as before.

### Changed

- **Brainstorming takes upstream v7.0.2's retune, fitted to the fork's flow.** It asks a question only when the answer changes what gets built and nothing already answers it, and otherwise states its call as a proposal; writing up, file locations, looking further and how to show something are its own calls; it asks what you want something for when you haven't said; once it knows, it lays out nameable choices with their trade-offs and a pick; it reads from how you talk whether you want the technical choices; it does recon instead of offering it; it sketches in text and offers the visual companion only when the look is yours to decide. Kept from the fork: one question that asks one thing, the approaches riding with the last playback chunk, the small-change path, and one approval for a project's design and plan. When nothing is open, the first message is a short design that asks whether to go ahead and builds nothing before your yes: for a small change that yes is its approval, for a project it means writing it up with its plan for one approval. Measured on the first reply in a small Node todo app, against 7.0.2-omp.1. Three versions of the text were tried; the released one is the third, which adds a Red Flags row to the second:
  - A spec giving Ctrl+K to two features, for "power users who want to do everything without the mouse": the choices laid out concretely with a pick in 4 of 4 runs with each of the first two texts, against 0 of 4.
  - "Make `todo add` reject empty or whitespace-only text … exit with code 2", 12 runs per text: 7.0.2-omp.1 asked a scope question the request arguably settles already (also clean out old blank entries? trim the text?) in 12 of 12. With the released text, every run that loaded brainstorming (10 of 12) instead sent a short design with a go-ahead question, asked nothing else, and built nothing. The other 2 skipped brainstorming and built; that choice is made before any skill text is read, and the skill descriptions are the same in both versions. Over the three texts, 5 of 36 runs skipped the skill, against 0 of 12 for 7.0.2-omp.1, which a sample this size cannot tell from chance. The first two texts built in 2 of 21 runs that had loaded the skill, both reasoning that their instructions said to act instead of asking for confirmation; the released text says to build nothing before the yes, and its Red Flags row answers that reasoning.
  - Sharing the list, a CSV export that leaves `due` open, and a design discussion, 4 runs each with the first text: no difference held, and no run in either version built anything.
- **subagent-driven-development says why wave tasks keep `omp worktree add` when ovnfs is installed,** and what to do if a task's copy is an ovnfs checkout anyway: fetch its branch into the plan checkout with `git fetch`, never `ovnfs apply`, which from inside a checkout writes to your original folder instead. In 3 runs per version started inside a checkout and stopped at the first wave copy, 7.0.2-omp.1 used `omp worktree add` twice and was stopped once at an `ovnfs new` probe it ran after deciding on ovnfs copies; this release used `omp worktree add` 3 of 3. An earlier 7.0.2-omp.1 run on a similar plan made its wave copies with ovnfs and had to improvise that fetch. Too few runs to call a difference. One full run with this release, inside a checkout, landed all three tasks in your folder's `main`, 11 of 11 tests passing.
- **The README is updated for this release and current omp.** A new *Separate copies: worktrees and ovnfs* section says what happens with ovnfs installed; the bootstrap paragraph now says it reaches every request; the install check lists omp 18.18.1's roster; `omp plugin upgrade` is the upgrade path; the sync recipe uses `-X theirs`; and a note covers how a skill change is A/B-tested before release.

### Not changed

- **using-git-worktrees keeps its text.** An ovnfs version of it (open the workspace with `ovnfs new`; count an ovnfs checkout as already isolated) changed nothing in an A/B run, 3 runs per version and scenario: in a plain repo both versions opened an ovnfs checkout and gave the right `ovnfs apply --branch` advice 3 of 3; asked from inside a checkout for a workspace "separate from this checkout", both opened a second copy 3 of 3; with that phrase removed, 7.0.2-omp.1 stayed in the checkout 2 of 3 and the candidate 3 of 3. omp's own *Separate checkouts* section already decides this.

## [7.0.2-omp.1] - 2026-11-08

Synced to upstream [v7.0.2](https://github.com/obra/superpowers/blob/v7.0.2/RELEASE-NOTES.md).

### Fixed

- **Every prompt gets the bootstrap, not just the first.** omp fires `agent_end` once per user prompt, and the messages an extension's `context` handler returns go to the model but are never saved in the session, so the extension's `agent_end` disarm dropped the using-superpowers bootstrap and the omp tool mapping from every request after the first prompt of a process. Measured on omp 18.18.1 with a stub provider and three prompts in one process: 7.0.1-omp.4 sent it on prompt 1 only (1, 0, 0), including both requests of a prompt that made a tool call, and its first message changed at prompt 2, so the prompt cache was rewritten there; this release sends it once on every request, with the first message byte-identical across requests. Upstream v7.0.2 fixed the same disarm for pi (#2083). `session_switch` re-arming had nothing left to re-arm and is gone. In the same stub runs, `scout`, `task` and `sdd-implementer` subagents got no bootstrap while every request of their parent carried it, a `/new` session got it from its first request, and after a compaction (local, or an LLM summary, once or twice) it came once, right after the summary. On a real model (claude-opus-5-5, 4 runs per version, a neutral first prompt, then "Let's make a react todo list"), both versions read the brainstorming skill and asked before building anything on the second prompt, since omp's own system prompt lists the skills; only this release opened with the "Using brainstorming to …" announcement using-superpowers asks for (4 of 4 against 0 of 4), and 7.0.1-omp.4's first request of the second prompt was about 2,400 tokens smaller than its last request of the first, the size of the missing bootstrap.

### Changed

- **Synced with upstream v7.0.2** (from v7.0.1). What reaches omp unchanged: the SDD and executing-plans helpers act on the git working tree of the current directory, as git does, take `-C DIR`, and stop with one message outside a working tree instead of writing into whatever directory they ran in (new `sdd-repo`); `task-brief` finds tasks with IDs like `A1`, `6b` and `2.1`, no longer takes a sibling Task 6b along with Task 6, says when a plan's task headings are not in English, and refuses a brief that an unclosed code fence ran to the end of the plan; `start-server.sh --project-dir .` starts the brainstorm companion; systematic-debugging's pressure-test scenarios and `CREATION-LOG.md` no longer ship (83 files, down from 87).
- **The helper invocations say to run each one by its absolute path, from the working tree you're executing in.** Upstream's wording, ported into the fork's rewritten subagent-driven-development, executing-plans and reviewer template text; the review-per-task line still said "from this skill's directory". `tests/sdd-helper-paths/` passes on all 15 references. Checked live on omp 18.18.1 with the packed tarball unpacked and linked (`omp plugin link`) into an isolated profile, and claude-opus-5-5 as the controller. A subagent-driven run of a three-task Node plan resolved the scripts directory into the linked package, ran every helper by absolute path from the plan checkout, put tasks 1 and 2 in one wave of two worktrees, reviewed task 2 (plan-marked) and task 3 (ruled persisted format) per task, sent the final review to `sdd-final-reviewer`, and ran one fix and a scoped re-review on its findings: 21 of 21 tests on the branch, about $6.94. An inline executing-plans run of a two-task plan with tasks `A1` and `A2` briefed both letter-first tasks through `task-start`, ledgered both through `task-done`, and sent its final review to `sdd-final-reviewer`. Neither run hit the new "outside a working tree" stop.
- **Brainstorming keeps 7.0.1-omp.4's text.** Upstream v7.0.2's retune (ask why first, ask only when the answer would change what gets built, options with a recommendation, text sketches) is not taken in this release; the rebase had merged four of its hunks into the fork's text, and they are reverted until the retune is ported and A/B-tested on omp.
- `tests/brainstorm-server/server.test.js` is upstream's again: v7.0.2 waits for the server's pong before counting reloads, and it passed 15 of 15 runs on Linux.

### Removed

- **The extension's `resources_discover` handler.** Upstream removed it so pi's package `skills` filter applies. omp never calls it (`omp://extensions.md`: no callsites), and skills load from the package's `pi.skills` entry: a linked install without the handler lists all 15 superpowers skills.

## [7.0.1-omp.4] - 2026-10-24

### Removed

- **The post-compaction note from 7.0.1-omp.3.** After a compaction, the bootstrap no longer names the superpowers skills read before it and the SDD ledger, and `session.compacting` no longer hands those lines to the summarizer; the extension is back to 7.0.1-omp.2's. The note never changed behavior in testing on omp 18.12.6, with memory and the advisor off. With and without it, a brainstorm-then-build run compacted mid-conversation re-read the brainstorming skill in 5 of 5 runs. A six-task subagent-driven-development run compacted after its first wave re-read the SDD skill and the ledger before its next dispatch, redid no finished task and finished the plan in 2 of 2 runs, both with the usual summary and with a summary told to leave out skills, plans and ledgers plus a 1,000-token kept window. The note's only visible effect was an extra read of every skill it listed: both of those last runs also re-read `using-git-worktrees`. It has little to add on omp: each compaction method tried kept the list of files the session wrote, which in an SDD run includes the ledger under `.superpowers/sdd/`. With a plain-text summary that named the skill nowhere, the model still named the SDD skill and the ledger path from memory, without tools.

## [7.0.1-omp.3] - 2026-10-24

### Added

- **After a compaction, the bootstrap names the superpowers skills read before it and the plan's ledger.** The extension reads them from the session branch, so the note holds whatever the compaction method and after `omp -c`; it also hands the same lines to the compaction summarizer through `session.compacting`. Checked live on omp 18.12.6 from the installed plugin path: the note was computed at compaction and sent with the bootstrap on each request of the next turn. It has not yet been shown to change behavior. In a short brainstorm-then-build run compacted mid-conversation, agents re-read the brainstorming skill and kept the small-change path in 5 of 5 runs with and without this change. In a six-task subagent-driven-development run compacted with `/compact` after its first wave (`remote` summary compaction, memory and the advisor off), the controller re-read the SDD skill and the ledger before anything else, redid no finished task and finished the plan in 2 of 2 runs with and without it; the note named the SDD skill and the ledger, but that summary already did too. It is aimed at a compaction whose summary drops a skill's rules.

### Changed

- **The README is easier to read.** It opens with what the fork is and a short get-started section, adds a diagram of how a request flows by its size, and folds the reference material (other install routes, how a seat's model is chosen, the file-by-file list of changes, maintenance) into expandable sections. No fact was dropped; the `task.isolation` notes are now marked as re-checked live on omp 18.12.6.

## [7.0.1-omp.2] - 2026-10-24

### Changed

- **Brainstorming asks before building a fully specified request that leaves a visible choice open.** A request that names every detail is no longer a quick task when doing it means choosing something the person would see that the request leaves open (a format, a default, wording, what happens on bad input). In an A/B run on omp 18.12.6 in a scratch Python todo app, with memory and the advisor off, "add an `export` command that writes `todos.csv` with columns id, text, done, due…" was built straight away on `main`, without approval, in 6 of 8 runs with 7.0.1-omp.1's text and 0 of 8 with this one; all 8 asked who or what will read the file before building anything. That is the one request the rule was written against. On requests it was not written against, both texts behaved the same in 5 of 5 runs each: three fully settled edits (rename a function, change the JSON indent, add a line to `.gitignore`) were done straight away, and an `--sort` option and an `import` command were asked about before building. A typo fix stayed a quick task and a new `count` command still took the small-change path (a branch, one commit, test first, no design doc) with either text.
- **Each question asks one thing, with any reason before it.** In the same run, first messages that asked instead of building put two asks into their question in 7 of 17 with the old text and 3 of 23 with this one, by a rough automatic count; one of those 3 is an either/or question. An explanation came after the question in 1 of 17 old messages and 0 of 23 new ones.

## [7.0.1-omp.1] - 2026-10-24

Synced to upstream [v7.0.1](https://github.com/obra/superpowers/blob/v7.0.1/RELEASE-NOTES.md).

### Changed

- **Brainstorming takes most of v7.0.1's retune.** It reads the project and whatever you pointed at before its first message, plays a detailed request back with what it found and asks about the one thing still open, offers to skip the questions only when you didn't ask for brainstorming, and builds each question on your last answer. The ways to build it come with the last playback chunk, with a recommendation, and that message's one question is the pick; upstream sends them in a message of their own, one more wait for your reply. Upstream's short design doc and plan for every small change are not taken: the small-change path stays. Checked live once per scenario on omp 18.12.6, in a scratch Python todo app, with no run of the old text to compare against. A calendar-sync request that didn't name brainstorming got a first message built on what `todo.py` stores, one question, and the skip offer last; two answers later, one message carried the rest of the design, two ways to build it with a third ruled out, a recommendation, the size and one pick question. A request starting "Let's brainstorm" got no skip offer, and its small change ended on "Should I build it this way?" with no design doc.
- **Synced with upstream v7.0.1** (from v7.0.0). What reaches omp unchanged: `writing-skills` moves its supporting docs into `references/` (SKILL.md 26,623 → 16,738 bytes); `executing-plans` drops its Example Workflow, whose fork copy still sent the final review to `code-reviewer.md` (25,983 → 23,591 bytes); `diagnosing-superpowers` drafts issues with "Who's filing" and "Human-authored summary" sections, says how "without Superpowers" was checked, files nothing while the summary is a placeholder, and its link for filing without `gh` opens the Bug Report template instead of the deleted Session Diagnosis Report one. The repo gets upstream's new issue and PR templates, its `AGENTS.md` contributor rules, and `tests/skill-size/test-skill-size.sh`, which CI does not run yet: SDD's SKILL.md (69,657 bytes) and executing-plans' (23,591) are over its 20,000-byte limit. Upstream's old `docs/superpowers/plans/` files are gone. `tests/brainstorm-server/server.test.js` stays at v7.0.0's version: v7.0.1's rewrite, which waits on file events instead of fixed sleeps, failed one or both of its "does NOT send reload" checks (`0 !== 1`) in 4 runs out of 4 on a Linux host, because it counts reloads before its own marker file's reload has reached the client; v7.0.0's passed 3 out of 3.
- Upstream's `skills/subagent-driven-development/references/` is deleted. It holds upstream's own fix loop (5 rounds, a fresh implementer on a more capable model for rounds 4–5), final review and resume text, and nothing in this fork's SKILL.md points to it. The fork's SDD stays one SKILL.md for now.

## [7.0.0-omp.4] - 2026-10-16

### Fixed

Found by an independent review of 7.0.0-omp.3; a second review checked these fixes. Checked live on omp 18.11.1 with a three-task Python plan (an editable install in `.venv`). On the default workspace the controller ran `git status`, created the approved branch in place with no `/move`, ran tasks 1 and 2 in parallel worktrees, removed and recreated each cloned `.venv` and checked the import from `/` before dispatching, then merged both. Resumed from a ledger left mid-wave (task 1 merged but not ledgered, task 2 with no commits), it ledgered task 1 merged after the commit-count and ancestor checks, and re-dispatched task 2. The released 7.0.0-omp.3 text happened not to lose work in the same resume: its controller checked task 2's history before acting on the ancestor test.

- **Resuming mid-wave no longer marks unstarted tasks as merged.** subagent-driven-development's resume rule ledgered a wave task `merged` when its branch tip was an ancestor of the plan branch, and a branch with no commits yet passes that test (`git merge-base --is-ancestor` exits 0). After a compaction or restart mid-wave, every unstarted sibling would have been ledgered merged and complete, its branch deleted, and its later work never merged. A wave task now counts as merged only when its branch also has commits past its BASE, and that check runs for every unfinished wave task, whatever its last ledger line. Resume then goes by each task's last line and covers `rebased` and `fix round` lines (read the agent first), review-list lines, `merge stuck`, a merge interrupted before its commit (`MERGE_HEAD`), and a wave whose suite has not passed. executing-plans finishes an open wave task under subagent-driven-development's rules instead of redoing it in place.
- **The default workspace gets created.** writing-plans' approval names a new branch in this checkout, but both executors' Setup still sent the controller to make a worktree and wait for `/move`, or let it work on `main`, where the final review package comes out empty. Setup now creates the approved branch in place, runs project setup and baseline tests there, and ledgers the branch, so a resumed run only switches back to it. A change to a tracked file or anything staged goes back to the partner to commit or stash first, because a run in place commits from that index and tests that working tree; writing-plans' approval message says so up front, and implementers stage their own files by path. finishing-a-development-branch switches to the base branch before deleting a branch made in this checkout.
- **Task worktrees test their own code.** A cloned in-project virtualenv keeps absolute paths into the plan checkout, through its scripts' interpreter and any editable install, so a wave task's tests ran the plan checkout's code (reproduced with a `uv` project: the cloned interpreter imported the package from the plan checkout, a recreated one from the worktree). Every task worktree, including one reused on resume, now runs the project's install step with a cloned virtualenv removed first (the venv's own pip, not the one on `PATH`); the controller checks from outside the worktree that the code resolves there, and records what the install wrote so it is not sent back to the implementer.
- **Wave merges and their failures have a defined path.** A merge that git refuses to start (an untracked file in the way) is the controller's to clear and costs the task no round. In a wave of two or more, implementers run only their covering tests (the template and the `sdd-implementer` seat agree), and the controller runs the full suite once each wave merges, the last one included, and ledgers the result. Round 3 of a merge failure goes to the escalation seat, whose agent file now knows a merge round, with the plan branch and the worktree; a task whose rounds were spent in review still gets that one merge round; a task that still will not merge stops the run instead of being parked, and so does a wave suite still red after its one fix, both now in the skill's list of stops. A `review per-task` task whose rebase changed code gets its full task review again, over a merge-base SHA. A fix on the plan checkout gets its own brief and report file, its seat and its follow-up suite run. The reviewer templates take a wave task's branch-tip SHA as its head and next FIX_BASE, never the branch name. An implementer that had to change a file outside its brief reports DONE_WITH_CONCERNS ("or scope" is back, in the review-list trigger too), and the task merges after its wave's others.
- **Small changes keep their guard.** A fully specified request on the never-small list is no longer built straight away as a "quick task". The small-change path asks before starting when something is already staged, runs the suite before changing anything so an existing failure is reported instead of mistaken for its own, commits only its own hunks of a file that already had edits, and stops before committing when the change grows into a project.
- writing-plans no longer calls Native "fastest for a few tightly coupled tasks", a plan executing-plans and subagent-driven-development both turn away. The README's file list and upstream-sync notes now include this fork's executing-plans, requesting-code-review and finishing-a-development-branch edits.

## [7.0.0-omp.3] - 2026-10-16

### Changed

- **A small change no longer goes through the full process.** brainstorming's small-change row said "build it through the normal workflow", which left it to a plan and a subagent run. It now has its own path: after the in-chat approval the session builds it itself, test first, runs the covering tests and the suite once, and commits once, with no design document, plan or subagents. A new behavior such as a `--quiet` flag can be small. Security, auth, concurrency, money, migrations, changes one revert cannot undo, new config files or stored formats, changes to existing behavior (defaults, exit codes, error handling, what happens with no input), new interfaces other code builds on and new dependencies never are: in a live run before that list was written, a request for a `--format` flag and a `~/.wcrc` config file was sized small and committed with no design, and the commit also changed what the tool does with no input. In a measured herdr-tunnel feature (2026-09-21), the brainstorm, plan and finish phases took 1h41m of its 3h52m agent time.
- **One approval for design, plan and method.** A playback no longer waits for its own answer; it rides along with the next question. For software, the plan is written right after the builder check, and writing-plans asks once for approval of the design, the plan, the execution method and the workspace (a new branch in this checkout by default, so no `/move`), picking the method itself and naming its reason instead of asking the partner to choose. In the same feature, 16h55m of 20h48m wall clock was waiting for the partner's reply across the brainstorm, plan and finish prompts; this removes some of those prompts, not the time a partner takes to answer the rest. The combined plan-review and method prompt alone waited 1h42m.
- **subagent-driven-development reviews per task only where risk earns it, and runs independent tasks in parallel.** writing-plans marks security, auth, concurrency, migration or persisted-format, money and destructive tasks `**Review:** per-task`, and a plan with such a mark runs subagent-driven unless the partner says otherwise. The controller's pre-flight scan turns the marks into a review list and the scan table into waves: tasks with no shared file or interface (lockfiles, manifests and test-time ports count as shared) run in parallel, up to three, each in its own `omp worktree add` worktree. Every dispatch for a wave task, reviewers included, names its worktree. A wave task's covering tests run on the merged tree before the merge commits (`git merge --no-ff --no-commit`), a failure goes back to its implementer as a counted round, and the full suite runs once after each wave. A task reviewed at final gets the controller's own run of its covering tests instead of a task reviewer, and `sdd-final-reviewer` does the task review's work on it, and on any rebased or wave-fix code, before the seams. 6.4.2-omp.3 removed parallel waves because they rode on `task.isolation`, whose patch merge leaves no commits and whose agents cannot be resumed; these waves use git worktrees and keep both. Across six measured SDD runs, task reviews and re-reviews took 2h28m and final reviews 1h24m, against 7h06m of implementation, and every task ran in sequence.
- **`sdd-final-reviewer` always reports crashes and lost data.** A crash (an uncaught exception, a traceback) or lost data on input a user can give is a finding, never a "Declined to judge" line, whatever the plan or spec says about that input. In a live SDD run on a three-task plan, the final reviewer listed a traceback on a bad `--larger-than` value under "Declined to judge", and the branch kept it; per-task reviews now cover fewer tasks, so the final review is where such a crash gets caught.

### Fixed

- **The `task.isolation` notes match omp 18.11.0.** They said isolated work always returns as an uncommitted patch and an isolated agent cannot be messaged. Measured in two scratch runs on 18.11.0 (the bundled `task` agent, and an `sdd-implementer` seat on cursor-sdk): `merge: branch` keeps a subagent's commits and cherry-picks them onto the parent branch as it finishes, under new ids, and deletes the task branch; a same-file conflict leaves `omp/task/<id>` behind. A `write agent://<id>` to an isolated agent answers `Delivered` although its result says it "cannot be resumed or messaged", and the fix it then committed never reached the parent branch while the session ran; after the session ended it sat on a leftover `omp/task/<id>` branch that also repeated the already-merged commit. `pi-tools.md` now says never to send an isolated subagent a follow-up, and how to recover one that went out (cherry-pick only its new commits). SDD still uses its own worktrees, because its fix rounds resume the implementer.

## [7.0.0-omp.2] - 2026-10-11

### Changed

- **Specs and plans save to `docs/specs/` and `docs/plans/`.** Upstream saves them under `docs/superpowers/`. brainstorming's written design and writing-plans' plan file now go to the shorter paths, and the example plan paths in executing-plans, subagent-driven-development and requesting-code-review match. `.superpowers/` (the SDD workspace and the brainstorm companion's files) is unchanged. Existing plans under `docs/superpowers/plans/` still run: SDD and executing-plans take any plan path. `scripts/check-npm-package.sh` now fails if a shipped file names `docs/superpowers`, and fails rather than passes if that search errors.

## [7.0.0-omp.1] - 2026-10-11

Synced to upstream [v7.0.0](https://github.com/obra/superpowers/blob/v7.0.0/RELEASE-NOTES.md).

### Fixed

- **`skill://` in `bash` is narrower than the setup text said.** omp's shell resolves `skill://` paths itself, in its builtins and in-process coreutils, but an external program gets the literal URL, and a host extension can turn a command into one. In a real omp 18.5.0 run with the RTK extension, the controller's `realpath skill://subagent-driven-development/scripts` printed the directory, and the `ls skill://…/scripts` it added next, rewritten to `rtk ls`, failed with "No such file or directory". The SDD and executing-plans setup now says so and says to use the printed path everywhere else. The instructed path, one `realpath` then the printed directory, was never affected.
- **A vibe director's todo now follows the ledger at each read.** In the same run the director read three new `Task N: complete` lines, then waited another 10 minutes before marking them, so the todo lagged the ledger by 8 to 18 minutes. The vibe notes now say to mark them before waiting again.

### Changed

- **Synced with upstream v7.0.0** (from v6.4.2). What reaches omp: `brainstorming` is rebuilt around drawing out what you want before sizing the work, and a builder check (`builder-check-prompt.md`), which a subagent runs on the written design, replaces its spec reviewer. `task-done` now records a passing task whose tests print nothing; before, it exited without writing the ledger line. `sdd-workspace` leaves an existing `.superpowers/sdd/.gitignore` alone and keeps plan markers repo-relative on Git Bash. The systematic-debugging example no longer prints secret values. Upstream's Windows hook, Antigravity and Hermes changes are outside the npm package. No fork text needed porting: upstream touched none of the files this fork rewrites, and the builder check's general-purpose subagent goes to omp's `task` tool through the existing mapping.

## [6.4.2-omp.4] - 2026-10-03

### Added

- **omp vibe mode support.** In `/vibe` the session is a director with `read`, `todo`, the `vibe_*` tools and any MCP tools, but no `task`, `bash`, `edit` or `write`, and its `fast` and `good` workers are the bundled `sonic` and `task` agents, not SDD seats. subagent-driven-development and executing-plans now tell a director (tools include `vibe_spawn` but not `task`) to hand the whole run to one `good` worker, which keeps the ledger and dispatches the `sdd-*` seats through its own `task` tool. Each controller brief explicitly instructs the worker to run the tests, builds and scripts the skill calls for. using-git-worktrees says vibe refuses `/move` and `/wt` and leaving vibe kills every worker, so the worktree and `/move` come first. writing-plans' handoff says both approaches run in a worker. `pi-tools.md` gains a *Vibe mode* section: the action-to-`vibe_*` table, what workers have, and the request-budget note. Checked end to end on omp 18.4.12, with the director and worker on sonnet-5-5:low and the seats on haiku-4-5:low: a single `/vibe` prompt to execute a one-task plan led the director to read executing-plans' vibe note and brief one `good` worker with both rules; the worker resolved the scripts with `realpath`, created the workspace and ledger, ran `task-start`, ran `npm test` RED then GREEN, committed, ran `task-done` and `review-package`, and dispatched `sdd-final-reviewer` through its own `task` tool; the reviewer found nothing to fix, and the director reported the branch mergeable.
- **The injected mapping points a vibe director at that section.** Its last paragraph tells a session whose tools include `vibe_spawn` but not `task` that it is a director without the `task`, `bash`, `edit` or `write` tools the mapping names, and to read the section before acting on them. Live check on omp 18.4.10: a `good` worker ran `read skill://subagent-driven-development`, dispatched `sdd-rereviewer` through its own `task` tool, and the seat ran on its `task.agentModelOverrides` model, returned its structured output to the worker, and was resumed with `write agent://<id>`.

### Fixed

- **Subagents on omp 18.4.12 skip their checks unless told.** From 18.4.12 every subagent's system prompt, plugin agents and vibe workers alike, carries a hand-off rule: the main agent verifies once after all subagents land, and a subagent must not verify its changes (builds, tests, linters, formatters, smoke runs) unless its assignment explicitly instructs it. 18.4.10 allowed scoped proof instead. The rule is prompt text, not a tool block. The injected mapping now tells a dispatching session to name the checks a subagent must run, and `pi-tools.md` gains a *Checks* subsection that quotes the rule and says every dispatch that needs a check names the command and when to run it. Measured on 18.4.12 with haiku-4-5:low, a weak proxy for the real seats: an `sdd-implementer` given the implementer template ran `npm test` before and after its fix and reported RED/GREEN; a vibe `good` worker told to fix `sum.js` and commit ran no test; the same brief plus an explicit instruction to run `npm test` before and after the fix ran both.

## [6.4.2-omp.3] - 2026-10-02

### Fixed

- **The reviewer read-only boundary was overstated.** The text said reviewers could not run a shell, leaning on `hub`, which omp 18.3.0 removed. A `tools:` list limits built-in tools only: extension tools and MCP tools (`xd://` devices through the device-only `write`) still attach, and memory tools attach only when the list names them. A live probe on 18.4.10 had a read/grep/glob reviewer run a shell command through an MCP device. The docs now say read-only is by instruction, and the reviewers forbid such calls.
- **Subagents start in the session's cwd.** The `task` tool has no `cwd`, so after `omp worktree add` and before `/move`, every SDD subagent worked in the original checkout (measured). using-git-worktrees, SDD Setup and executing-plans' final-review dispatch now require `/move` first, or the worktree's absolute path plus the bash `cwd` parameter in every dispatch.
- **The bootstrap reaches `/new`, `/resume` and `/fork` sessions.** omp fires `session_start` once per process, so only the first session got the bootstrap. The extension now re-arms on `session_switch`, skips subagent sessions, and ignores an `agent_end` that will auto-continue, so an automatic retry no longer ends injection early.
- **The scripts directory resolves on omp.** The SDD and executing-plans text assumed a path that does not exist there. They now resolve `skill://subagent-driven-development/scripts` and `skill://executing-plans/scripts` with `realpath`, record them in the ledger, and run scripts from the repo root.
- **The omp worktree steps match omp 18.4.10.** All re-measured. `omp worktree clear --all` force-removes every worktree under the worktree directory, live and `/wt` ones included, uncommitted work and all; the text had said it "also takes PR checkouts". Clone-first falls back to a plain checkout, without `node_modules`, on filesystems without copy-on-write clones or for in-repo targets. Setup and tests run in the worktree via the bash tool's `cwd` parameter until `/move`. omp's bash rewrites a literal `git worktree add` into `omp worktree add`, but only without shell expansion. The omp-added lines say "your human partner".
- **Reviewers read the whole package.** Reads came in 300-line pages, and summarization could replace the diff with a digest. Seats set `readSummarize: false`, the text uses `:1-3000` ranges, and the call budgets now leave room for the extra pages and the final `yield` call.
- **Parallel implementer waves are gone.** Isolated work merges as a patch with no per-task commits, and an isolated agent cannot be resumed for fix rounds. Implementers run one at a time, as upstream does.
- **The implementer runs the full suite once before committing,** as upstream's template says, not on every iteration.
- **The escalation seat handles a first implementation** when a task is ruled to need the strongest tier, not only a third fix round.
- **Templates carry the required `solutionSpace`.** omp's task schema requires it on every spawn, not only in the batch shape.
- **The tool mapping is complete.** It adds resume via `write agent://<id>`, full results at `agent://<id>`, `task.batch`, `solutionSpace`, and the `superpowers:` skill-name prefix, and drops tier claims that hosts override.
- **Marketplace and `--plugin-dir` installs keep model pins.** Without `.omp-plugin/plugin.json`, omp treated the repo root as Claude dialect and dropped every agent's `model:` line. The repo now carries that manifest. The discovery check was read from omp's source; a marketplace install has not been exercised.

### Changed

- **New seat defaults, with fallbacks.** Each seat pins `anthropic/claude-sonnet-5-5` (medium, high, low) or `claude-opus-5-5:max`, then falls back to `@task` (implementer, reviewers) or `@slow` (escalation, final review). omp takes the first entry with credentials, and the list is also the retry chain on rate and usage limits (`retry.modelFallback`). An override in `task.agentModelOverrides` replaces the whole list; append `,@task` to keep a fallback.
- **`sdd-final-reviewer` reads `code-reviewer.md`'s rubric** at run time (What to Check, Calibration, severity definitions, Critical Rules) and reports Strengths first and Mergeable last.
- **Task review scales with risk** through `effort: "hi"` on high-risk tasks, only when `task.enableEffort` is on. The controller ledgers a `Task <N>: high-risk diff — <class>` line; without `effort`, it names that risk in the final review dispatch.
- **The controller checks reviewer results** and runs the tests a re-review names, rather than trusting the reviewer's word.
- **The final dispatch passes the applied-fix and high-risk lines,** so the final reviewer knows where to look hardest.
- **Fix rounds go to the same implementer.** Fix rounds 1-2 and NEEDS_CONTEXT message the idle implementer with `write agent://<id>`; the id is ledgered at dispatch (a `dispatched` line). A write to an idle agent has two success answers: a live agent answers `Delivered to <id>.`, and a parked one answers `Queued for <id> (was parked; revived).` (an idle agent is parked after `task.agentIdleTtlMs`, 7 minutes by default). Only an error means dispatch fresh, and the fresh dispatch's new id is ledgered as `re-dispatched`. BLOCKED maps onto seats: retry the same seat, or escalate to `sdd-escalation-implementer` as a takeover or a first implementation.
- **The escalation takeover also covers a BLOCKED implementer.** The dispatch carries the blocker instead of findings.
- **Ledger lines are found by prefix, never by position.** Lines like `SDD scripts:` are matched by prefix, so SDD and executing-plans can share a ledger.
- **Agent descriptions name roles only,** never models, since hosts re-point them.

## [6.4.2-omp.2] - 2026-10-02

### Fixed

- **Native execution's final review goes to a known agent on omp.** `executing-plans` tells the controller to dispatch its final review "on the most capable available model" and to specify the model explicitly, but omp's `task` tool has no `model:` field, so the review ran on whichever agent the session picked. An omp paragraph in its Final Review now sends it to `sdd-final-reviewer`. Its model is whatever your host maps that agent to: opus-5 · xhigh by default, or your `task.agentModelOverrides` entry.
- **`sdd-final-reviewer` knows how the plan ran.** It assumed every task had passed a task review and concentrated on cross-file seams. After an inline run no task was reviewed, so it now does the task reviews' work across the whole branch, then the seams. subagent-driven-development's dispatch says its tasks were reviewed; a dispatch that does not say gets the full review. It also checks each Review Focus item the dispatch carries.

## [6.4.2-omp.1] - 2026-10-02

First release, synced to upstream [v6.4.2](https://github.com/obra/superpowers/blob/v6.4.2/RELEASE-NOTES.md).

### Added

- **omp tool mapping.** The bootstrap injected into every session, and `skills/using-superpowers/references/pi-tools.md`, describe omp's real `task` tool (batched subagents, no `model:` field) and `todo` tool instead of claiming the harness has neither.
- **Five SDD agents** (`agents/sdd-*.md`): implementer, task reviewer, scoped re-reviewer, round-3 escalation implementer, and final whole-branch reviewer, each with its own model, thinking level, and tool set. Re-point any seat per host with `task.agentModelOverrides`.
- **subagent-driven-development rewritten around them:** *Agent Selection* replaces *Model Selection*; a three-round fix loop whose third round goes to the escalation seat; a proven-trivial-fix route; structured reviewer results with a `package_gap` verdict; parallel implementer waves only when `task.isolation.enabled` is on.
- **omp worktree steps** in `using-git-worktrees`: `/wt` for the user, `omp worktree add` for the agent.
- **npm package.** `omp plugin install npm:@loneexile/omp-superpowers`. The package holds only what omp loads (the extension, `skills/`, `agents/`). This first version was published by hand, without provenance; 6.4.2-omp.2 was the first release published through GitHub Releases and npm Trusted Publishing, with provenance.

### Changed

- **Synced with upstream v6.4.2** (from v6.3.0): the `diagnosing-superpowers` skill, inline `executing-plans` (Native execution), leaner `writing-plans` plans with a Review Focus section, per-plan ownership markers in `sdd-workspace`, range guards in `review-package`, and skill prose that invokes bundled scripts through `bash`.
- The fork's rewritten subagent-driven-development text invokes its helper scripts through `bash` as well, so a package extractor that drops exec bits cannot break them.
- `sdd-final-reviewer` carries upstream's new review rules from `code-reviewer.md`, the template it replaces in SDD's final review: the spec is a vision document (behavior it is silent on is graded by what a reasonable person expects), and a "Declined to judge" section that the controller rules on and ledgers like a plan conflict.

[Unreleased]: https://github.com/LoneExile/omp-superpowers/compare/v7.1.0-omp.2...HEAD
[7.1.0-omp.2]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.1.0-omp.2
[7.1.0-omp.1]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.1.0-omp.1
[7.0.2-omp.4]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.2-omp.4
[7.0.2-omp.3]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.2-omp.3
[7.0.2-omp.2]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.2-omp.2
[7.0.2-omp.1]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.2-omp.1
[7.0.1-omp.4]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.1-omp.4
[7.0.1-omp.3]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.1-omp.3
[7.0.1-omp.2]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.1-omp.2
[7.0.1-omp.1]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.1-omp.1
[7.0.0-omp.4]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.0-omp.4
[7.0.0-omp.3]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.0-omp.3
[7.0.0-omp.2]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.0-omp.2
[7.0.0-omp.1]: https://github.com/LoneExile/omp-superpowers/releases/tag/v7.0.0-omp.1
[6.4.2-omp.4]: https://github.com/LoneExile/omp-superpowers/releases/tag/v6.4.2-omp.4
[6.4.2-omp.3]: https://github.com/LoneExile/omp-superpowers/releases/tag/v6.4.2-omp.3
[6.4.2-omp.2]: https://github.com/LoneExile/omp-superpowers/releases/tag/v6.4.2-omp.2
[6.4.2-omp.1]: https://github.com/LoneExile/omp-superpowers/releases/tag/v6.4.2-omp.1
