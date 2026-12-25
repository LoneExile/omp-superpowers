# omp-superpowers

[obra/superpowers](https://github.com/obra/superpowers), adapted for **omp (Oh My Pi)**.

Superpowers gives your coding agent a way of working: it talks an idea through with you, writes a plan, builds it task by task with fresh subagents, reviews the work, and wraps up the branch. This fork keeps those skills and makes them fit omp.

## Why a fork

Upstream ships a Pi/omp compatibility layer, and on omp it is wrong:

- It tells the agent there is no subagent tool and no todo tool. omp has both.
- Its *Model Selection* rules use a `model:` field that the omp `task` tool does not have by default. Under those rules every subagent silently inherits the slowest configured model, with the widest tool set. In a real 157-subagent session, that was where most of the wall-clock time went.

This fork keeps the skills and fixes the omp side:

- **The tool mapping tells the truth** about `task`, `todo` and `read`/`grep`/`glob`, and reaches every prompt of a session.
- **Five omp agents** (`agents/sdd-*.md`) give every subagent-driven-development seat its own model, thinking level and tool set.
- **subagent-driven-development is rewritten around them:** a three-round fix loop, structured reviewer output, independent tasks in parallel worktrees, and a task review only where a task's risk earns it.
- **Long files arrive whole.** omp cuts long tool results: the subagent-driven-development skill used to reach the agent with its middle missing, and a reviewer could judge a package it had seen only part of. The skills are now short files that point to reference files, and every agent that is handed a plan, brief, report or review package follows one rule for reading all of it.
- **Fewer stops for approval.** A small change skips the design document, plan and subagents, and a project asks for one approval of design, plan and execution method together.
- **Work done in an ovnfs checkout reaches your repository.** When [ovnfs](https://github.com/stencil-hq/ovnfs) is installed, omp tells agents to use its checkouts for separate copies. Finishing a branch inside one now applies it to your folder and merges it there, and asks before it removes a checkout that holds anything your folder lacks (on Sonnet and Opus; Haiku usually skips the skill, and with it the checks). Parallel tasks keep worktrees the plan can merge (see [Separate copies: worktrees and ovnfs](#separate-copies-worktrees-and-ovnfs)).

## Get started

Verified on omp 19.8.14.

Install it:

```bash
omp plugin install npm:@loneexile/omp-superpowers
```

Check that it loaded. Your `task` tool's roster should now include the five `sdd-*` agents beside omp's own:

```bash
omp -p --no-session --no-skills --model anthropic/claude-haiku-4-5 \
  'List the agent type names your `task` tool offers, comma-separated, nothing else.'
# sdd-escalation-implementer, sdd-final-reviewer, sdd-implementer, sdd-rereviewer, sdd-reviewer, scout, reviewer, security-reviewer, task, sonic
```

That's all. The skills drive themselves once loaded: start a new omp session and ask for what you want to build. Four omp settings let the plugin use everything it is written for; see [Recommended omp settings](#recommended-omp-settings).

To move to the newest release later, run `omp plugin upgrade @loneexile/omp-superpowers` and restart omp. The [latest release](https://github.com/LoneExile/omp-superpowers/releases/latest) says what changed.

<details>
<summary><b>Versions, upgrading and other ways to install</b></summary>

Releases are versioned `<upstream version>-omp.<n>`: `7.1.0-omp.2` is upstream v7.1.0 plus this fork's second iteration on it. [CHANGELOG.md](CHANGELOG.md) lists each release. To pin another one, uninstall and install it by version:

```bash
omp plugin uninstall @loneexile/omp-superpowers
omp plugin install npm:@loneexile/omp-superpowers@<version>
```

**After an upgrade, restart omp.** Agent definitions are read **per dispatch**, so a new version takes effect on the next `task` call in a running session. The extension, the injected tool mapping and the skill catalog are read at process start, so they need the restart. The extension injects the using-superpowers bootstrap, with the omp tool mapping, into every model request of the main session, after a compaction summary when there is one. Subagents never get it.

**Unreleased `main`** installs from GitHub under the same plugin name, pinned to a commit: `omp plugin install github:LoneExile/omp-superpowers#<sha>`.

**Coming from before 6.4.2-omp.1?** Those installs used the plugin name `superpowers`; run `omp plugin uninstall superpowers` before installing this package.

**Marketplace or `--plugin-dir` installs.** npm and `github:` installs keep each seat's model. For a marketplace or `--plugin-dir` install of the repo root, the repo carries `.omp-plugin/plugin.json`: omp 18.4.10's agent discovery treats a root that has `.claude-plugin/plugin.json` as Claude dialect, and drops every agent's `model:` line, unless that file is present. This was read from omp's source; a marketplace install has not been exercised. On omp 18.18.1, `--plugin-dir` loads the skills but not the extension.

</details>

## How work flows

How much process a request gets depends on its size:

```mermaid
flowchart TD
    R["your request"] --> B["brainstorming: what do you actually want, and why?"]
    B -->|"a quick, clear task, or a new one-file script"| Q["done right away; you hear which defaults it chose"]
    B -->|"a small change"| S["you approve it in chat; the session builds it on a branch, test first, one commit"]
    B -->|"a project"| D["a written design"]
    D --> P["writing-plans: the plan, then one approval of design, plan and method"]
    P -->|"subagents"| SDD["subagent-driven-development"]
    P -->|"Native"| EP["executing-plans: the session does every task itself"]
    SDD --> F["finishing-a-development-branch: merge, PR or keep"]
    EP --> F
```

The usual path, skill by skill:

1. `read skill://brainstorming` — turn an idea into a design. How far it goes depends on the request:
   - **A quick task, or a new one-file script with obvious defaults** is done at once, and you hear which defaults it chose.
   - **A small change** is shown to you as the actual lines, when they fit in a message. After your yes the session builds it itself, test first, and commits once.
   - **A project** starts with a look at what is already there. The agent asks only what would change the result, and its question comes with the design it would build, so you can answer or just say yes. When nothing is open, its first message is a short design for you to approve.
   - **Security, payments, data migrations, changes to existing behavior** (a default, an exit code, error handling) and the rest of its never-small list wait for your approval, however completely you specified them. A bug you report doesn't: the agent finds the cause and fixes it, test first. The extension tells the agent that omp's act-without-asking rules don't override that, which omp 18.18.3 otherwise does.
2. `read skill://writing-plans` — produce `docs/plans/<date>-<name>.md`, pick the execution method, and ask once for approval of the design, the plan and the method together
3. `read skill://subagent-driven-development` — execute the plan via subagents, independent tasks in parallel. If you swap to Native in that approval, `executing-plans` runs instead: the session does every task itself, and only the final review is a subagent (`sdd-final-reviewer`)
4. `read skill://finishing-a-development-branch` — merge, open a PR, or keep the branch

On omp the agent invokes a skill by reading it (`read skill://<name>`); you can also invoke one explicitly with `/skill:<name>`.

<details>
<summary><b>Vibe mode</b></summary>

After `/vibe` the session is a director of `fast`/`good` workers and has no `task`, `bash` or file-writing tool, so it cannot run subagent-driven-development or executing-plans itself. Both skills tell it to hand the whole run to one `good` worker, which dispatches the `sdd-*` seats through its own `task` tool. Each worker brief names the tests to run, because omp 18.4.12 workers skip them otherwise. Vibe refuses `/move` and `/wt`, so create the worktree and `/move` into it first; for a long plan set `task.softRequestBudget: 0`. Details are in the *Vibe mode* section of [`pi-tools.md`](skills/using-superpowers/references/pi-tools.md).

</details>

## Running a plan with subagents

subagent-driven-development hands each task to a fresh implementer, reviews it where its risk calls for that, and records every step in a ledger, so a long run can pick up where it stopped. Per task:

```mermaid
flowchart TD
    S["pre-flight scan: review list + waves"] --> B
    B["task-brief: the plan's header and one task's text; a wave of 2+ gets a worktree per task"] --> I
    I["sdd-implementer: TDD, commit, report file"] --> L{"on the review list?"}
    L -->|"no: review at final"| T["controller runs the covering tests"]
    T -->|"pass"| D
    T -->|"fail: fix round"| I
    L -->|"yes: risk class"| P["review-package: git diff -U10 to a file"]
    P --> R["sdd-reviewer: spec + quality, structured result"]
    R -->|"approved"| D["merge the task branch; ledger: Task N complete"]
    R -->|"Critical or Important findings"| F
    F["fix round 1 or 2: resume sdd-implementer"] --> RR["sdd-rereviewer: verdict per finding"]
    RR -->|"all addressed"| D
    RR -->|"still open, round 3"| E["sdd-escalation-implementer: fresh context, strongest tier"]
    E --> RR
    RR -->|"still open after round 3"| A["controller adjudicates and parks with a ruling"]
    A --> D
    D --> N{"more waves?"}
    N -->|"yes"| B
    N -->|"no: the plan's own closing checks"| W["sdd-final-reviewer: whole-branch, once per plan; does the task review's work for review-at-final tasks"]
    W --> X["finishing-a-development-branch"]

    classDef seat fill:#1e3a8a,stroke:#3b82f6,color:#dbeafe
    class I,R,RR,E,W seat
```

Blue nodes are the five omp agents this fork ships. A reviewer that cannot read its package yields the `package_gap` verdict value (with what it tried) instead of inventing one, and the controller regenerates and re-dispatches.

The helper scripts (`sdd-workspace`, `task-brief`, `review-package`, and executing-plans' `task-start` and `task-done`) act on the git working tree of the current directory, as git does, and stop with one message outside a working tree. The skills resolve their directory once with `realpath skill://…/scripts` and run each by its absolute path from the working tree.

### The five seats

| Seat | agent | shipped default · thinking | falls back to | tools |
|---|---|---|---|---|
| implementer (every task, fix rounds 1–2) | `sdd-implementer` | claude-sonnet-5-6 · medium | sonnet-5-5, `@task` | read, write, edit, bash, grep, glob, lsp, ast_grep |
| task reviewer | `sdd-reviewer` | claude-sonnet-5-6 · high | sonnet-5-5, `@task` | read, grep, glob |
| scoped re-review | `sdd-rereviewer` | claude-sonnet-5-6 · low | sonnet-5-5, `@task` | read, grep |
| fix round 3 / ruled strongest-tier task | `sdd-escalation-implementer` | claude-opus-5-6 · max | opus-5-5, `@slow` | same as implementer |
| final whole-branch review (subagent-driven or Native) | `sdd-final-reviewer` | claude-opus-5-6 · max | opus-5-5, `@slow` | read, grep, glob, bash, lsp, ast_grep |

The shipped defaults are Anthropic: sonnet for the seats that run on every task, opus for the two that run once per plan or once per stuck task. The tiers are a **thinking ladder** as much as a model ladder — re-reviews reason at `low`, escalation and the final review at `max`.

**Your session's own thinking level is a ceiling** unless you lift it: omp runs no subagent above the session that started it, so from a `medium` session every seat runs at `medium` or below. `omp config set task.capEffortAtParent false` gives each seat its own level; see [Recommended omp settings](#recommended-omp-settings).

`ast_grep` is listed for the seats that benefit, but omp gives it to no agent until `astGrep.enabled` is on (default off). `lsp` stays available to the seats either way; `task.enableLsp` only adds LSP formatting and diagnostics to their edits.

<details>
<summary><b>Which model a seat actually runs on</b></summary>

omp takes the first list entry it knows and whose provider has credentials. The 5-5 entry, at the same level, is for an omp whose catalog lacks the 5-6 models. If you have no Anthropic credentials, the seat runs on your `modelRoles.task` / `modelRoles.slow` model at that role's own level. An unset `@task` drops out, and the seat then silently runs on the controller's model; an unset `@slow` expands to omp's built-in strong-model ranking. The list is also the retry chain on rate-limit and usage-limit errors, gated by `retry.modelFallback` (default on); there is no switch on context overflow. Turn on `task.showResolvedModelBadge`, or read `session_init.resolvedModel` in a subagent transcript, to see what actually ran.

</details>

<details>
<summary><b>What the reviewer seats can and can't do</b></summary>

The two reviewer seats have no `bash`, `edit`, or filesystem `write`: the review package (`git diff -U10` written to a file) is their whole view of the change, and they return a structured result (`spec_compliance`, `task_quality`, `findings[]`, `cannot_verify[]`; `finding_verdicts[]`, `new_breakage[]`, `round_verdict`) plus `package_gap` when they could not read the package. Both set `structured: true`: omp's `task.structured` is off by default, and then omp drops an agent's `output:` schema unless the agent sets that. Note the honest boundary: an agent's `tools:` list limits built-in tools only. Extension tools and MCP tools still attach to every subagent (from omp 19.1.0 as ordinary tools, or as commands run through `bash` in a seat that has it; before that as `xd://` devices run through a device-only `write`). Memory tools (`recall`, `retain`, `reflect`) may attach too: on omp 18.4.10 they attached only when the agent's `tools:` list named them; omp 19.2.1's source adds them to every subagent's list on a hindsight or mnemopi host, though a live 19.2.1 `sdd-reviewer` run on a hindsight host had none. On omp 18.4.10 a read/grep/glob reviewer ran a shell command through an MCP device. Read-only is by instruction, not a sandbox.

</details>

## Separate copies: worktrees and ovnfs

Most work needs no second copy of your repository: writing-plans' default is a new branch in this checkout, and a small change gets its branch there too. Copies come in two places.

**A separate workspace for the session**, when you ask for one. Run `/wt <branch>`, which moves the session into a new worktree and carries your uncommitted changes, then say go: the command alone doesn't start the agent. With [ovnfs](https://github.com/stencil-hq/ovnfs) installed, omp makes an ovnfs checkout instead, and the skills treat it the same way. When the agent makes it, using-git-worktrees uses `omp worktree add` under `~/.omp/wt/` and asks you to `/move` there, because a `cd` never moves omp's tools.

**One copy per parallel task** in a subagent-driven-development wave: an `omp worktree add` worktree on a `sdd/<plan>/task-<N>` branch, merged back into the plan branch with `--no-ff`.

### With ovnfs installed

[ovnfs](https://github.com/stencil-hq/ovnfs) opens copy-on-write checkouts of a folder, each with its own private git directory, under `~/checkouts/`. When the `ovnfs` binary is on your `PATH`, omp adds a *Separate checkouts* section to every system prompt that tells agents to use `ovnfs new` instead of `git worktree add`, `git clone` or `cp -r`. Agents follow it over using-git-worktrees' `omp worktree add`: in every test run, an agent asked for a separate workspace or a copy at an older commit opened an ovnfs checkout. What that means for each step:

| Situation | What happens |
|---|---|
| You ask for a separate workspace | omp's section wins: the agent runs `ovnfs new`, makes the branch inside the checkout, and tells you its path and how to bring the work back (`ovnfs apply <name> --branch <branch>`). The checkout starts as your folder is, uncommitted edits and untracked files included. |
| You ask for one from inside an ovnfs checkout | `ovnfs new` there opens a copy of that checkout, and that copy's `ovnfs apply --branch` lands in your original folder, not in the checkout you started from. |
| A subagent-driven-development wave | Still `omp worktree add`, which works inside a checkout too: a wave task's branch has to be in the plan checkout's repository, where its review package and merge read it. If a task's copy is an ovnfs checkout anyway, its branch comes back with `git fetch`, never `ovnfs apply`. |
| Finishing, inside a checkout | Commits there are not in your repository yet, and `ovnfs rm` deletes anything left behind without asking: uncommitted files, saved brainstorm sessions, and commits, branches, tags or stashes your folder never got. The skill looks for all of them first, lists what it finds and asks; no answer means the checkout stays. Use Sonnet or Opus for this step: Haiku usually cleans up without opening the skill, so nothing gets checked. Option 1 runs `ovnfs apply <checkout> --branch <feature-branch>`, then merges that branch in your folder if it is on the base branch and clean, and runs the tests there. Otherwise it stops with the branch in your repository and tells you why. |

Two ovnfs facts the skills work around, measured on ovnfs with omp 18.18.1:

- `ovnfs apply <checkout> --branch main`, while your folder has `main` checked out, moves `main` and the index but not the files, so the folder then shows the merge as uncommitted changes that undo it. Plain `ovnfs apply <checkout>` brings changes back as uncommitted edits, without the commits.
- `.superpowers/` (the SDD workspace and ledger) is ignored, so it never comes back with `ovnfs apply`; it is scratch either way.

omp also runs `task.isolation` subagents in ovnfs checkouts when its `isolation.backend` is `auto` (measured on omp 18.18.3); each checkout lasts until omp exits. subagent-driven-development does not use that switch (see [Other settings](#other-settings)).

## Changing models (no file edits)

Set `task.agentModelOverrides` in `~/.omp/agent/config.yml`, or use `/agents` in any session (it edits the same map). It applies on the next dispatch; delete a line to fall back to the agent file.

Example — every seat on one flat-rate model, mapped onto that model's own thinking ladder:

```yaml
task:
  agentModelOverrides:
    sdd-implementer: opencode-go/deepseek-v4.1-flash:high
    sdd-reviewer: opencode-go/deepseek-v4.1-flash:high
    sdd-rereviewer: opencode-go/deepseek-v4.1-flash:low
    sdd-escalation-implementer: opencode-go/deepseek-v4.1-flash:max
    sdd-final-reviewer: opencode-go/deepseek-v4.1-flash:max
```

**Use the exact catalog id and a level the model actually offers.** `omp models ls <provider>` shows each model's ladder. A level that is not on it is silently clamped to the nearest valid one — `deepseek-v4.1-flash` offers only `low, high, max`, so `:medium` would run at `low` and `:xhigh` at `high`, collapsing the ladder without any error. Check `session_init.resolvedModel` in a subagent transcript if in doubt: it shows the level that actually ran. Catalog ids also get renamed (this one was `deepseek-flash` a day earlier, and the old string now matches an empty placeholder row).

<details>
<summary><b>How omp resolves a seat's model and thinking level</b></summary>

omp resolves each seat's model and thinking level in a fixed order. The override map is the layer meant for you:

```mermaid
flowchart LR
    subgraph model["model"]
        M1["task.agentModelOverrides"] -->|"unset"| M2["agent file model list: pin, 5-5, then @task or @slow"]
    end
    subgraph level["thinking level"]
        L1["explicit :level on the winning model string"] -->|"none"| L2["agent file thinkingLevel:"]
        L2 -->|"none"| L3["model default"]
        L1 & L2 & L3 --> L4["capped at the session's own level while task.capEffortAtParent is true"]
    end
    model --> level

    classDef you fill:#1e3a8a,stroke:#3b82f6,color:#dbeafe
    class M1 you
```

</details>

<details>
<summary><b>Rules that are easy to get wrong</b></summary>

- A **bare model** (`anthropic/claude-haiku-4-5`) keeps the agent file's own `thinkingLevel`. Add `:level` (`…:high`) to change reasoning too.
- **Delete a line** to fall back to the agent file's default for that seat. Overrides apply on the next dispatch — no restart.
- An override **replaces the whole model list**, fallback included. Append `,@task` (for example `provider/model:high,@task`) to keep one.
- The `task` tool has **no `model:` field** unless `task.perCallModel` (default `off`) adds one. Never dispatch the bundled `task` or `reviewer` agent for an SDD seat — they lack the seat's tools, structured output and no-subagent rule, and run whatever `modelRoles.task` / `modelRoles.slow` names.
- `effort` on a dispatch (when `task.enableEffort` is on) accepts only `"lo"`, `"med"`, `"hi"`. `"hi"` maps to the model's top supported level, capped by `task.maxEffort`; SDD uses `effort: "hi"` for high-risk task reviews, and for escalation only when a host override lowers that seat.
- Discovery-only model ids (the OpenCode Go catalog, for example) accept `:level` in config and in overrides but not on the `--model` CLI flag.

Measured on a real fix-round re-review with identical inputs: a grok-4.6 seat took 9.7 min / 4 turns, sonnet-5 about 50 s / 1 turn, the DeepSeek flash seat 100 s / 4 turns — same verdict, full structured result, all three.

</details>

## Recommended omp settings

The plugin runs on omp's defaults. These four settings let it do everything it is written to do. Put them in `~/.omp/agent/config.yml`:

```yaml
task:
  capEffortAtParent: false      # each seat thinks at its own level, not at most at your session's
  enableEffort: true            # high-risk task reviews run at the model's top thinking level
  showResolvedModelBadge: true  # shows the model each seat actually ran on
astGrep:
  enabled: true                 # the ast_grep tool the implementer and final-review seats list
```

or set them from a shell, then start a new omp session:

```bash
omp config set task.capEffortAtParent false
omp config set task.enableEffort true
omp config set task.showResolvedModelBadge true
omp config set astGrep.enabled true
```

| setting | what it changes |
|---|---|
| `task.capEffortAtParent` | on by default: no subagent thinks harder than the session that started it, so the final review, written for `max`, runs at `medium` from a `medium` session, and `effort: "hi"` is capped too (measured on omp 19.8.14: `sdd-reviewer` ran at `low` under a `low` session). `false` (from omp 19.8.7) lifts the cap. It covers every subagent on the machine, not only this plugin's, so others may also think longer and cost more. The alternative is to run plans from a session at `high` or above |
| `task.enableEffort` | adds the per-dispatch `effort` field (`"lo"`, `"med"`, `"hi"`). subagent-driven-development sends `effort: "hi"` to the reviewer of every task on its review list (tasks marked for security, auth, concurrency, migrations, money or destructive changes, and any it rules high-risk): the resolved model's top thinking level, capped by `task.maxEffort` (default `max`). Off, those reviews run at the seat's own `high` |
| `task.showResolvedModelBadge` | shows in the task widget which model each subagent really ran on. A seat whose pinned provider has no credentials falls back to `@task` / `@slow`, or to your session model when those roles are unset, without a warning |
| `astGrep.enabled` | turns on `ast_grep`, omp's structural code search. `sdd-implementer`, `sdd-escalation-implementer` and `sdd-final-reviewer` list it; off, omp drops it from every agent. On, omp also gives it to every agent that has `grep`, the two reviewers included; it only reads |

**Not on Anthropic?** The seats are pinned to Anthropic models. Without Anthropic credentials, the three per-task seats fall back to `modelRoles.task` and the escalation and final-review seats to `modelRoles.slow`, so set both roles, or point each seat at a model with `task.agentModelOverrides` (see [Changing models](#changing-models-no-file-edits)).

**Optional:** `task.enableLsp: true` runs LSP formatting and diagnostics on subagents' edits, as on the main session's, at some cost per edit. With omp's Spotlight on (`spotlight.experiment.enabled`), the seats still read their files whole, about 12,000 characters at a time: a 106 KB review package took 9 reads, against 3 with Spotlight off. `task.agentSpotlightOverrides` (from omp 19.8.13), for example `{ sdd-reviewer: false, sdd-rereviewer: false, sdd-final-reviewer: false }`, turns it off for those seats: fewer, longer reads, and unshortened output from everything else they run. In vibe mode, a long plan needs `task.softRequestBudget: 0` (see *Vibe mode*).

**Leave at the default:**

- `task.batch: true`: the skills dispatch in its `{ context, tasks[] }` shape.
- `task.perCallModel: off`: the skills choose models through the seats, not per call.
- `retry.modelFallback: true`: makes each seat's model list its retry chain on rate-limit and usage-limit errors.
- `task.structured`: either value works. The two reviewer seats set `structured: true` themselves, and the other seats return text reports.
- `task.isolation.enabled: false`: subagent-driven-development does not use it (see [Other settings](#other-settings)).

### Other settings

| setting | why |
|---|---|
| `task.isolation.enabled` (+ `isolation.backend`, default `auto`) | off by default, and SDD does not use it. Under the default `merge: patch` isolated work returns as an uncommitted patch; `merge: branch` keeps commits but applies them as each task ends, before review. Either way, an isolated subagent cannot take a fix round: a message to one is delivered, but its fix never reaches your branch while the session runs, and after the session it sits on a leftover `omp/task/<id>` branch (measured on omp 18.11.0, and on 18.18.3 with ovnfs in both merge modes). With `auto` and ovnfs on `PATH`, isolated subagents run in ovnfs checkouts. Parallel tasks get their own `omp worktree add` worktrees instead |
| `ovnfs.path` | where omp finds the ovnfs binary (default: `ovnfs` on `PATH`). Found means the *Separate checkouts* section is in every system prompt; see [Separate copies](#separate-copies-worktrees-and-ovnfs) |
| `autolearn.enabled`, `autolearn.autoContinue` (both default off) | omp's auto-learn mints managed skills, and the whole catalog is injected into every subagent's prompt. Keep it pruned or off — a 2,500-skill catalog was ~220k tokens per subagent turn |

## What changed from upstream

In short: the omp extension and `pi-tools.md` describe omp's real tools; five `sdd-*` agents are new; subagent-driven-development, executing-plans, writing-plans and brainstorming are reworked as described above; requesting-code-review gets a small edit; using-git-worktrees gets omp sections and finishing-a-development-branch an ovnfs one; and specs and plans live in `docs/specs/` and `docs/plans/`.

<details>
<summary><b>File by file</b></summary>

- `.pi/extensions/superpowers.ts` — the injected mapping names `task`, `todo`, the `sdd-*` roster, and the no-`model:`-field rule; it says omp's act-without-asking and short-turn rules don't cover a Superpowers approval step, so a never-small request goes through brainstorming however completely it is specified; it also skips subagent sessions; it tells a dispatching session to name the checks each subagent must run, since omp tells subagents never to run builds, tests, linters or smoke runs unless their assignment says to; its last paragraph points a vibe-mode director (tools include `vibe_spawn` but not `task`) at the *Vibe mode* section of `pi-tools.md`
- `.omp-plugin/plugin.json` — new. Marks the repo root as an omp-native plugin so a marketplace or `--plugin-dir` install keeps each agent's `model:` line
- `skills/using-superpowers/references/pi-tools.md` — same, as the reference doc; it also gains *Reading files whole* (how omp cuts long results, and the read rule), *Running a skill's scripts*, the effort cap, a *Checks* subsection (omp's subagent hand-off rule, and why every dispatch names its checks) and a *Vibe mode* section: what a director keeps and lacks, how skill actions map onto `vibe_*` and workers, and the worktree and request-budget limits
- `skills/brainstorming/` — upstream v7.1.0's questions (state an obvious reason instead of asking for it, ask when it isn't obvious; findings in the person's own terms; one question, then the design you could accept whole; ask only when the answer changes what gets built, otherwise state the call as a proposal; process steps are the agent's calls; nameable choices sketched with a pick; technical appetite read from how they talk; recon done, not offered; text sketches, the visual companion only when the look is theirs to decide), on top of the fork's own flow: a defined small-change path (after the in-chat approval the session builds it itself on a branch: the full suite before changing anything, test first, the covering tests and the suite again, then one commit of only its own files and hunks, with no design document, plan or subagents; security, auth, concurrency, money, migrations, changes one revert cannot undo, new config files or stored formats, changes to existing behavior, new interfaces other code builds on and new dependencies are never small, and none of them takes the quick-task route however complete the request); a request is a quick task only if doing it leaves no choice the person would see; each question asks one thing, with any reason before it; a playback rides along with the next question; the approaches ride with the last playback chunk instead of a message of their own; when nothing is open, the first message's short design asks whether to go ahead, and for a project that means writing it up with its plan; for software, the plan is written right after the builder check so the design and the plan get one approval. From v7.1.0 also: a new one-file script with obvious defaults is built at once, unless it is on the never-small list, and a small change that fits in a message is shown as the actual lines. The five build steps live in `small-change.md`. Upstream's short design doc and plan for every small change are not taken
- `agents/sdd-*.md` — new. Each seat's `model:` is a pin, the previous model at the same level, and a role fallback (`@task` or `@slow`), and all set `readSummarize: false`; the two reviewers also set `structured: true`, so their `output:` schemas hold while `task.structured` is off. `sdd-final-reviewer` reviews the whole branch for both ways of running a plan; after subagent-driven-development it does the task review's work on every task left to it (`review at final`) before the seams. It reads `requesting-code-review/code-reviewer.md` at run time and applies its What to Check, Calibration, severity definitions and Critical Rules, while carrying upstream's vision-document and Declined-to-judge rules in its own body; a crash or lost data on user input is always a finding, never a Declined-to-judge line. All five carry the same rule for reading a plan, brief, report or package whole. Descriptions name roles, never models
- `skills/subagent-driven-development/` — `SKILL.md` keeps what every task needs, under 20,000 bytes, and each step points to a file in `references/` (`preflight`, `waves`, `fix-loop` and others) read through `skill://`; *Model Selection* → *Seats*; fix-loop cap 5 → 3 with a round-3 escalation seat; a proven-trivial-fix route that replaces a re-review with a one-command proof; the pre-flight scan builds a review list (plan-marked or ruled high-risk tasks get a task review, the rest get the controller's own covering-test run and the final review) and waves (tasks with no shared file or interface run in parallel, up to three, each in its own `omp worktree add` worktree with the project's install step re-run there, merged back with `--no-ff` after their covering tests pass on the merged tree; a task that still will not merge after round 3 stops the run; waves keep `omp worktree add` when ovnfs is installed, and an ovnfs copy's branch comes back with `git fetch`); Setup creates the approved branch in this checkout instead of a worktree; resume reads each task's last ledger line, and treats a wave task as merged only when its branch has commits past BASE; the scripts directory resolves via `realpath skill://subagent-driven-development/scripts`; fix rounds resume the implementer with `write agent://<id>` (id ledgered) and full results are read at `agent://<id>`; task review scales with risk through `effort: "hi"`; the controller checks reviewer results; templates show omp's real `{ context, tasks: [{ agent, task, solutionSpace }] }` wire shape and the reviewers' structured fields; one omp paragraph for vibe mode, where a director (no `task` or `bash`) hands the whole run to one `good` worker that dispatches the seats itself. The `references/` files use upstream's names where the topic is the same but hold this fork's text (three rounds, not five); only `branch-guard.md` is upstream's own. `scripts/task-brief` carries upstream's open fix for plans titled "Phase …", which lost their header
- `skills/executing-plans/` — the description, *Why inline*, *When to Use* and the "Prefer subagent-driven-development" paragraph say the partner approved inline execution at the handoff and that SDD reviews per task only where a plan marks it; Setup creates the approved branch in this checkout; a ledger with `Wave` lines resumes under SDD. Additive omp paragraphs: in *Final Review*, the `task` tool has no `model:` field by default, so the final review goes to `sdd-final-reviewer` (its model is what the host maps that agent to), told that no task was reviewed; it also resolves the scripts directories with `realpath`, runs each script by its absolute path from the working tree, and reads full results at `agent://<id>`; one more for vibe mode, where a director hands the whole run to one `good` worker. The omp paragraphs live in `references/omp.md` and the final review in `references/final-review.md`
- `skills/requesting-code-review/` — one sentence: subagent-driven-development gives each task on its review list its own reviewer, not every task, and the whole-branch review on omp is `sdd-final-reviewer`
- `skills/using-git-worktrees/` — additive omp section: `/wt` is the user's one-line answer to the consent question (moves the session, carries WIP); when the agent creates the worktree itself it uses `omp worktree add` under `~/.omp/wt/` (the only place `omp worktree list`/`clear` manage), knows that command leaves uncommitted changes behind, and asks for `/move <path>` because `cd` never moves the tools' cwd. Also: clone-first falls back to a plain checkout without `node_modules` (no copy-on-write, or in-repo targets); setup and tests use the bash tool's `cwd` parameter until `/move`; `omp worktree clear --all` is warned against, since it force-removes every worktree, uncommitted work included; omp's bash rewrites a literal `git worktree add` into `omp worktree add` only without shell expansion; vibe mode refuses `/move` and `/wt`, so the worktree and `/move` come before `/vibe`, or every worker brief carries the absolute path. With ovnfs on `PATH`, omp's own *Separate checkouts* section overrides this section, and the skill does not restate it: an ovnfs version of it changed nothing in an A/B run
- `skills/writing-plans/` — *Execution Handoff* picks the method itself and asks for one approval of the design, the plan, the method and the workspace (a new branch in this checkout by default, which answers using-git-worktrees' consent question); *Review Marks* (and a self-review check) mark security, auth, concurrency, migration, money and destructive tasks `**Review:** per-task`; tasks that share no file or interface can run in parallel; in vibe mode both execution approaches run in one `good` worker the director briefs, not in its own session
- `skills/finishing-a-development-branch/` — in a normal repo (a branch made in this checkout), the discard path switches to the base branch before `git branch -D`, which git refuses on the checked-out branch; an additive section for ovnfs checkouts: option 1 applies the feature branch to the user's folder with `ovnfs apply --branch` and merges it there, the other options say where the branch is, and the checkout is removed only if this session opened it and it holds no uncommitted file, saved session, or commit, branch, tag or stash the folder lacks; the section also says how to bring a branch or a stash over. The saved-session check uses one starting directory, because omp's built-in `find` prints nothing, and no error, when the first of two is missing
- `README.md` — this file: rewritten for omp (install, seats, overrides, ovnfs, maintenance); upstream's multi-harness README is gone
- `tests/pi/test-pi-extension.mjs` — covers the extension's lifecycle (bootstrap on every request of every prompt, after a compaction summary, and none for subagents), the action table in `pi-tools.md`, the seat tables (names, models and levels) against `agents/*.md`, the read rule in every agent and template, omp's `todo` operations, and the `.omp-plugin/plugin.json` manifest; the package-name assertion is gone (`scripts/check-npm-package.sh` checks the published name)
- `package.json` — the npm identity: `@loneexile/omp-superpowers`, `<upstream version>-omp.<n>` versions, a `files` allowlist (the extension, `skills/`, `agents/`), `publishConfig`, `omp`/`oh-my-pi` keywords; `main` is dropped, since it pointed at the OpenCode plugin this package does not ship
- Spec and plan paths — `docs/specs/` and `docs/plans/` instead of upstream's `docs/superpowers/specs/` and `docs/superpowers/plans/`: brainstorming's *Where it goes*, writing-plans' save path and handoff lines, and the example plan paths in executing-plans, subagent-driven-development and requesting-code-review. `.superpowers/` (the SDD workspace, brainstorm companion files) is unchanged. `scripts/check-npm-package.sh` fails if a shipped file names `docs/superpowers/`
- `CHANGELOG.md`, `.github/workflows/` (CI, npm release), `scripts/check-npm-package.sh`, `tests/omp/` (try an unreleased build in a throwaway repository) — new

</details>

Everything else is upstream, unmodified.

## Maintaining the fork

<details>
<summary><b>Syncing with upstream</b></summary>

```bash
git fetch upstream --tags
git rebase -X theirs upstream/main
git push --force-with-lease origin main
```

Expect conflicts in `skills/subagent-driven-development/`, `skills/brainstorming/`, `skills/writing-plans/`, `skills/executing-plans/`, `skills/requesting-code-review/SKILL.md`, `skills/finishing-a-development-branch/SKILL.md`, `.pi/extensions/superpowers.ts`, `pi-tools.md`, `README.md`, and `package.json` whenever upstream touches them — this fork rewrites those files rather than appending to them (README.md is never a partial conflict). A sync that takes upstream's side of executing-plans or requesting-code-review brings back "review after every task" text that contradicts subagent-driven-development's review list: keep the fork's lines. In `package.json` keep the fork's identity and set `version` to `<new upstream version>-omp.1`: CI's package check fails until the version's base matches the upstream version in `.claude-plugin/plugin.json`. `agents/`, the extension's mapping paragraph, the omp blocks in `using-git-worktrees`, and the ovnfs section in `finishing-a-development-branch` are additive.

A clean rebase is not the whole sync. Upstream's edits to text this fork replaced never reach the replacement, so read upstream's diff for those files and port what still applies. The v6.4.x sync needed two: `bash scripts/...` invocations in the SDD text, and `code-reviewer.md`'s new review rules. The v7.0.1 sync took the fork's side of brainstorming and ported the retune by hand, all but its small-change gate, and deleted upstream's `skills/subagent-driven-development/references/`; from 7.1.0-omp.1 that directory is back with the fork's own text under upstream's file names, so an upstream edit there is an ordinary conflict: `-X theirs` keeps the fork's lines, and the rule change still has to be ported by hand. Upstream edits to `code-reviewer.md`'s What to Check, Calibration, severity definitions and Critical Rules now reach `sdd-final-reviewer` without porting, because it reads the file at run time. Edits to the vision-document or Declined-to-judge sections still need porting into the agent body, which carries them itself.

`-X theirs` also merges, without a conflict, whatever upstream hunks do not touch the fork's lines, so a file the fork rewrote can come out as a mix of both. In the v7.0.2 sync that happened to brainstorming (four of upstream's retune hunks in the fork's text; 7.0.2-omp.1 restored the fork's file, and 7.0.2-omp.2 ported the retune deliberately) and to `tests/brainstorm-server/server.test.js`. The other way round, a conflict in `.pi/extensions/superpowers.ts` resolves to the fork's side: v7.0.2's fix that drops the `agent_end` disarm conflicted with the fork's `willContinue` check and was lost until ported by hand. In the v7.1.0 sync the same file lost upstream's stable bootstrap timestamp, because a fork commit that a later one reverted carried the old line back. The rebase also keeps text upstream deleted wherever the fork had edited around it, so list both directions: upstream's added lines that are missing, and upstream's removed lines that are still there. After the rebase, compare each file both sides changed (`git diff --name-only <old base> <old fork head>` against the same for upstream) with the fork's last release and with upstream's new one, and decide each by hand. Upstream's `tests/sdd-helper-paths/test-sdd-helper-paths.sh` checks that the fork's rewritten SDD and executing-plans text still says to run each helper by its absolute path.

CI also runs upstream's size guard: every `SKILL.md` stays under 20,000 bytes. omp delivers a skill over 50 KB with its middle missing, so when a sync pushes one over the limit, move text into that skill's `references/`, point to it at the step that needs it, and have a fresh reader compare old and new rule by rule.

The fork changes upstream's `docs/superpowers/specs` and `docs/superpowers/plans` lines in brainstorming, writing-plans, executing-plans, subagent-driven-development and requesting-code-review. When upstream edits around one of them, `-X theirs` keeps the fork's whole conflicting hunk, so read upstream's diff of those lines and port the rest of the hunk. New upstream text naming `docs/superpowers/` fails `check-npm-package.sh` until it says `docs/specs/` or `docs/plans/`.

</details>

<details>
<summary><b>Testing a skill change</b></summary>

The quickest way to try an unreleased build is [`tests/omp/make-test-repo.sh`](tests/omp/README.md): a throwaway repository that loads it instead of the installed plugin, with no profile and no change to your settings. Use the profile method below when the two arms must share nothing.

A change to a skill's text changes agent behavior, so it ships after a live A/B on omp: the released package against the candidate, each linked into its own isolated profile (`omp --profile <p> plugin link <unpacked package>`; `omp plugin install <file>.tgz` fails with `ENOTDIR` on 18.18.1), the user's `config.yml` copied in, and memory, the advisor and auto-learn off. Profile names are lowercase. For credentials, pass an API key to each test process as `ANTHROPIC_API_KEY` (for example read from a pay-as-you-go key kept in `~/.omp/.env`) and leave the test profile's auth store empty. Don't copy OAuth logins into test profiles with `omp auth import`: a token refresh in a test profile can rotate the refresh token and sign your main profile out. omp turns each skill description into a short routing hint with a model and caches it per profile (`skill-descriptions.db`), and the wording differs between profiles; seed both profiles with the same cache, for example a copy of `~/.omp/agent/skill-descriptions.db`, so the arms see the same hints when the result depends on which skill gets picked. Decide the pass/fail rule before the runs, run the arms interleaved in fresh scratch repos (ovnfs keeps state per source path, so never reuse one), grade the results blind, and delete the profiles afterwards. The CHANGELOG entry for each behavior change gives its scenario and counts.

</details>

<details>
<summary><b>Releasing</b></summary>

1. Set `version` in `package.json`, move CHANGELOG.md's *Unreleased* entries under that version, commit, push, and wait for CI.
2. Publish a GitHub release for the tag `v<version>`; the [release workflow](.github/workflows/release.yml) publishes it to npm through Trusted Publishing, with provenance:

```bash
v=$(node -p "require('./package.json').version")
awk -v h="## [$v]" 'index($0, h) == 1 {f = 1; next} f && /^(## )?\[/ {exit} f' CHANGELOG.md > /tmp/notes.md
gh release create "v$v" --target main --title "v$v" --notes-file /tmp/notes.md
```

</details>

<details>
<summary><b>Checking a new omp version</b></summary>

Before trusting a new omp release, re-check the harness facts this fork depends on — against the **running binary**, not an npm source tree that may lag it. `~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src` routinely lags `omp --version` (a 17.4.2 tree sat beside an 18.1.17 binary while this README was written, and the isolation setting had been renamed in between). omp's own system prompt changes too: 18.18.3's speed rules made agents build fully specified behavior changes without brainstorming until the extension said those rules don't cover an approval step, so re-run a fully specified never-small request after each omp update. The fork was first verified against omp 18.4.10; its vibe-mode text and the subagent check rule were re-checked against 18.4.12; the `task.isolation` notes against 18.11.0, live on 18.12.6, and again on 18.18.3 with ovnfs; the extension's per-prompt bootstrap, the helper scripts and the ovnfs paths live on 18.18.1; and the approval rule live on 18.18.3. For 7.1.0-omp.1 the seats, the read rule, the effort cap, brainstorming, both ways of running a plan and the cleanup paths ran live on 19.8.14. To read the exact running version's source, pack it into a temp dir: `cd "$(mktemp -d)" && npm pack @oh-my-pi/pi-coding-agent@$(omp --version | cut -d/ -f2) && tar xzf *.tgz` (source under `package/src`). The live oracles are `omp config list --json` (every setting and its default), the `task` tool's own description in a session (agent roster, item fields), a `session_init.resolvedModel` line in a subagent transcript (what actually resolved), the docs at `omp read omp://`, and `grep -a` on the binary for an exact string when you need to know whether a code path exists.

</details>

## License

MIT, inherited from upstream. Not affiliated with obra / Prime Radiant.
