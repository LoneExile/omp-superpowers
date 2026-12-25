import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '../..');
const packageJsonPath = resolve(repoRoot, 'package.json');
const extensionPath = resolve(repoRoot, '.pi/extensions/superpowers.ts');
const piToolsPath = resolve(repoRoot, 'skills/using-superpowers/references/pi-tools.md');

async function readPackageJson() {
  return JSON.parse(await readFile(packageJsonPath, 'utf8'));
}

async function loadExtension() {
  const handlers = new Map();
  const pi = {
    on(event, handler) {
      if (!handlers.has(event)) handlers.set(event, []);
      handlers.get(event).push(handler);
    },
  };
  const mod = await import(pathToFileURL(extensionPath).href + `?cachebust=${Date.now()}-${Math.random()}`);
  mod.default(pi);
  return { handlers };
}

function firstHandler(handlers, event) {
  const eventHandlers = handlers.get(event) ?? [];
  assert.equal(eventHandlers.length, 1, `expected one ${event} handler`);
  return eventHandlers[0];
}

// Fire an event the way pi does: every registered handler runs, and an event
// the extension does not subscribe to is a no-op.
async function emit(handlers, event, payload) {
  for (const handler of handlers.get(event) ?? []) {
    await handler({ type: event, ...payload }, {});
  }
}

function textOf(message) {
  if (typeof message.content === 'string') return message.content;
  return message.content
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('\n');
}

test('package.json declares a pi package with skills and extension resources', async () => {
  const pkg = await readPackageJson();

  assert.ok(pkg.keywords.includes('pi-package'));
  assert.deepEqual(pkg.pi.skills, ['./skills']);
  assert.deepEqual(pkg.pi.extensions, ['./.pi/extensions/superpowers.ts']);
});

test('extension leaves package skill discovery to Pi and registers lifecycle hooks', async () => {
  const { handlers } = await loadExtension();

  assert.equal((handlers.get('resources_discover') ?? []).length, 0, 'extension must not bypass package skill filters');
  for (const event of ['session_start', 'session_compact', 'context']) {
    assert.equal((handlers.get(event) ?? []).length, 1, `missing ${event} handler`);
  }
  assert.equal((handlers.get('session_before_compact') ?? []).length, 0);
});

test('startup context injects the bootstrap as one user message', async () => {
  const { handlers } = await loadExtension();
  const sessionStart = firstHandler(handlers, 'session_start');
  const context = firstHandler(handlers, 'context');

  await sessionStart({ type: 'session_start', reason: 'startup' }, {});

  const originalMessages = [
    { role: 'user', content: [{ type: 'text', text: 'Let us make a react todo list' }], timestamp: 1 },
  ];
  const result = await context({ type: 'context', messages: originalMessages }, {});

  assert.equal(result.messages.length, 2);
  assert.equal(result.messages[0].role, 'user');
  assert.match(textOf(result.messages[0]), /You have superpowers/);
  assert.match(textOf(result.messages[0]), /omp tool mapping/);
  assert.equal(result.messages[1], originalMessages[0]);

  const repeatedProviderRequest = await context({ type: 'context', messages: originalMessages }, {});
  assert.equal(repeatedProviderRequest.messages.length, 2);
  assert.match(textOf(repeatedProviderRequest.messages[0]), /You have superpowers/);

  const alreadyInjected = await context({ type: 'context', messages: result.messages }, {});
  assert.equal(alreadyInjected, undefined, 'bootstrap should not duplicate when already present');
});

// pi emits agent_start/agent_end around every user prompt, not once per
// session, and the messages a context handler returns are never written back
// to session history. So every provider request of every prompt needs the
// bootstrap injected again (#2083).
test('every provider request of every prompt in a session carries the bootstrap', async () => {
  const { handlers } = await loadExtension();
  const context = firstHandler(handlers, 'context');

  await emit(handlers, 'session_start', { reason: 'startup' });

  const history = [];
  const prompts = [
    { text: 'first prompt', providerRequests: 1 },
    { text: 'second prompt with a tool call', providerRequests: 2 },
    { text: 'third prompt', providerRequests: 1 },
  ];
  for (const [promptIndex, prompt] of prompts.entries()) {
    history.push({ role: 'user', content: [{ type: 'text', text: prompt.text }], timestamp: promptIndex });
    await emit(handlers, 'agent_start', {});
    for (let request = 1; request <= prompt.providerRequests; request += 1) {
      await emit(handlers, 'turn_start', {});
      const result = await context({ type: 'context', messages: structuredClone(history) }, {});
      const label = `prompt ${promptIndex + 1}, provider request ${request}`;
      assert.ok(result, `${label}: bootstrap missing`);
      assert.equal(result.messages.length, history.length + 1, `${label}: expected exactly one bootstrap message`);
      assert.match(textOf(result.messages[0]), /You have superpowers/, `${label}: bootstrap not first`);
      history.push({ role: 'assistant', content: [{ type: 'text', text: 'ok' }], timestamp: promptIndex });
      await emit(handlers, 'turn_end', {});
    }
    await emit(handlers, 'agent_end', { messages: [] });
    await emit(handlers, 'agent_settled', {});
  }
});

test('session_compact injects bootstrap after compaction summaries, not before compaction', async () => {
  const { handlers } = await loadExtension();
  const sessionCompact = firstHandler(handlers, 'session_compact');
  const context = firstHandler(handlers, 'context');

  await sessionCompact({ type: 'session_compact', compactionEntry: {}, fromExtension: false }, {});

  const summary = { role: 'compactionSummary', summary: 'Prior work summary', tokensBefore: 123, timestamp: 1 };
  const user = { role: 'user', content: [{ type: 'text', text: 'Continue' }], timestamp: 2 };
  const result = await context({ type: 'context', messages: [summary, user] }, {});

  assert.equal(result.messages.length, 3);
  assert.equal(result.messages[0], summary);
  assert.equal(result.messages[1].role, 'user');
  assert.match(textOf(result.messages[1]), /You have superpowers/);
  assert.equal(result.messages[2], user);
});

test('pi tools reference documents pi-specific mappings', async () => {
  assert.equal(existsSync(piToolsPath), true, 'pi-tools.md should exist');
  const text = await readFile(piToolsPath, 'utf8');

  // Assert against the first (action-mapping) table only. Surrounding prose and
  // the seat table mention these tokens, so matching the whole file would still
  // pass if the action table were deleted.
  const lines = text.split('\n');
  const start = lines.findIndex((line) => line.startsWith('|'));
  assert.notEqual(start, -1, 'action mapping table exists');
  let end = start;
  while (end < lines.length && lines[end].startsWith('|')) end++;
  const rows = lines.slice(start, end);
  assert.ok(
    rows.some((row) => /subagent/i.test(row) && /`task`/.test(row)),
    'action table maps subagent dispatch to task',
  );
  assert.ok(
    rows.some((row) => /task tracking/i.test(row) && /`todo`/.test(row)),
    'action table maps task tracking to todo',
  );
});

test('pi tools seat table lists exactly the agents shipped in agents/*.md', async () => {
  const agentsDir = resolve(repoRoot, 'agents');
  const names = [];
  for (const file of (await readdir(agentsDir)).filter((f) => f.endsWith('.md'))) {
    const m = (await readFile(resolve(agentsDir, file), 'utf8')).match(/^---\n([\s\S]*?)\n---/);
    const name = m?.[1].match(/^name:\s*(\S+)\s*$/m)?.[1];
    assert.ok(name, `${file} has a name: frontmatter`);
    names.push(name);
  }
  assert.equal(names.length, 5);

  const text = await readFile(piToolsPath, 'utf8');
  const seatNames = text
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .map((row) => row.match(/`(sdd-[a-z-]+)`/)?.[1])
    .filter(Boolean);
  assert.deepEqual([...seatNames].sort(), [...names].sort());
});

test('context skips subagent sessions but injects for the main agent', async () => {
  const { handlers } = await loadExtension();
  const context = firstHandler(handlers, 'context');
  const messages = [{ role: 'user', content: [{ type: 'text', text: 'hi' }], timestamp: 1 }];

  assert.equal(await context({ type: 'context', messages }, { agent: { kind: 'sub' } }), undefined);
  const result = await context({ type: 'context', messages }, { agent: { kind: 'main' } });
  assert.equal(result.messages.length, 2);
});

test('.omp-plugin/plugin.json exists and is a JSON object', async () => {
  const manifestPath = resolve(repoRoot, '.omp-plugin/plugin.json');
  assert.equal(existsSync(manifestPath), true);
  const parsed = JSON.parse(await readFile(manifestPath, 'utf8'));
  assert.ok(parsed && typeof parsed === 'object' && !Array.isArray(parsed));
});

test('bootstrap message keeps one timestamp per session and refreshes on session_compact and session_start', async () => {
  const { handlers } = await loadExtension();
  const sessionStart = firstHandler(handlers, 'session_start');
  const sessionCompact = firstHandler(handlers, 'session_compact');
  const context = firstHandler(handlers, 'context');

  await sessionStart({ type: 'session_start', reason: 'startup' }, {});

  const messages = [
    { role: 'user', content: [{ type: 'text', text: 'First prompt' }], timestamp: 1 },
  ];
  const res1 = await context({ type: 'context', messages }, {});
  assert.equal(typeof res1.messages[0].timestamp, 'number');

  await new Promise((r) => setTimeout(r, 15));

  const res2 = await context({ type: 'context', messages }, {});
  assert.equal(
    res2.messages[0].timestamp,
    res1.messages[0].timestamp,
    'timestamp must stay stable across requests in one session',
  );

  await new Promise((r) => setTimeout(r, 15));
  await sessionCompact({ type: 'session_compact', compactionEntry: {}, fromExtension: false }, {});

  const resAfterCompact = await context({ type: 'context', messages }, {});
  assert.ok(
    resAfterCompact.messages[0].timestamp > res1.messages[0].timestamp,
    'timestamp must refresh on session_compact',
  );

  await new Promise((r) => setTimeout(r, 15));
  const resAfterCompact2 = await context({ type: 'context', messages }, {});
  assert.equal(
    resAfterCompact2.messages[0].timestamp,
    resAfterCompact.messages[0].timestamp,
    'post-compact timestamp must stay stable within the compacted session segment',
  );

  await new Promise((r) => setTimeout(r, 15));
  await sessionStart({ type: 'session_start', reason: 'new' }, {});

  const resAfterRestart = await context({ type: 'context', messages }, {});
  assert.ok(
    resAfterRestart.messages[0].timestamp > resAfterCompact.messages[0].timestamp,
    'timestamp must refresh on session_start',
  );

  await new Promise((r) => setTimeout(r, 15));
  const { handlers: secondHandlers } = await loadExtension();
  await emit(secondHandlers, 'session_start', { reason: 'startup' });
  const secondContext = firstHandler(secondHandlers, 'context');

  const resSecondInstance = await secondContext({ type: 'context', messages }, {});
  const resFirstInstanceCheck = await context({ type: 'context', messages }, {});
  assert.equal(
    resFirstInstanceCheck.messages[0].timestamp,
    resAfterRestart.messages[0].timestamp,
    'first extension instance timestamp must remain independent of second instance',
  );
  assert.ok(
    resSecondInstance.messages[0].timestamp > resFirstInstanceCheck.messages[0].timestamp,
    'independent loadExtension() instances must maintain independent timestamps',
  );

  // Verify two instances created from the same imported module also have independent state.
  const mod = await import(pathToFileURL(extensionPath).href + `?cachebust=${Date.now()}-${Math.random()}`);
  const handlersA = new Map();
  const handlersB = new Map();
  const makePi = (map) => ({
    on(event, handler) {
      if (!map.has(event)) map.set(event, []);
      map.get(event).push(handler);
    },
  });
  mod.default(makePi(handlersA));
  await new Promise((r) => setTimeout(r, 15));
  mod.default(makePi(handlersB));
  await emit(handlersA, 'session_start', { reason: 'startup' });
  await new Promise((r) => setTimeout(r, 15));
  await emit(handlersB, 'session_start', { reason: 'startup' });

  const resModA = await firstHandler(handlersA, 'context')({ type: 'context', messages }, {});
  const resModB = await firstHandler(handlersB, 'context')({ type: 'context', messages }, {});
  assert.ok(
    resModB.messages[0].timestamp > resModA.messages[0].timestamp,
    'same-module extension instances must not share bootstrapTimestamp state',
  );
});

test('context before session_start still emits a stable finite numeric timestamp', async () => {
  const { handlers } = await loadExtension();
  const context = firstHandler(handlers, 'context');

  const messages = [
    { role: 'user', content: [{ type: 'text', text: 'Hot-loaded extension prompt' }], timestamp: 1 },
  ];
  const res1 = await context({ type: 'context', messages }, {});
  assert.ok(res1, 'bootstrap should inject even before session_start fires');
  assert.equal(typeof res1.messages[0].timestamp, 'number');
  assert.ok(Number.isFinite(res1.messages[0].timestamp));

  await new Promise((r) => setTimeout(r, 15));

  const res2 = await context({ type: 'context', messages }, {});
  assert.equal(
    res2.messages[0].timestamp,
    res1.messages[0].timestamp,
    'pre-session_start timestamp must stay stable across context calls',
  );
});

const seatTables = ['skills/using-superpowers/references/pi-tools.md', 'README.md', 'skills/subagent-driven-development/SKILL.md'];

test('shipped seat models agree across the agent files, pi-tools.md, README.md and the SDD skill', async () => {
  const agentsDir = resolve(repoRoot, 'agents');
  const seats = [];
  for (const file of (await readdir(agentsDir)).filter((f) => f.endsWith('.md'))) {
    const text = await readFile(resolve(agentsDir, file), 'utf8');
    const name = text.match(/^name:\s*(\S+)$/m)?.[1];
    // "anthropic/claude-sonnet-5-6:high" -> "sonnet-5-6"
    const model = text.match(/^model:\s*\["anthropic\/claude-([^":]+)/m)?.[1];
    const level = text.match(/^thinkingLevel:\s*(\S+)$/m)?.[1];
    assert.ok(name && model && level, `${file} pins a model and a level`);
    seats.push({ name, model, level });
  }
  assert.equal(seats.length, 5);

  for (const path of seatTables) {
    const rows = (await readFile(resolve(repoRoot, path), 'utf8')).split('\n').filter((line) => line.startsWith('|'));
    for (const { name, model, level } of seats) {
      const row = rows.find((line) => line.includes(`\`${name}\``) && line.includes(' · '));
      assert.ok(row, `${path} has a seat row for ${name}`);
      assert.ok(row.replaceAll('*', '').includes(`${model} · ${level}`), `${path}: ${name} is not ${model} · ${level}`);
    }
  }
});

// omp cuts long reads. Every seat and template that is handed a file carries
// the same rule for reading it whole, word for word.
const readRule =
  'Read a handoff file (a plan, brief, report or review package) whole. ' +
  'Start with `read <path>:raw:1-99999`. ' +
  'A result that ends with a note in brackets is not the end of the file: read on with `read <path>:raw:<N>-99999`, where N is the line after the last one shown. ' +
  'With two notes, the smaller line number is right; the other skips lines. ' +
  'Do not read the narrower range a note suggests: its page ends without a note, as if the file did. ' +
  'A line the note calls partial is longer than a page: go on from the line after it, and say which line you could not see whole. ' +
  'Only a result without a note ends the file. ' +
  'Never act on a partial read.';

test('every file that sends an agent to a handoff file carries the read rule', async () => {
  const files = (await readdir(resolve(repoRoot, 'agents'))).filter((f) => f.endsWith('.md')).map((f) => `agents/${f}`);
  for (const name of ['implementer', 'task-reviewer', 're-review']) {
    files.push(`skills/subagent-driven-development/${name}-prompt.md`);
  }
  assert.equal(files.length, 8);
  files.push(
    'skills/subagent-driven-development/SKILL.md',
    'skills/executing-plans/SKILL.md',
    'skills/using-superpowers/references/pi-tools.md',
    'skills/brainstorming/builder-check-prompt.md',
  );
  for (const file of files) {
    const text = (await readFile(resolve(repoRoot, file), 'utf8')).replace(/\s+/g, ' ');
    assert.ok(text.includes(readRule), `${file} is missing the read rule`);
    assert.doesNotMatch(text, /returns up to 3,000|:1-3000/, `${file} still has the old read rule`);
  }
});

// omp shortens a file read by its path on disk; the same file under skill://
// arrives whole. No skill may send the agent to its own files by path.
test('the bootstrap and brainstorming read skill files through skill://', async () => {
  const { handlers } = await loadExtension();
  const context = firstHandler(handlers, 'context');
  const messages = [{ role: 'user', content: [{ type: 'text', text: 'hi' }], timestamp: 1 }];
  const bootstrap = textOf((await context({ type: 'context', messages }, {})).messages[0]);
  assert.match(bootstrap, /`skill:\/\/<name>\/<file>`/);
  const brainstorming = await readFile(resolve(repoRoot, 'skills/brainstorming/SKILL.md'), 'utf8');
  assert.doesNotMatch(brainstorming, /in this directory/);
  for (const file of ['small-change.md', 'builder-check-prompt.md', 'visual-companion.md']) {
    assert.ok(brainstorming.includes(`skill://brainstorming/${file}`), `${file} is not read through skill://`);
  }
});

test("the todo operations match omp's", async () => {
  const { handlers } = await loadExtension();
  const context = firstHandler(handlers, 'context');
  const messages = [{ role: 'user', content: [{ type: 'text', text: 'hi' }], timestamp: 1 }];
  const bootstrap = textOf((await context({ type: 'context', messages }, {})).messages[0]);
  for (const text of [bootstrap, await readFile(piToolsPath, 'utf8')]) {
    assert.match(text, /`init`, `start`, `done`, `rm`, `drop`, `append`, `view`/);
    assert.doesNotMatch(text, /`(un)?block`/);
  }
});
