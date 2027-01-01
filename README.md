# ThreeNative game references

Mechanic cards and repository maps for authoring original games. Data is CC-BY 4.0;
attribute this repository and preserve each game's pinned source links. The linked
source repositories retain their own licences. Read them, borrow algorithms and defaults,
and copy no source code, comments, levels, character names or art into cards or games.

`data/catalog.json` lists the mapped 3D games; every row has a matching
`data/games/<id>.json` map at one full Git commit SHA. The strict
`schemas/game.schema.json` and `schemas/catalog.schema.json` reject unknown fields, wrong
types, missing fields and fenced code in every string. `scripts/validate.mjs`
checks links, paths, function ranges and numeric literals against that exact source revision.
Those checks cannot establish effective values after later assignments or action transitions;
every card needs semantic source review before a release. Raw units and action-update frames
need explicit conversion when adapting the mechanic to another game; no common real-time frame
rate is assumed across source regions.

```sh
npm ci
npm test
npm run check:data   # offline: layout, schemas, links, catalog tiers, formatting
npm run validate
npm run release:assets
```

Authored data is canonical JSON: `JSON.stringify(value, null, 2)` plus one trailing newline,
with object insertion order and array order preserved.
Validation fetches only the pinned source commits into ignored `.sources/`.
Use `npm run validate -- --game <id> --source /path/to/pinned/clone` to reuse a local clone
for one game; catalog consistency is still checked for the whole library. While a parallel
batch is being authored, add `--isolated` to check one game's schema and pinned sources
without requiring every sibling Tier-1 file to exist; the full library check stays mandatory
before release.

## MCP server

The server needs only Node 20 and reads the data of its own checkout. It works with any engine:

```json
{ "mcpServers": { "game-references": {
  "command": "npx", "args": ["-y", "github:ThreeNativeHQ/threenative-reverse-engineer-mcp#<commit>"] } } }
```

| Tool | Use |
| --- | --- |
| `reference_search` | Finds mechanic cards and map nodes for a mechanic in plain words |
| `reference_detail` | Reads one card or node with its constants and pinned sources, or lists a game |
| `reference_watch` | Takes frames of a gameplay video into a temporary folder. Needs `yt-dlp` and `ffmpeg` |

`threenative-engine-mcp` serves the same library from the release assets, together with the
capabilities of its engine.

## Scope: 3D only

The ThreeNative engine is 3D only, so this library holds 3D games only. Do not add a catalog
row or a `data/games/<id>.json` map for a 2D game, and reject a 2D candidate in review however
canonical it is. `npm run check:data` rejects a catalog row whose platform is not 3D-capable.

## Ratings

Every mapped catalog row carries a `rating` from 1 to 5 for how canonical the game is:
5 genre-defining, 4 landmark, 3 notable, 2 niche, 1 minor. It is one editorial value per game,
owned by the reviewing lane and kept on the catalog row only, so a game file and its row cannot
disagree. `npm run check:data` fails when a mapped game has no rating.

## Genres

Mapped catalog rows also carry a `genre` from a closed vocabulary (platformer, action-adventure,
rpg, shooter, racing, fighting, strategy, simulation, puzzle, sports, rhythm, horror, stealth,
party) plus an optional lowercase `subgenre` label such as `rts`, `fps` or `metroidvania`.
`genre` is the stable filter key; `subgenre` is editorial nuance and may be omitted. Both live on
the catalog row only and are required for mapped games, so `npm run check:data` fails when a mapped
game is unclassified.

## Platforms and project kinds

`platform` is a closed vocabulary of 52 platform names (for example `Nintendo 64`, `PC / DOS`,
`PlayStation`), or `unknown` when the source does not name one. The catalog accepts only
3D-capable platforms.

`kind` records what the repository is: `decompilation`, `disassembly`,
`static-recompilation`, `port`, `source-port`, `browser-port`, `engine-reimplementation`,
`system-software` or `original-source`. Mapped games must name a real platform.

Release assets in `.release/` are `index.json.gz` (catalog plus searchable stubs)
and one lazy `game-<id>.json` per verified game. If fetching a pinned source fails, the
release logs the affected game and leaves its row, stubs, and game asset out. A release
with zero verified games fails, as does any bad citation in a fetched source. `npm run
validate` still fails on an unavailable source. Tag a release after review.

ThreeNative's existing engine MCP serves `engine_search_references`,
`engine_reference_detail` and `engine_save_reference`; no new server is needed.
Saved project references return a contribution issue command for review here.
Contributions need original prose, meaningful constants with `path:line` sources,
valid map links, and a full commit SHA. Code, art and level layouts belong outside this data.

## Candidate intake

New games are proposed from decompilation projects, source ports or original source releases and
enter the catalog only after a scout has mapped the pinned repository and the review lane has
accepted the file. Unreviewed repository lists are never committed, so the catalog stays 3D-only.

## Scouts

A scout is one headless agent run that maps one pinned repository into `data/games/<id>.json`.
Run `npm run scout -- <id> <repo> <sha>`; it clones into `.sources/`, logs to `.sources/<id>.scout.log`
and then runs the validator on that game. Promoting a new map with a catalog row belongs
to the review lane, not to the scout.
Every card gets a full human or agent review before merge.

## Gameplay watcher

Mechanic cards say what a game does; sometimes the authoring agent needs to *see* it. The watcher
searches YouTube for a gameplay video of a reference game, downloads one segment, and slices
frames plus a contact sheet into a tmp folder:

```sh
npm run watch -- "super mario 64 triple jump" --duration 25 --frames 6
# [0] 00:20:29 Super Mario 64 Speedrun Movement Guide — Derian Sera
# look: /tmp/threenative-watch-Fo7al9/sheet.jpg
```

It needs `yt-dlp` (`pipx install yt-dlp`) and `ffmpeg` on `PATH`. Read `sheet.jpg` first: one
image holding every frame, in order. Then aim — `--pick N` for another search result, `--from
NN%` to jump into a long video, `--at 12,35,61` for exact frames of a known moment, `--frames N`
for more or fewer slices. Each frame is 640px wide and named for its timestamp; `watch.json`
records the video, the segment and every frame time, so a claim about the mechanic can name the
clip it came from. Cards still cite source code at the pinned SHA; they never cite a video.

Every release also ships `watch.mjs`, so an installed game project fetches the watcher from the
same base URL the reference tools already read
(`releases/latest/download/watch.mjs`) and runs it with no checkout of this repository.

The default window opens 10% into the video, past the title card and menu. A vertical slice of an
open-ended session is still a guess: the first sheet is for deciding where to look next.

Frames are transcription of someone else's footage. They stay in tmp for studying a mechanic,
never in `data/`, and `check:data` cannot see them to complain.

## ThreeNative repositories

| Repository | What it does |
| --- | --- |
| [threenative-engine](https://github.com/ThreeNativeHQ/threenative-engine) | Three.js-first game framework for WebGPU, with the same source on web and native |
| [threenative-gamedev-skills](https://github.com/ThreeNativeHQ/threenative-gamedev-skills) | Agent skills for animation, texturing, level art and performance |
| [threenative-asset-mcp](https://github.com/ThreeNativeHQ/threenative-asset-mcp) | MCP server that finds, inspects, converts and downloads game assets |
| [threenative-sculpt-mcp](https://github.com/ThreeNativeHQ/threenative-sculpt-mcp) | MCP server that guides and checks procedural Three.js models built from a reference image |
| [threenative-reverse-engineer-mcp](https://github.com/ThreeNativeHQ/threenative-reverse-engineer-mcp) | Mechanic cards and repository maps from classic 3D games |
| [threenative-sandbox](https://github.com/ThreeNativeHQ/threenative-sandbox) | Sample games built on ThreeNative |
| [threeblood](https://github.com/ThreeNativeHQ/threeblood) | The Three.js API in Blood, for browser Wasm and native |
