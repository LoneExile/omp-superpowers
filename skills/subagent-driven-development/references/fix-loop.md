# The Fix Loop

Part of superpowers:subagent-driven-development. Read it when a review has
findings, before the first round.

Before the loop starts, three routes leave it immediately:

- Record Minor findings in the progress ledger as you go
  (`Task <N>: minor (deferred): <one-liner>`), and point the final
  whole-branch review at that list so it can triage which must be fixed
  before merge. A roll-up nobody reads is a silent discard. Minor findings
  never enter the loop.
- A finding labeled plan-mandated — or any finding that conflicts with
  what the plan's text requires — is yours to rule on: weigh the finding
  against the plan text, decide with the spec as the binding authority, and
  ledger the ruling before you act on it. Do not dismiss the finding because
  the plan mandates it, and do not dispatch a fix that contradicts the plan
  without a recorded ruling.
- **A proven trivial fix.** When the reviewer supplied the exact
  replacement (a JSON tag, a regex, a struct field, a constant) AND you can
  prove the property directly — a throwaway script, `cat -A`, a marshal
  check, the one covering test — apply it yourself, run that proof, commit,
  and ledger `Task <N>: applied <finding> — proof: <what you ran>`. The
  proof replaces the re-review round; a re-read of a one-line change is
  weaker evidence than executing it. Anything you cannot prove in one
  command enters the loop.

Everything else enters the loop. A fix round is one fix dispatch plus one
scoped re-review. **Three rounds maximum per task** — a real session's
worst task spent four re-reviews and a fourth round on one task, ~100
minutes, and converged on adjudication anyway.

**Rounds 1-2 — resume the original implementer.** Send it the open findings
verbatim. Its context is intact: it knows the task, the code, and its own
choices. On omp, that is a message to the idle agent — `write agent://<id>`
with the findings, using the id from the ledger's `dispatched` line exactly as
the task result reported it. `Delivered to <id>.` and `Queued for <id> (was
parked; revived).` are both resumes
(`skill://subagent-driven-development/implementer-prompt.md`); the agent's next result
arrives later, as a notice, like the first.
If your harness cannot send another message to a live subagent —
on omp, only if that write returns an error — dispatch a fresh
`sdd-implementer` carrying the brief path, the report-file path, and the
findings — the report file is the persistent memory either way.

**Round 3 — escalate:** dispatch a fresh `sdd-escalation-implementer` with
the brief path, the report-file path, the open findings, and this framing: "A
prior implementer attempted this task [N] times; you own it now. Read the
report file for what was tried." A loop that survives two resumes usually
means the implementer cannot see its own problem — fresh eyes and a
capability bump in one move. The bump is whatever this host maps the
escalation seat to: with the shipped defaults, a stronger model at deeper
reasoning (opus-5-6 at `max` over sonnet-5-6 at `medium`); a host that maps
both seats to one model gets deeper reasoning only, and the fresh context
does the rest.

**Every round, either way:** the implementer fixes, re-runs the tests
covering the amended code, appends its fix report to the same report file,
and returns the short contract. Before re-dispatching the reviewer, confirm
the fix report contains the covering tests, the command run, and the
output; dispatch the re-review once all three are present. Name the
covering test files in the fix message — a one-line fix does not need the
whole suite.

**The re-review is scoped.** Run `bash scripts/review-package PLAN_FILE FIX_BASE HEAD`
by its absolute path, from the working tree you're executing in, where
FIX_BASE is the head the previous review saw, as a commit SHA (for a
wave task, its branch tip then: `git rev-parse sdd/<plan>/task-<N>`; never
the branch name, which moves with the fix), and dispatch
`sdd-rereviewer` with `skill://subagent-driven-development/re-review-prompt.md`: the
findings list, the brief, the report file, and the printed diff path. It
has no bash, edit, or file-write tool and a four-call working budget plus its
`yield`. It yields
`finding_verdicts[]` (ADDRESSED / NOT_ADDRESSED with file:line),
`new_breakage[]` for the fix diff only, `out_of_scope[]`, and
`round_verdict`. New Critical/Important entries in `new_breakage` join the
open findings list. `out_of_scope` goes to the ledger as deferred minors —
it never extends the loop. Check the result against
`skill://subagent-driven-development/references/review-results.md`
before you act on it.

The re-reviewer cannot run tests. Where its evidence names a focused test it
would run, run that test yourself before you accept `all_addressed`; a
failing run reopens that finding as NOT_ADDRESSED and counts as an open
finding of this round.

**After each round,** append to the ledger:
`Task <N>: fix round <R>/3 (<X> addressed, <Y> open — <finding one-liners>; commits <a7>..<b7>)`

Outside the proven-trivial route above, never fix findings yourself in the
controller session — your context stays clean for coordination, and an
unproven controller fix skips review.

**The breaker.** When round 3's re-review still leaves findings open, stop
dispatching. Adjudicate each open finding yourself — you hold the plan and
the cross-task context the reviewer lacks:

- **The reviewer is wrong, or the point is contestable:** park it —
  `Task <N>: parked — <finding> — Ruling: <why the code stands> — <cost if wrong>`. The final
  review sees both sides.
- **Real, but nothing downstream builds on it:** park it the same way, with
  a ruling that says it's real and deferred.
- **Real and load-bearing** — a later task builds on it, or it reveals a
  plan defect: rule on the smallest change that unblocks the dependent work,
  ledger it as `Task <N>: Ruling: <finding> — <what you decided and why> — <cost if wrong>`,
  and carry it into the next task's dispatch. Parking a structural failure
  silently lets every dependent task build on it. Stop only when the defect
  leaves every path forward a guess.

Adjudicate only at the cap. Adjudicating earlier to end a loop is
pre-judging with a different name. Every adjudication is a ledger entry —
a silent discard is forbidden.
