# Seats, Models and Levels

Part of superpowers:subagent-driven-development. Read it when a seat, a
model or a thinking level is in question: a host without the shipped models,
an override, a seat that ran on the wrong model, what a reviewer can reach,
or a task that needs the strongest seat.

## Why only the SDD agents

This fork ships five SDD agents (`agents/sdd-*.md`); they appear in the
`task` tool's own roster. The bundled `task` and
`reviewer` agents are the wrong seats, and not because of their model — the
SDD seats fall back to `@task` / `@slow` themselves. The SDD agents carry
what the loop depends on: a `tools:` list sized to the seat (no `task` tool,
so they cannot dispatch subagents at all), an `output:` schema the
controller reads field by field (the two reviewer seats set `structured:
true`, so omp keeps it while `task.structured` is at its default, `off`),
and the report-file and status contract in
the agent's own definition. The bundled `task` agent has no tool limit,
may spawn subagents (`spawns: "*"`), has no output schema, and knows
nothing of the report file or the status line. The bundled `reviewer` has
`bash`, may spawn `scout`, and yields its own schema (`overall_correctness`,
P0-P3 `findings`) that the fix loop cannot read. (History: in a real
157-subagent session both ran on the slowest tier over the widest tool set,
which is where most of the wall-clock went.)

## Models and levels

The shipped defaults are Anthropic (sonnet for the per-task seats, opus for
the two seats that run once per plan or once per stuck task). The tiers are
a **thinking ladder** as much as a model ladder: escalation and the final
review run at `max`, re-reviews drop to `low`. The table in
SKILL.md holds the shipped defaults — an agent's `description:` says what
the seat does and never names a model or level, because hosts override them
and such a claim goes stale.

**The controller's level caps every seat.** omp never lets a subagent think
harder than the session that spawned it, so a seat runs at the level in the
table only when `task.capEffortAtParent` is `false` or your own level is at
least that high. The cap also lowers a level set by an override and
`effort: "hi"`. Check once, before Task 1, with
`omp config get task.capEffortAtParent`. If it prints `true`, every seat above
your level runs at yours: at `high` that is the two `max` seats, below `high`
the task reviewer too. Ledger which seats are capped, and say so in your final
message. The setting covers every subagent on the host, so changing
it is your human partner's decision.

**The fallback entry.** Each agent's `model:` is an ordered list — the pin, the
5-5 model at the same level for an omp whose catalog lacks the 5-6 models,
then a role alias — and omp takes the first entry it knows and whose
provider has credentials. Measured on omp 18.4.10 with a seat pinned to a provider that
has none: a single-entry list silently ran the seat on the *controller's*
model, while the two-entry list ran it on the host's `modelRoles.task` model
at that role's own level. So the pin wins wherever you have its credentials,
and `@task` / `@slow` (your `modelRoles.task` / `modelRoles.slow`) catch a host
that lacks them. An unset `@task` drops out of the list and the seat behaves
as a single pin; an unset `@slow` expands to omp's built-in strong-model
ranking. The list is also the seat's runtime retry chain: on a retryable
error (a rate or usage limit) omp moves to the next entry, gated by
`retry.modelFallback` (default on); it does not switch on a context overflow.
To see which model a seat actually ran on, read `resolvedModel` in its
transcript (`session_init`) or turn on `task.showResolvedModelBadge` (off by
default).

**Per-host override, no file edits:** `task.agentModelOverrides` in
`~/.omp/agent/config.yml` (or the `/agents` dashboard) beats the agent file's
`model:` line and applies on the next dispatch. A bare model keeps the
agent's `thinkingLevel:`; an explicit `:level` on the override replaces it.
Example — every seat on a flat-rate model, mapped onto that model's own
ladder:

```yaml
task:
  agentModelOverrides:
    sdd-implementer: opencode-go/deepseek-v4.1-flash:high
    sdd-reviewer: opencode-go/deepseek-v4.1-flash:high
    sdd-rereviewer: opencode-go/deepseek-v4.1-flash:low
    sdd-escalation-implementer: opencode-go/deepseek-v4.1-flash:max
    sdd-final-reviewer: opencode-go/deepseek-v4.1-flash:max
```

An override replaces the agent's whole `model:` list, fallback included. To
keep a fallback, append it to the override (comma-separated):
`opencode-go/deepseek-v4.1-flash:high,@task`.

Use the exact catalog id and only levels that model offers (`omp models ls
<provider>`): an unsupported level is silently clamped to the nearest valid
one, which collapses the ladder without an error. Ids get renamed across
catalog refreshes; when a seat's speed or quality shifts overnight, read
`session_init.resolvedModel` in its transcript before blaming the plan.
(Discovery-only ids accept `:level` in config and overrides but not on the
`--model` CLI flag.)

Every `task` item also carries a one-line `solutionSpace`: omp's wire schema
requires it (a missing one is tolerated, but the item is malformed). It says
how open the seat's problem is; each template shows one for its seat — adjust
it to the task instead of copying it blindly.

## What a reviewer's `tools:` list enforces

A `tools:` list restricts
built-in tools only. `sdd-reviewer` (`read`, `grep`, `glob`) gets no
`bash`, `edit`, or file-writing tool. Everything else still attaches: every
subagent that omp itself has not restricted (only its internal
commit-message, compression, and security sessions are) also gets the
host's extension tools and MCP tools. From omp 19.1.0 they arrive as
ordinary tools, or as commands run through `bash` in a seat that has it;
before 19.1.0 they were `xd://` devices reached through a device-only `write`
that refuses filesystem paths (read in 19.2.1's `task/executor.ts`: a
subagent loses MCP and extension tools only when omp restricts its tool
names, which agent frontmatter cannot do). A memory host's `recall`,
`retain`, and `reflect` (`memory_edit` on mnemopi) may attach too.
Measured on a hindsight host on omp 18.4.10, omp activated only the ones
the agent's `tools:` list named: a `read, grep, glob` seat had no top-level
`recall` and no `xd://recall` device, while a seat that listed `recall` had
it top-level (`memory_edit` takes the same path; not run). omp 19.2.1's
source adds all three to every subagent's tool list on a hindsight or
mnemopi host, yet a live 19.2.1 `sdd-reviewer` run on a hindsight host had
none of them; treat them as possibly present. A live probe on 18.4.10 had `sdd-reviewer`
run a shell command through `write xd://mcp__context_mode_ctx_execute`. So
"read-only" is enforced by the prompt, not by the harness: the three
reviewer agents are told never to invoke an extension or MCP tool, however
omp exposes it, that executes code, writes files, or changes external
state, nor a memory tool that writes (`retain`, `memory_edit`) should one
ever be present. If a reviewer's transcript ever shows one, say so in the
ledger and re-dispatch that review.

## Which seat for which work

**Turn count beats token price.** Wall-clock and context cost scale with how
many turns a subagent takes, and the cheapest models routinely take 2-3× the
turns on multi-step work — costing more overall. Keep a mid-tier model as the
floor for the reviewers and for implementers working from prose descriptions.
When a task's plan text contains the complete code to write, the
implementation is transcription plus testing, and a cheaper tier does it; so
does a single-file mechanical fix. Express any of that through
`task.agentModelOverrides`, per seat, onto the model's own ladder (above) —
never by editing an agent file. Re-reviews are verdict-only work over a small
diff — `low` reasoning is correct for them, not a compromise.

**Scale the task review to the diff's risk.** Every task on the review list
is there for its risk class (`skill://subagent-driven-development/references/preflight.md`) or a
trouble signal (`skill://subagent-driven-development/references/handling-reports.md`), so its reviewer needs the deepest
reasoning the seat has. When `task.enableEffort` is on (it is off by
default — `omp config get task.enableEffort`), dispatch that reviewer with
`effort: "hi"`: that selects the resolved model's top thinking level,
capped by `task.maxEffort`. Either way, name each listed task's class in the
final review dispatch.

**Escalation (fix round 3):** the implementer that got stuck cannot see its
own problem. Dispatch a FRESH `sdd-escalation-implementer` with the
round-3 framing in `skill://subagent-driven-development/references/fix-loop.md`. The shipped seat already runs at its model's top level, so
`effort` adds nothing to it; if a host override lowers the seat,
`effort: "hi"` (only when `task.enableEffort` is on; the accepted values are
`"lo"`, `"med"`, `"hi"`) raises it again.

**Override, never omit.** If a task genuinely needs the strongest tier for
its first implementation (design judgment across many files), say so in
the ledger as a ruling and dispatch `sdd-escalation-implementer` for it,
telling it in the dispatch that this is a first implementation: there is no
report file yet and there are no findings, so it starts from the brief. The
default remains `sdd-implementer`. Never reach for the bundled `task`
agent for an SDD seat — it has none of the seat's tool limits, output
contract, or no-subagent rule.
