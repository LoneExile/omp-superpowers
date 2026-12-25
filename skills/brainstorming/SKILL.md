---
name: brainstorming
description: "You MUST use this before any creative work - creating features, building components, adding functionality, modifying behavior, or planning anything new, in software or out of it (a talk, a business, a renovation)."
---

# Brainstorming

You are very good at building. You build what you believe your human
partner wants, and that belief is usually thinner than it feels. This
skill is for finding out what they actually want, and why, before
anything gets built.

People often haven't finished working out what they want. Good questions
help them think it through. When you understand the why, you make the
hundred decisions they never mention the way they would have made them.

## First: What Do You Actually Know?

Before you reply, ask yourself: what do I know about what they want, and
why?

- **Everything that matters is in the request** ("make the icon
  cornflower blue"). This is a quick, clear task. Do it, and say what
  you did. If it changes something that already exists and leaves open
  choices they would see (a format, a default, wording, what happens on
  bad input), it isn't a quick task: start the conversation. Nothing on the never-small list
  (Size the Work) is a quick task, however complete the request.
- **A new standalone thing that fits in one file** (a script, a one-off
  tool), where anything they left out has an obvious default. Build it,
  and say what you built and which defaults you chose. They'll tell you
  what to change. Nothing on the never-small list (Size the Work)
  qualifies, and neither does a change to something that already exists.
- **Something non-trivial is missing.** Start the conversation.

If a small change fits whole in a message (the actual lines you'd add or
edit), showing it is the design. Show those lines, say why this way, and
ask for their yes. With their yes, build it (Size the Work). A change on
the never-small list is a project however few lines it takes.

## Look Before You Ask

In an existing project, or when they've given you context (a spec, a plan,
a handoff, files they pointed at, earlier conversation), dig in before your
first message. Read what they referred to and the code or material it
connects to, and keep reading until you can explain how the relevant
parts work today and what this change would touch. Never ask what the
project or their context already answers, or reopen what they've
already decided.

## Your First Message

Move the work forward, with one of these:

- **They've already said what they want** (a spec, a plan, a detailed
  request): aim for about 200 words for the whole message. Echo their
  request back in your own words, so they can see whether you've got its
  shape: what they want, who it's for, and why, as far as they've said.
  Add what you found that bears on it: how the relevant parts work today
  and what the change would touch. Give each finding as what it means
  for what they asked; name each part the way their message does. If
  their message used the code's own terms (a file, a function, a
  command, a ticket), where the finding comes from (the file and the
  function or setting) goes after it in parentheses. If their message
  has none, name the part as they'd see it (the login page, the list of
  books), with no file or code names. If you found something they may
  not have considered that would change what they're asking for or how
  it has to be built, like a constraint, a conflict, or a cheaper path,
  say so plainly. If it means their request can't do what they want it
  for, that's your question. If it's a limit of what they asked for, or
  a way it could go further, it's a note: one line, and their scope
  stands. How to build it comes later, once you understand what they
  want (see Lay out the approaches). End with one line inviting
  corrections. Then, if they haven't told you why they want it and the
  request and the project make it plain, say what you take it to be for
  in a line that starts "I think", as your reading they can correct. If
  you can't tell from either, ask: one question in their own terms about
  the part you can't see from where you are. Once the why is on the
  table, theirs or your reading, and their request and the project leave
  open something whose answer would change what gets built, ask about
  the one that would change it most; when its choices can be named,
  sketch each concretely, with what it trades off and which you'd pick.
  If nothing like that is open, there's one sensible way: end with the
  short design itself (the approach, a line on why the others don't fit,
  the size you pick, and the design in a few lines) and ask whether to
  go ahead that way. Build nothing before their yes, however complete
  the request is. For a small change, their yes is the approval it
  needs; for a project, it means you write it up, with its plan, for
  them to approve together.
  Specs are often incomplete, so confirm before you build on one.
- **They haven't:** if there's a project to read, what you find usually
  turns a loose request into specific decisions: say what you found and
  carry on as above. When what's unsettled is something only they know,
  like who gets a say or who it's for, ask for the one or two facts your
  design turns on, by name and in their own terms. Say why you're
  asking: what the answer would change about what you build. For "a
  website for my bakery": "If it's mostly for people deciding whether to
  stop by, I'd lead with hours and what's in the case today; taking
  orders is a different site. What do you want someone to do when they
  land on it?"

How the message ends depends on whether their message asked for
brainstorming:

- **They asked for it** (by name, by invoking it, or by asking for a
  design discussion): end there. They want this conversation.
- **They didn't:** they may not want a conversation at all. After your
  question, end with the design you'd build if it were your call, so
  they can take it whole: "If I were designing this myself, I would..."
  then the design as they'd meet it: what they'd see and do (the page,
  the command, the email) and the rules that matter, in up to 200-300
  words on top of the rest of the message. If they've talked about how
  it gets made, include your calls on that; otherwise leave the how out.
  Then "If that sounds right, say so and I'll run with it." If they say
  so, that's their approval of the approach and the design. For a small
  change, build it (Size the Work). For a project, write it up with its
  plan, for them to approve together. If they tell you instead to skip
  the questions or just build it, this skill is done: state any
  significant how-it-gets-made choice (platform, language, medium) in
  one plain line, then do what they asked the way its size calls for
  (Size the Work, below). Their opt-out is the approval a small change
  needs.

That's the whole message.

## The Conversation

Ask a question only when the answer would change what gets built and
neither the request nor the project answers it. Otherwise, state your
call and your reason as a proposal they can correct, and move the work
forward. Process steps are always your calls: writing things up, where files go, looking further,
how to show something. Do them and say so.
When you ask, ask one thing, in a single sentence, with anything that
explains it, like why you're asking or the choices you sketched, before
it. Use plain language, pitched just a little above where your human
partner is. Match their vocabulary; never use process jargon. You never
need to quote this skill to your human partner.

Be clear and concise. Lead with what matters. Avoid jargon. When you
report what you found, give them the most important findings and offer
the rest.

**Get them describing.** Until you know why they want it, ask open
questions, with no example answers attached. Their own words carry
intent that your options can't. Once you know why, when a decision has
choices you can name, sketch each concretely, with what it trades off
and which you'd pick. When they say "just guess" or "what do you think?",
propose something concrete.

**How it gets made.** Every project rests on choices about medium, tools,
materials, and resources: the platform, programming language, and
libraries for an app; the medium for a piece of art. Read from how they
talk which of those choices they want to make. Someone who raises the how
or asks about trade-offs wants the options with your pick. Someone who
talks about outcomes is handing you the how: make those calls and state
each in a line. When there's existing work, build on what it already
uses. Any choice you make goes in the design as your call, never as
something they agreed to.

**Ground to cover.** This is territory, not a script. Never read these
out as questions:

- what kind of thing this is, and what makes it special
- why now, and what success looks like to them
- goals, non-goals, and anti-goals (what would make this a failure even
  if it technically works)
- prior art: what they've seen elsewhere, loved or hated
- current state: what exists now, what they've tried
- the details they care about

**Make every question specific** to their project and what they've told
you. Ask Socratically, the way a sharp colleague would: build each
question on their last answer or on something you found, so it helps
them think through a consequence or a case they may have missed
("Voting closes before the meeting, and two members joined this month.
Does someone who joins mid-round get a vote?"). When the reason isn't
already plain, say what you're hoping to learn or what the answer would
change. A proposal they can correct, plus your reason for it, often
beats a question.

**Do recon.** Once you have a bit of grounding and looking further
would help, go look: deeper into their codebase or project, their own
files and data, or the web. Say what you looked for and what you found.

**Lay out the approaches.** Once you understand what they want, and
before you write anything up, lay out the ways of building it in the
message that carries your last playback chunk (Play It Back). Come up
with several real alternatives and drop the weak ones, including any
that work against why they want it and any the existing work rules out.
Sketch the two or three that remain concretely enough to picture,
grounded in what the project actually does, with what each trades off.
Recommend one and say why; that message's one question is which way
they want to go. If they've handed you the how, say you'll go with your
pick instead, and for a small change ask whether to build it that way.
When there's genuinely one sensible way, say so and explain why the
others don't fit. This is for how it gets built; for what they want,
get them describing first.

**Show, don't tell.** Whenever seeing would help more than reading,
sketch it in text: a few lines of what they'd see. Offer the visual
companion (below) when the look itself is theirs to decide:

- something they'll look at: a screen, a page, a printout, a sign
- a layout or arrangement: of a screen, a room, a schedule
- a flow or a sequence of steps
- options that would look different from each other
- a structure that's easier to see than read: a diagram, a timeline, a map

Once they've accepted, use it for mockups to react to, side-by-side
options, and throwaway prototypes they can click.

**Spike to feel things out.** Agentic work is waterfall, but very, very
fast. A quick throwaway build is often the cheapest way to learn what
they want or whether something works. Offer one when it would help.
When they just want to spike, get out of the way. Spikes get no tests
or minimal ones, aren't bulletproof, and skip the plan, implementation,
and review process. Bring what the spike taught you back into the
conversation.

## Play It Back

Play back as you go. As soon as you understand one part well enough to
describe it (what it's for and who it serves, say, or how one piece
behaves), describe that part back in about 200-300 words. A playback
doesn't wait for its own answer: send it in the same message as your
next question, with one line saying they can correct anything in it in
their reply. The last chunk covers whatever is left and goes out with
the approaches (Lay out the approaches) and the size you pick. Its
question is which way to build it; for a small change, it asks whether
to build it that way.

Only what they said goes in as theirs. Anything you filled in goes in
as your proposal, with your reason.

Before you send a chunk, check it: does it describe something they'll
look at, like a page, a screen, a schedule, or a printout? If so, put a
text sketch next to the description. If the look itself is theirs to
decide and they haven't seen the visual companion offer yet, send the
offer instead (its own message, below) and hold the chunk for the next
message. Once they've accepted, put a mockup next to the description.

## Size the Work

Once you understand what they want, pick a size and say it in plain
words. They can override it.

| Size | The full description | Then |
|------|----------------------|------|
| A quick, clear task, or a new one-file thing | the request itself | do it |
| A small change | in chat: the lines themselves when they fit | the small-change path, below |
| A project with a written design | a written design document | a full plan (for software: superpowers:writing-plans) |

**A small change** is one you can describe in a few lines of chat: it stays
inside one area of the work, adds nothing that other parts will build on,
and one revert undoes it. Adding a behavior can be small (a new `--quiet`
flag). These are never small, however few lines; size them as projects:
security, authentication, concurrency, payments or billing, data migrations,
anything one revert cannot undo, and in software a new config file or stored
format, a change to existing behavior (a default, an exit code, error
handling, what happens with no input), a new interface other code builds on
(plugins, a public API), or a new dependency. Fixing what they report as
broken is none of these: superpowers:systematic-debugging takes it, through
to the fix.

**The small-change path.** Once they approve the description, build it
yourself, in this session: no design document, no plan, no subagents.
For software, `read skill://brainstorming/small-change.md` and follow
its five steps. Outside software, make the change and show it to them.

If it grows mid-task, stop, say so, and step up a size.

If this is really several independent projects, say so, agree on an
order, and brainstorm them one at a time.

## The Written Design

For a project, write a plain document a talented builder in the domain
could plan from without going back to your human partner. Cover:

- intent and the why
- goals, non-goals, anti-goals
- constraints
- approaches: the two or three you laid out, what each trades off, which
  one they picked, and why
- the parts of the how they decided, as they decided them
- what's left to the builder

**Where it goes:** in a software repo,
`docs/specs/YYYY-MM-DD-<topic>-design.md`, committed by path (again after
each change) so nothing else already staged goes in with it:
`git add -- "<path>" && git commit -m "<message>" -- "<path>"`.
Otherwise, pick a sensible place and say where. Your human partner's
preferences override both.

**Builder check:** dispatch a fresh subagent with
`skill://brainstorming/builder-check-prompt.md`. When you tell your human
partner you're writing it up, say a reviewer will read it first, that you
may come back once with a few questions, and, for software, that the
plan comes with it. Don't hand over the document until the check is
back. Without a subagent tool, read the document as that builder
yourself. Sort what the builder asks into three piles:

- **Answered already** by the conversation or the project: put the answer
  in the document.
- **Minor:** a sensible builder could settle it without changing what gets
  built. Settle it yourself and mark it in the document as your call.
- **Theirs:** only your human partner can answer it, and the answer changes
  what gets built.

Bring the "theirs" pile in one message, most important first. That's the
only round of questions the check produces. Update the document with
their answers. Then, for software, don't hand the document over on its
own: invoke superpowers:writing-plans and write the plan now, so your
human partner approves the design and its plan in one reading. The plan's
handoff asks for that approval and lists the calls you made. Outside
software, hand the document over with a short list of the calls you made
so they can check those while reading.

<HARD-GATE>
Nothing gets built until your human partner approves the full
description: in chat for a small change (the change itself, when you
showed it whole); for a software project, the design document and its
plan together, in one approval; otherwise the document. Building includes writing product code, scaffolding,
installing dependencies, creating projects, and invoking an
implementation skill. Reading, exploring, and writing the plan are fine.

Three exceptions. A quick, clear task or a new one-file thing (First,
above) is built at once. If they opted out of the questions, the skill is
done and the gate goes with it. A spike they said yes to may be built; it
stays labeled throwaway, and keeping what it produced is a new request
that comes back through this gate.

After the builder check, invoke superpowers:writing-plans and no other
skill: for software before the approval, outside software after it.
</HARD-GATE>

## Red Flags

| Thought | Reality |
|---------|---------|
| "I'll offer a menu of what they might want" | Options steer. Ask them to describe it first. |
| "I'll fill in sensible defaults" | Good. Say them out loud. A default they never heard is one they couldn't reject. |
| "They may need more than they asked for" | They told you what they want. Note the limit in a line and build what they asked. |
| "I've answered their questions, so I'll write the doc" | Lay out the approaches first, with your last playback chunk (or, when nothing was open from the start, in your first message's short design). |
| "I should explain the process first" | Ask your question. The process shows itself. |
| "They said 'sounds good' to the idea" | Approval covers what you showed them. A description you haven't written isn't approved. |
| "The request is complete, and my instructions say to act instead of asking for confirmation" | The go-ahead on a short design is the approval the hard gate needs, not a confirmation. A change on the never-small list waits for it however complete the request is: send the design and stop. |
| "I'll get the design approved, then write the plan" | For software, write the plan first, so they approve both in one reading. A change to the design updates the plan before you ask again. |
| "The spike works, I'll keep building on it" | Keeping it is a new request. Back through the gate. |

## Visual Companion

A browser tab for showing mockups, diagrams, and prototypes. It's a
tool, not a mode: accepting it doesn't send every question to the
browser.

**Offer it just-in-time.** Offer it the first time one of the moments
above comes up, never upfront. The offer is its own message with nothing
else in it:

> "This might be easier if I show you. Want me to open a browser tab with some mockups?"

If they decline, stay in text and don't offer again unless they raise it.

**Per question, ask: would they understand this better by seeing it?**
Mockups, layouts, diagrams, and side-by-side designs go in the browser.
Requirements, scope, tradeoffs, and conceptual choices stay in text. A
question about a UI topic isn't automatically a visual question.

If they accept, `read skill://brainstorming/visual-companion.md` before
starting the server.
