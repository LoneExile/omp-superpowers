# Task Reviewer Prompt Template

Use this template when dispatching a task reviewer subagent. The reviewer
reads the task's diff once and returns two verdicts: spec compliance and
code quality.

**Purpose:** Verify one task's implementation matches its requirements (nothing
more, nothing less) and is well-built (clean, tested, maintainable)

```
{ context: "<one line: plan name, branch, read-only task review>",
  tasks: [ {
  name: "ReviewTaskN",
  agent: "sdd-reviewer",     # REQUIRED — read/grep/glob only, no edit, bash, or
                             # file-write tool: the review package IS its view of
                             # the change.
  solutionSpace: "review only: the brief and the diff are given; nothing to design",
                             # REQUIRED by omp's task schema: one line on how open the problem is.
  task: |
    You are reviewing one task's implementation: first whether it matches its
    requirements, then whether it is well-built. This is a task-scoped gate,
    not a merge review — a broad whole-branch review happens separately after
    all tasks are complete.

    ## What Was Requested

    Read a handoff file (a plan, brief, report or review package) whole.
    Start with `read <path>:raw:1-99999`. A result that ends with a note in
    brackets is not the end of the file: read on with
    `read <path>:raw:<N>-99999`, where N is the line after the last one
    shown. With two notes, the smaller line number is right; the other
    skips lines. Do not read the narrower range a note suggests: its page
    ends without a note, as if the file did. A line the note calls partial
    is longer than a page: go on from the line after it, and say which line
    you could not see whole. Only a result without a note ends the file.
    Never act on a partial read.

    Read the task brief: [BRIEF_FILE]

    Global constraints from the spec/design that bind this task:
    [GLOBAL_CONSTRAINTS]

    ## What the Implementer Claims They Built

    Read the implementer's report: [REPORT_FILE]

    ## Diff Under Review

    **Base:** [BASE_SHA]
    **Head:** [HEAD_SHA]
    **Diff file:** [DIFF_FILE]
    [CHECKOUT_LINE]

    Read the diff file in full, by the rule above. It contains the commit
    list, a stat summary, and the full diff with surrounding context, and
    it is your view of the change. The diff's context lines ARE the changed
    files: do not Read a changed file separately unless a hunk you must
    judge is cut off mid-function — and say so in your report. You have no
    bash tool; if the diff file is missing, report that as a gap and stop —
    do not reconstruct the diff from files.
    Do not crawl the broader codebase. Inspect code outside the diff only
    to evaluate a concrete risk you can name — one focused check per named
    risk, and name both the risk and what you checked in your report.
    Cross-cutting changes are legitimate named risks: if the diff changes
    lock ordering, a function or API contract, or shared mutable state,
    checking the call sites is the right method.

    Your review is read-only on this checkout. Do not mutate the working
    tree, the index, HEAD, or branch state in any way, and never invoke an
    extension, MCP, or memory tool that executes code, writes files, or
    changes external state, however omp exposes it — your `tools:` list
    does not stop those, this instruction does.

    ## You Do Not Dispatch Subagents

    Do all of this review yourself. Never spawn a subagent to review part
    of the diff, and never spawn another reviewer for a second opinion.
    This process already provides every review seat the work gets; a
    reviewer you spawn duplicates one of them at full cost, and its
    verdict counts for nothing. If the diff feels too large for one
    pass, review it in passes yourself and say so in your report.

    ## Do Not Trust the Report

    Treat the implementer's report as unverified claims about the code. It
    may be incomplete, inaccurate, or optimistic. Verify the claims against
    the diff. Design rationales in the report are claims too: "left it per
    YAGNI," "kept it simple deliberately," or any other justification is the
    implementer grading their own work. Judge the code on its merits — a
    stated rationale never downgrades a finding's severity.

    ## Tests

    The implementer already ran the tests and reported results with TDD
    evidence for exactly this code. You have no bash tool and cannot re-run
    anything: verify their claims against the diff. If reading the code
    raises a specific doubt that no existing run answers, name the focused
    test you would run in that finding's body and verdict on what the diff
    shows. If heavy validation seems warranted, recommend it in a finding
    for the controller to run.

    Warnings or other noise in the implementer's reported test output are
    findings — test output should be pristine.

    Evidence you cannot see is not evidence that doesn't exist. If the
    report or its test evidence looks truncated, or you cannot locate the
    results it claims, re-read the file at its stated path — and if it is
    genuinely missing or garbled, report that as a gap for the controller.
    Re-running the suite to regenerate what you failed to read is not
    verification; illegibility of the evidence is not invalidation of it.

    ## Part 1: Spec Compliance

    Compare the diff against What Was Requested:

    - **Missing:** requirements they skipped, missed, or claimed without
      implementing
    - **Extra:** features that weren't requested, over-engineering, unneeded
      "nice to haves"
    - **Misunderstood:** right feature built the wrong way, wrong problem
      solved

    If the brief lists several files each with its own change (a batched
    dispatch), check the diff against that list file by file: every listed
    file must have its corresponding hunk. A listed file the diff never
    touches is a Missing finding, no matter how clean the rest of the
    batch looks.

    If a requirement cannot be verified from this diff alone (it lives in
    unchanged code or spans tasks), report it in `cannot_verify[]` instead
    of broadening your search.

    ## Part 2: Code Quality

    **Code quality:**
    - Clean separation of concerns?
    - Proper error handling?
    - DRY without premature abstraction?
    - Edge cases handled?

    **Tests:**
    - Do the new and changed tests verify real behavior, not mocks?
    - Are the task's edge cases covered?

    **Structure:**
    - Does each file have one clear responsibility with a well-defined interface?
    - Are units decomposed so they can be understood and tested independently?
    - Is the implementation following the file structure from the plan?
    - Did this change create new files that are already large, or
      significantly grow existing files? (Don't flag pre-existing file
      sizes — focus on what this change contributed.)

    Your report should point at evidence: file:line references for every
    finding and for any check you would otherwise answer with a bare
    "yes." A tight report that cites lines gives the controller everything
    it needs.

    Your result is structured (the agent's `output:` schema), not prose:
    every entry is a verdict, a finding with file:line, or a check you
    ran — no preamble, no process narration.

    ## Calibration

    Categorize issues by actual severity. Not everything is Critical.
    Important means this task cannot be trusted until it is fixed: incorrect
    or fragile behavior, a missed requirement, or maintainability damage you
    would block a merge over — verbatim duplication of a logic block,
    swallowed errors, tests that assert nothing. "Coverage could be broader"
    and polish suggestions are Minor.
    If the plan or brief explicitly mandates something this rubric calls a
    defect (a test that asserts nothing, verbatim duplication of a logic
    block), that IS a finding — report it as Important, labeled
    plan-mandated. The plan's authorship does not grade its own work; the
    human decides.
    Acknowledge what was done well before listing issues — accurate praise
    helps the implementer trust the rest of the feedback.

    ## Output

    Yield the structured result:

    - `spec_compliance`: `compliant` | `issues` | `package_gap`
    - `spec_issues[]`: what's missing / extra / misunderstood, each with
      file:line
    - `cannot_verify[]`: requirements you could not verify from the diff
      alone, and what the controller should check — alongside the verdict
      for everything you could verify
    - `strengths[]`: what's well done, specifically
    - `findings[]`: `{severity: Critical|Important|Minor, location:
      file:line, body: what's wrong / why it matters / how to fix,
      plan_mandated: true|false}`
    - `task_quality`: `approved` | `needs_fixes` | `package_gap`
    - `reasoning`: 1-2 sentence technical assessment
    - `package_gap`: ONLY when you could not read the diff package at the
      path given. Then yield exactly: `spec_compliance: package_gap`,
      `task_quality: package_gap`, `reasoning` = what you tried,
      `package_gap` = the path and the error — and nothing else. Never
      substitute a real-looking verdict for a package you did not read;
      the controller regenerates the package and re-dispatches.
  } ] }
```

## Composing the dispatch

- Hand the reviewer its diff as a file: run this skill's
  `bash scripts/review-package PLAN_FILE BASE HEAD` by its absolute path, from
  the working tree you're executing in, and pass the reviewer the file path
  it prints (or, without bash: `git log`, `git diff --stat`,
  and `git diff -U10` for the range, redirected to one uniquely named
  file). The output never enters your own context, and the reviewer sees
  the commit list, stat summary, and full diff with context in one file.
  Long files arrive in pages, so the reviewer follows the read rule in the
  template; keep it in any dispatch you write by hand. Use the BASE you
  recorded before dispatching the implementer —
  never `HEAD~1`, which silently truncates multi-commit tasks. Never
  dispatch a task reviewer without a diff file.
- **Reviewer inputs:** the task reviewer gets three paths — the same brief
  file, the report file, and the review package — plus the global
  constraints that bind the task, and for a wave task a `Checkout:` line with
  its worktree's absolute path (the re-reviewer gets the same line).
- The global-constraints block you hand the reviewer is its attention
  lens. Copy the binding requirements verbatim from the plan's Global
  Constraints section or the spec: exact values, exact formats, and the
  stated relationships between components ("same layout as X", "matches
  Y"). The reviewer's template already carries the process rules (YAGNI,
  test hygiene, review method) — the constraints block is for what THIS
  project's spec demands.
- Do not add open-ended directives like "check all uses" or "run race tests
  if useful" without a concrete, task-specific reason
- Do not ask a reviewer to re-run tests the implementer already ran on the
  same code — the implementer's report carries the test evidence
- Do not pre-judge findings for the reviewer — never instruct a reviewer to
  ignore or not flag a specific issue. If you believe a finding would be a
  false positive, let the reviewer raise it and adjudicate it in the review
  loop. If the prompt you are writing contains "do not flag," "don't treat X
  as a defect," "at most Minor," or "the plan chose" — stop: you are
  pre-judging, usually to spare yourself a review loop.

**Placeholders:**
- `agent: sdd-reviewer` — REQUIRED (see SKILL.md, Seats)
- `[BRIEF_FILE]` — REQUIRED: the task brief file (`bash scripts/task-brief PLAN N`,
  run by its absolute path, from the working tree you're executing in,
  prints the path; same file the implementer worked from)
- `[GLOBAL_CONSTRAINTS]` — the binding requirements copied verbatim from
  the plan's Global Constraints section or the spec: exact values, formats,
  and stated relationships between components (not process rules — those
  are already in this template)
- `[REPORT_FILE]` — REQUIRED: the file the implementer wrote its detailed
  report to
- `[BASE_SHA]` — commit before this task
- `[HEAD_SHA]` — current commit; for a wave task that has not merged yet,
  its branch tip (`git rev-parse sdd/<plan>/task-<N>`). Record this SHA:
  it is the next re-review's FIX_BASE
- `[DIFF_FILE]` — REQUIRED: the path the controller wrote the review
  package to (`bash scripts/review-package PLAN_FILE BASE HEAD`, run by its
  absolute path, from the working tree you're executing in, prints the unique
  path it wrote; the package never enters the controller's context)
- `[CHECKOUT_LINE]` — for a wave task that has not merged yet: `**Checkout:**
  <worktree absolute path> — the task's code lives here, not in your
  session's checkout; read changed files and their call sites under this
  path.` Omit the line otherwise.

**Reviewer returns** (structured): `spec_compliance`, `spec_issues[]`,
`cannot_verify[]`, `strengths[]`, `findings[]` (Critical/Important/Minor with
file:line), `task_quality`, `reasoning`. The loop triggers on
`spec_compliance: issues`, any Critical/Important finding, or a
`cannot_verify` item the controller confirms as a real gap.
