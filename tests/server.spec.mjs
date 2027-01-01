import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { root } from './support.mjs';

// Starts the server as a client does, sends the messages and gives back the answers by id.
function talk(messages) {
  return new Promise((done, fail) => {
    const child = spawn(process.execPath, [path.join(root, 'scripts/server.mjs')], { cwd: '/', stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    child.stdout.on('data', data => { out += data; });
    child.stderr.on('data', data => { err += data; });
    child.on('error', fail);
    child.on('close', code => {
      try {
        assert.equal(code, 0, err);
        done(new Map(out.trim().split('\n').filter(Boolean).map(line => { const m = JSON.parse(line); return [m.id, m]; })));
      } catch (error) { fail(error); }
    });
    child.stdin.end(messages.map(m => (typeof m === 'string' ? m : JSON.stringify({ jsonrpc: '2.0', ...m })) + '\n').join(''));
  });
}
const call = (id, name, args) => ({ id, method: 'tools/call', params: { name, arguments: args } });
const body = answer => { assert.ok(!answer.result.isError, answer.result.content[0].text); return JSON.parse(answer.result.content[0].text); };

test('the server starts alone and lists only reference tools', async () => {
  const answers = await talk([
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } },
    { method: 'notifications/initialized' },
    { id: 2, method: 'tools/list' }, { id: 3, method: 'ping' }, { id: 4, method: 'no/such' }, 'not json',
  ]);
  assert.equal(answers.get(1).result.protocolVersion, '2025-06-18');
  assert.deepEqual(answers.get(2).result.tools.map(tool => tool.name), ['reference_search', 'reference_detail', 'reference_watch']);
  assert.deepEqual(answers.get(3).result, {});
  assert.equal(answers.get(4).error.code, -32601);
  assert.equal(answers.get(null).error.code, -32700);
  assert.equal(answers.size, 5, 'a notification gets no answer');
});

test('search finds the mechanic, and each row opens with detail', async () => {
  const answers = await talk([
    call(1, 'reference_search', { situation: 'jump higher when running fast' }),
    call(2, 'reference_search', { situation: 'loot respawn', genre: 'shooter', limit: 3 }),
    call(3, 'reference_search', { situation: 'zzqqxx' }),
  ]);
  const jump = body(answers.get(1)).results;
  assert.ok(jump.length > 0 && jump.length <= 10);
  assert.ok(jump.some(row => /jump/i.test(row.name)), JSON.stringify(jump));
  const loot = body(answers.get(2)).results;
  assert.ok(loot.length > 0 && loot.length <= 3);
  const catalog = new Map(JSON.parse(readFileSync(path.join(root, 'data/catalog.json'))).map(row => [row.id, row]));
  for (const row of loot) assert.equal(catalog.get(row.game).genre, 'shooter');
  assert.deepEqual(body(answers.get(3)).results, []);
  const rows = jump.concat(loot);
  const details = await talk(rows.map((row, i) => call(i + 1, 'reference_detail', { game: row.game, id: row.id })));
  rows.forEach((row, i) => assert.equal(body(details.get(i + 1)).item.name, row.name));
});

test('detail gives a card with its pinned sources, and the map of a game', async () => {
  const answers = await talk([call(1, 'reference_detail', { game: 'sm64', id: 'jump' }), call(2, 'reference_detail', { game: 'sm64' })]);
  const card = body(answers.get(1));
  assert.equal(card.item.constants.find(c => c.name === 'groundImpulse').value, 42);
  assert.match(card.sourceBase, /^https:\/\/github\.com\/n64decomp\/sm64\/blob\/[0-9a-f]{40}\/$/);
  const map = body(answers.get(2));
  assert.ok(map.nodes.length && map.cards.some(c => c.id === 'jump'));
});

test('bad arguments are tool errors that name the problem, and cannot leave the data folder', async () => {
  const answers = await talk([
    call(1, 'reference_detail', { game: '../catalog' }), call(2, 'reference_detail', { game: 'sm64', id: 'nope' }),
    call(3, 'reference_search', {}), call(4, 'reference_search', { situation: 'jump', genre: 'cooking' }),
    call(5, 'no_such_tool', {}), call(6, 'reference_watch', { query: '--out /tmp/x' }), call(7, 'reference_detail', { game: 'constructor' }),
  ]);
  for (const id of [1, 2, 3, 4, 5, 6, 7]) assert.ok(answers.get(id).result?.isError || answers.get(id).error, `call ${id}`);
  assert.match(answers.get(1).result.content[0].text, /unknown game/);
});
