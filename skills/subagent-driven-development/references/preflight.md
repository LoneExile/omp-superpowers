# Pre-Flight: Scan, Review List, Waves

Part of superpowers:subagent-driven-development. Read it in Setup, before
you dispatch Task 1.

If your human partner told you to go on although baseline tests fail, ledger
`Baseline: fails <tests>`. Those never count as this run's failures, in a
task, a wave or the final review.

Before dispatching Task 1, scan the plan once for conflicts, writing down
what you checked as you check it:

- tasks that contradict each other or the plan's Global Constraints
- anything the plan explicitly mandates that the review rubric treats as a
  defect (a test that asserts nothing, verbatim duplication of a logic block)

The scan's output is a table, not a verdict. One row for every pair of tasks
that share a file or an interface: the two tasks, what one produces against
what the other consumes, and what you found. One row for every task: whether
its own text agrees with itself — the tests it specifies against the code it
specifies, the files it creates against the files it later touches. "The scan
is clean" without those rows is not a scan you ran.

Write the table to the ledger. Rule on everything you find before execution
begins — each finding against the plan text that mandates it — and record
each ruling in the ledger. If the scan is clean, proceed without comment.
Rule on each conflict it surfaces — the spec is the binding authority, the
plan is its argument — and record the ruling beside its row. Clean or not,
the same table then gives you the two ledger blocks below; write both before
the first dispatch. The review loop remains the net for conflicts that only
emerge from implementation.

**Several small tasks of one kind?** First
`read skill://subagent-driven-development/references/batching.md`.

**The review list.** A task gets its own task review when the plan marks it
`**Review:** per-task`, or when you rule it high-risk: security or
authentication, concurrency, a data migration or persisted format, money, a
destructive operation, or an interface two or more later tasks consume. A
batch counts as one task. Ledger one line per task, `Task <N>:
review per-task — <class>` or `Task <N>: review at final`. The final
whole-branch review does the task review's work for every `review at final`
task.

**The waves.** Tasks with no row between them in the scan table (no shared
file, no shared interface), whose `Consumes` all come from earlier waves,
form one wave: take them in plan order, at most three to a wave. A task that
consumes another's interface waits for the wave that produces it. Files
every task tends to touch (a lockfile, a manifest, a CHANGELOG, an index or
barrel file) count as shared, and so does anything the tests hold at run
time (a fixed port, a database, a cache directory). Ledger
`Wave <K>: tasks <N>, <N>, <N>` for each wave, then start Wave 1. A plan that
is one long chain gets one task per wave and runs in sequence, and so does
every plan whose checkout has uncommitted changes to tracked files
(`git status --porcelain --untracked-files=no` not empty): a merge needs
them committed or stashed. Untracked files keep waves on, but git refuses
to start a merge that would overwrite one
(`skill://subagent-driven-development/references/waves.md`).
