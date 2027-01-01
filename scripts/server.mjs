#!/usr/bin/env node
// The MCP server of this library, over stdio: one JSON-RPC message on each line. It reads data/ beside it, so it needs
// no engine, no download and no dependency. reference_watch needs yt-dlp and ffmpeg.
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const read = file => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
const catalog = new Map(read('data/catalog.json').map(row => [row.id, row]));
const genres = [...new Set([...catalog.values()].map(row => row.genre).filter(Boolean))].sort();
const games = new Map();
const note = 'Borrow mechanics and feel only. Copy no code, levels, names or art. Convert the raw units. Data: CC-BY 4.0, ThreeNative game references.';

function gameOf(id) {
  if (!catalog.has(id)) throw new Error(`unknown game: ${id}. Find one with reference_search.`);
  if (!games.has(id)) games.set(id, read(`data/games/${id}.json`));
  return games.get(id);
}

const skip = new Set('a an and are as at by for from how i in into is it like of on or that the then to when where which while with'.split(' '));
const stem = word => word.replace(/(?<=\w{3})(ing|ed|es|s)$/u, '');
const words = text => (text.toLowerCase().match(/[a-z0-9]+/gu) ?? []).filter(word => !skip.has(word)).map(stem);

// One row for each card and map node: the weight of each word, higher in the name than in the text.
let rows;
function index() {
  if (rows) return rows;
  rows = [];
  for (const row of catalog.values()) {
    const game = gameOf(row.id);
    for (const [kind, items] of [['card', game.cards], ['node', game.nodes]]) for (const item of items) {
      const weights = new Map();
      const add = (text, weight) => { for (const word of words(text)) weights.set(word, Math.max(weights.get(word) ?? 0, weight)); };
      add(item.behavior ?? '', 1);
      add(item.summary ?? item.purpose, 2);
      add(`${row.title} ${row.genre ?? ''} ${row.subgenre ?? ''}`, 2);
      add((item.tags ?? []).join(' '), 3);
      add(item.name, 4);
      rows.push({ row, kind, item, weights });
    }
  }
  return rows;
}

function search({ situation, genre, limit = 10 }) {
  const query = [...new Set(words(situation))];
  const all = index();
  const rarity = new Map(query.map(word => [word, Math.log(1 + all.length / (1 + all.filter(r => r.weights.has(word)).length))]));
  const results = all.filter(r => !genre || r.row.genre === genre)
    .map(r => ({ ...r, score: query.reduce((sum, word) => sum + (r.weights.get(word) ?? 0) * rarity.get(word), 0) * (r.kind === 'card' ? 1 : 0.6) }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score || (b.row.rating ?? 0) - (a.row.rating ?? 0))
    .slice(0, limit)
    .map(({ row, kind, item }) => ({ game: row.id, title: row.title, kind, id: item.id, name: item.name, summary: item.summary ?? item.purpose }));
  return { results, next: results.length ? 'Read one with reference_detail {game, id}.' : 'No match. Use other words for the mechanic.', note };
}

function detail({ game: id, id: item }) {
  const game = gameOf(id);
  const base = { game: id, title: game.title, sourceBase: `${game.repo}/blob/${game.sha}/`, note };
  if (item === undefined) return { ...base,
    nodes: game.nodes.map(({ id, name, purpose }) => ({ id, name, purpose })),
    cards: game.cards.map(({ id, name, summary }) => ({ id, name, summary })) };
  const card = game.cards.find(c => c.id === item);
  const found = card ?? game.nodes.find(n => n.id === item);
  if (!found) throw new Error(`no card or node ${item} in ${id}. Call reference_detail with the game only to list them.`);
  return { ...base, kind: card ? 'card' : 'node', item: found };
}

function watch({ query, from, duration, frames, pick }) {
  if (query.trim().startsWith('-')) throw new Error('query must be words, not an option');
  const args = [fileURLToPath(new URL('watch.mjs', import.meta.url)), query];
  for (const [name, value] of Object.entries({ from, duration, frames, pick })) if (value !== undefined) args.push(`--${name}`, String(value));
  return new Promise((done, fail) => execFile(process.execPath, args, { timeout: 300000, maxBuffer: 1 << 22 },
    (error, stdout, stderr) => error ? fail(new Error(stderr.trim() || error.message)) : done({ output: stdout.trim(), note: 'Open the picture after "look:". Frames are for study only: do not commit them.' })));
}

const tools = [
  { name: 'reference_search', run: search, required: ['situation'],
    description: `How do real 3D games do this? Searches mechanic cards of ${catalog.size} games (jump arcs, enemy AI, cameras, weapons, economy, waves) with real numbers. Use it before you design or tune a mechanic.`,
    properties: { situation: { type: 'string', minLength: 1, description: 'One mechanic in plain words, for example "enemy loses sight of the player".' },
      genre: { type: 'string', enum: genres }, limit: { type: 'integer', minimum: 1, maximum: 30, description: 'Default 10.' } } },
  { name: 'reference_detail', run: detail, required: ['game'],
    description: 'Reads one mechanic card (behavior, constants with units, pinned sources) or one map node of a game. Without id it lists all cards and nodes of the game.',
    properties: { game: { type: 'string', description: 'The game of a search result, for example "sm64".' }, id: { type: 'string', description: 'The id of a search result.' } } },
  { name: 'reference_watch', run: watch, required: ['query'],
    description: 'See a mechanic before you build it: finds a gameplay video on YouTube, takes frames of a short part and makes one contact sheet in a temporary folder. Needs yt-dlp and ffmpeg. Takes up to some minutes.',
    properties: { query: { type: 'string', minLength: 1, description: 'Game and mechanic, for example "super mario 64 triple jump".' },
      from: { type: 'string', description: 'Start: seconds, mm:ss or NN%. Default 10%.' }, duration: { type: 'integer', minimum: 1, maximum: 600, description: 'Seconds to sample. Default 90.' },
      frames: { type: 'integer', minimum: 1, maximum: 60, description: 'Default 12.' }, pick: { type: 'integer', minimum: 0, maximum: 9, description: 'The number of the search result. Default 0.' } } },
];

// The checks that the schemas above name.
function check(tool, args) {
  for (const name of tool.required) if (args[name] === undefined) throw new Error(`${name} is missing`);
  for (const [name, value] of Object.entries(args)) {
    const rule = Object.hasOwn(tool.properties, name) ? tool.properties[name] : undefined;
    if (!rule) throw new Error(`unknown argument: ${name}`);
    const good = rule.type === 'string' ? typeof value === 'string' && value.trim() !== '' && (!rule.enum || rule.enum.includes(value))
      : Number.isInteger(value) && value >= rule.minimum && value <= rule.maximum;
    if (!good) throw new Error(`bad ${name}: ${JSON.stringify(value)}${rule.enum ? `. Use one of: ${rule.enum.join(', ')}` : ''}`);
  }
}

async function answer({ method, params = {} }) {
  if (method === 'initialize') return { protocolVersion: params.protocolVersion ?? '2025-06-18', capabilities: { tools: {} },
    serverInfo: { name: 'threenative-game-references', version: read('package.json').version } };
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: tools.map(({ name, description, properties, required }) =>
    ({ name, description, inputSchema: { type: 'object', properties, required, additionalProperties: false }, annotations: { readOnlyHint: true, openWorldHint: name === 'reference_watch' } })) };
  if (method === 'tools/call') {
    try {
      const tool = tools.find(t => t.name === params.name);
      if (!tool) throw new Error(`unknown tool: ${params.name}`);
      const args = params.arguments ?? {};
      check(tool, args);
      return { content: [{ type: 'text', text: JSON.stringify(await tool.run(args)) }] };
    } catch (error) { return { isError: true, content: [{ type: 'text', text: error.message }] }; }
  }
  throw Object.assign(new Error(`unknown method: ${method}`), { code: -32601 });
}

const send = message => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
createInterface({ input: process.stdin }).on('line', async line => {
  if (!line.trim()) return;
  let message;
  try { message = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: 'not JSON' } }); }
  if (message?.id === undefined) return;
  try { send({ id: message.id, result: await answer(message) }); } catch (error) { send({ id: message.id, error: { code: error.code ?? -32603, message: error.message } }); }
});
