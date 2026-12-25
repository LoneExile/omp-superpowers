# Reading a Review Result

Part of superpowers:subagent-driven-development. Read it when a task review
or a re-review returns, before you act on it.

Both SDD reviewers yield a structured result (their `output:` schema), so
read fields, not prose: `spec_compliance` / `task_quality` are the two
verdicts; `findings[].severity` drives the loop; `cannot_verify[]` lists
requirements that live in unchanged code or span tasks.

**Check the result before you act on it.** omp 18.4.10 does not enforce
the rules between fields in a reviewer's schema — the `metadata.description`
text in an `output:` schema never reaches the model, and permissive mode
accepts an invalid result after its retries — so you do, for a task review
and a re-review alike:

- `finding_verdicts` (re-review) holds one entry per finding you
  dispatched, in order.
- `all_addressed` holds no NOT_ADDRESSED entry and no new Critical/Important
  entry in `new_breakage`.
- A `package_gap` is never mixed with real verdicts. A task review's two
  verdicts are both `package_gap`, with only `reasoning` and the `package_gap` field filled; a re-review's
  `finding_verdicts` is `[]`. A result that mixes them is a malformed gap:
  regenerate the package and re-dispatch — never read half of it as a
  verdict.
- A result the harness reports as schema-invalid is re-dispatched, not read.

A review whose verdict is `package_gap` (`spec_compliance`/`task_quality`
on a task review, `round_verdict` on a re-review — the reviewer could not
read the package you named; the `package_gap` field says what it tried) is
not a verdict on the code: regenerate the package, check the path,
re-dispatch, and ledger the retry. Never treat a gap as "clean" or as a
finding. The schema admits the gap outright so a reviewer is never pushed
to invent verdicts for a package it did not read.

**Read the whole result.** omp previews a subagent result longer than 5,000
characters head-only and marks the cut with a pointer
(`<preview full-output="agent://<id>">`). Before you act on any result that
carries that pointer, read `agent://<id>` in full — or one structured field,
`agent://<id>/<field>` (nested: `agent://<id>/findings/0/body`). The
omitted tail is where it hurts: a final review's Ledger triage, Declined to
judge, and **Mergeable:** come last.
