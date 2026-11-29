# PRD-002 — Expand mechanic coverage with new 3D references

**Status:** IN PROGRESS
**Priority:** P1. The catalog has deep platformer, FPS and racing coverage. It has no survival, crafting, stealth, MMO combat, sports-ball, naval or life-sim mechanics.
**Complexity:** 4 (MEDIUM). Data only: one `data/games/<id>.json` and one catalog row per game. No schema, script or service change.
**Owner:** Implementing agent (one scout lane per game, one review lane)
**Depends on:** None
**Progress:** 1/30 games mapped (Phase 1: ryanship).
**PR:** #14 (one PR for this PRD; each phase is one or more commits)

## Context

João, 2026-11-28: "we have to cover the most wide range of mechanics". Mechanic coverage now outranks "classic" status. A modern or small original game is in scope when it adds a mechanic the catalog lacks. The 3D-only rule stays (`CLAUDE.md`, `README.md` "Scope: 3D only").

Candidates come from two sources:
1. A GitHub sweep on 2026-11-28 (`gh search`, `gh api` file trees).
2. A reference list that João pasted on 2026-11-28. Only its repository links are used. Its implementation proposal (a TypeScript `mechanics/` library) is out of scope.

Every repository below was checked with `gh repo view` on 2026-11-28: it exists and holds gameplay source. Stars and licenses are a planning snapshot. GitHub reports no SPDX license for most of them, so the scout records the README license before mapping. The project indexes mechanics only (original prose, `path:line` citations, no copied code, names, levels or art), so a restrictive license does not block a map. A leaked-source repository needs João's approval first.

Estimate: 1 to 2 hours per game for a scout plus review. A huge repository (AzerothCore, OpenXRay, Source SDK) is mapped by one gameplay slice of 12 to 20 cards, not the whole tree.

## Mechanic gap matrix

| Gap | Primary candidate | Backup |
| --- | --- | --- |
| Naval: waves, buoyancy, sailing, cannons | ryanship ✅ | storm-engine, kapoost/sail |
| Naval: boarding, fleets, trade | sd-teho-public | corsairs |
| Survival: hunger, temperature, injuries | DayZ-Script-Diff | VoxeLibre |
| Crafting, metallurgy, mechanical power, seasons | vssurvivalmod | vsessentialsmod |
| Loot spawning and persistent economy | DayZ-Central-Economy | sp-tarkov/server |
| Extraction shooter: raids, traders, quests | sp-tarkov/server | sp-tarkov/server-csharp |
| Open-world NPC simulation (A-Life) | OpenXRay | Pioneer |
| Stealth: light gem, alert states, sound | darkmod_src | none |
| Horror: sanity, perception, physics doors | AmnesiaTheDarkDescent | PenumbraOverture |
| MMO: threat, cooldowns, auras, loot tables | azerothcore-wotlk | TrinityCore |
| Mounts, ECS abilities, recipes, loot lottery | veloren | none |
| Car-soccer ball impulse, boost | RocketSim | none |
| Golf ball flight, wind, lie | mariogolf64 | none |
| Football team AI, passing, tackling | GameplayFootball | smstrikers-decomp |
| Life sim: calendar, villager schedules | ac-decomp | none |
| Anti-gravity racing, weapons | wipeout-rewrite | none |
| Orbital flight, trade economy | pioneer | oolite |
| Tank combat, flags | bzflag | none |
| Class-based team FPS | Source SDK 2013 (TF2 slice) | none |

## Candidate list

Rating: value to the catalog, 1 to 5 stars. Platform and kind are the expected catalog values. The scout confirms them.

### Phase 1 — Naval ✅ partly done

| # | Repository | Platform / kind | New mechanics | Value | State |
| --- | --- | --- | --- | --- | --- |
| 1 | `R44VC0RP/ryanship` | Web / Flash, original-source | Gerstner sea, probe buoyancy, sail throttle, cannons, lead-aim solver, authoritative server | ⭐⭐⭐⭐ | ✅ 20 cards, PR #14 |
| 2 | `storm-devs/storm-engine` (archived) | PC / DOS, original-source | Sail and rigging physics (`src/libs/rigging`), sea surface (`src/libs/sea`), ship AI (`src/libs/sea_ai`), sailors | ⭐⭐⭐⭐⭐ | todo |
| 3 | `storm-devs/sd-teho-public` | PC / DOS, original-source | Cannon reload, fleet commands, boarding, crew and food, sieges, trade fleets | ⭐⭐⭐⭐⭐ | todo |
| 4 | `kapoost/sail` | PC / DOS, original-source | Wind, sail trim, tacking, rudder physics (ryanship has none of these) | ⭐⭐⭐ | todo |
| 5 | `Elkhan-Isayev/corsairs` | PC / DOS, original-source | Wind and sail model, batteries, boarding, market | ⭐⭐⭐ | todo |

### Phase 2 — Survival, crafting and open-world sandbox

| # | Repository | Platform / kind | New mechanics | Value | State |
| --- | --- | --- | --- | --- | --- |
| 6 | `BohemiaInteractive/DayZ-Script-Diff` | PC / DOS, original-source (official scripts) | Inventory and attachments, hunger, disease, injuries, base building, vehicles | ⭐⭐⭐⭐⭐ | todo |
| 7 | `BohemiaInteractive/DayZ-Central-Economy` | PC / DOS, original-source (XML config) | Loot nominal and minimum counts, lifetimes, restock timers. Config only: nodes may have an empty `functions` array | ⭐⭐⭐⭐ | todo |
| 8 | `anegostudios/vssurvivalmod` | PC / DOS, original-source | Crafting, metallurgy, mechanical power, farming, food spoilage, animal behavior | ⭐⭐⭐⭐⭐ | todo |
| 9 | `anegostudios/vsessentialsmod` | PC / DOS, original-source | Entity health and hunger behaviors, weather, seasons, temperature | ⭐⭐⭐⭐ | todo |
| 10 | `veloren/veloren` | PC / DOS, original-source | Mounting and riding, ability system, recipes, loot lottery, NPC simulation | ⭐⭐⭐⭐⭐ | todo |
| 11 | `VoxeLibre/VoxeLibre` | PC / DOS, original-source | Hunger and sprint, mob AI, boats, minecarts, brewing | ⭐⭐⭐ | todo |
| 12 | `Hetchell/SurvivalcraftDecompiled` | Mobile, decompilation | Voxel survival, temperature, wetness, creature AI | ⭐⭐ | todo |

### Phase 3 — Shooters, stealth and horror

| # | Repository | Platform / kind | New mechanics | Value | State |
| --- | --- | --- | --- | --- | --- |
| 13 | `sp-tarkov/server` (archived) | PC / DOS, engine-reimplementation | Raid loot generation, traders, quests, insurance, hideout, flea market | ⭐⭐⭐⭐⭐ | todo |
| 14 | `OpenXRay/xray-16` | PC / DOS, source-port | A-Life NPC simulation, anomalies, artifacts, weapon wear, radiation | ⭐⭐⭐⭐⭐ | todo |
| 15 | `stgatilov/darkmod_src` | PC / DOS, original-source | Light-gem visibility, alert states, hiding-spot search, sound propagation, frob, blackjack | ⭐⭐⭐⭐⭐ | todo |
| 16 | `FrictionalGames/AmnesiaTheDarkDescent` | PC / DOS, original-source | Sanity, enemy perception, physics door and drawer grabbing, lantern oil | ⭐⭐⭐⭐⭐ | todo |
| 17 | `FrictionalGames/PenumbraOverture` | PC / DOS, original-source | Physics interaction, hiding, stamina | ⭐⭐⭐ | todo |
| 18 | `ValveSoftware/source-sdk-2013` (TF2 slice, new id `team-fortress-2`) | PC / DOS, original-source | Class stats, capture points, uber charge, sentry building, rocket jump | ⭐⭐⭐⭐ | todo |
| 19 | `BZFlag-Dev/bzflag` | PC / DOS, original-source | Tank physics, flag power-ups, capture the flag | ⭐⭐⭐ | todo |

### Phase 4 — RPG, MMO and life sim

| # | Repository | Platform / kind | New mechanics | Value | State |
| --- | --- | --- | --- | --- | --- |
| 20 | `azerothcore/azerothcore-wotlk` | PC / DOS, engine-reimplementation | Threat tables, spell cooldowns and auras, loot tables, reputation | ⭐⭐⭐⭐⭐ | todo |
| 21 | `ACreTeam/ac-decomp` | GameCube, decompilation | Real-time calendar and weather, villager schedules, fishing, bug catching | ⭐⭐⭐⭐ | todo |

### Phase 5 — Sports and vehicles

| # | Repository | Platform / kind | New mechanics | Value | State |
| --- | --- | --- | --- | --- | --- |
| 22 | `ZealanL/RocketSim` | PC / DOS, engine-reimplementation | Car-ball impulse, boost pads, jump and flip, ball prediction | ⭐⭐⭐⭐⭐ | todo |
| 23 | `monde-lointain/mariogolf64` | Nintendo 64, decompilation | Ball flight, wind, lie and terrain, shot meter | ⭐⭐⭐⭐⭐ | todo |
| 24 | `BazkieBumpercar/GameplayFootball` | PC / DOS, original-source | Team AI tactics, passing, tackling, ball model | ⭐⭐⭐⭐ | todo |
| 25 | `phoboslab/wipeout-rewrite` | PC / DOS, engine-reimplementation | Anti-gravity ship physics, weapons, ship AI, track sections. Check the README license | ⭐⭐⭐⭐ | todo |
| 26 | `yannicksuter/smstrikers-decomp` | GameCube, decompilation | Arcade soccer, power-ups, super strikes | ⭐⭐⭐ | todo |
| 27 | `pioneerspacesim/pioneer` | PC / DOS, original-source | Orbital frames, trade economy, factions | ⭐⭐⭐⭐ | todo |
| 28 | `leezer3/OpenBVE` | PC / DOS, original-source | Train traction and braking, signalling, train protection | ⭐⭐⭐ | todo |
| 29 | `RigsOfRods/rigs-of-rods` | PC / DOS, original-source | Soft-body vehicle, boat and aircraft physics | ⭐⭐⭐ | todo |
| 30 | `STJr/SRB2` | PC / DOS, original-source | Momentum platforming, loops, spin dash | ⭐⭐⭐ | todo |

### Backlog (map only after Phases 1 to 5)

- `NeilP211/exfil` ⭐⭐: an extraction-shooter prototype with 1 star. Phase 3 item 13 covers the same mechanics.
- `sp-tarkov/server-csharp` ⭐⭐: a C# twin of item 13. Map one of the two only.
- `TrinityCore/TrinityCore` ⭐⭐: a twin of item 20. Map one of the two only.
- `FrictionalGames/AmnesiaAMachineForPigs` ⭐⭐: same engine and mechanics as item 16.
- `OoliteProject/oolite`, `hackcraft-de/linwarrior` (mech sim), `tim-tim707/SW_RACER_RE` (podracer), `LLONSIT/Wave-Race-64` (73.9% matched).

### Needs João's decision

- ⚠️ `thug1src/thug`: leaked Neversoft source and the only skate trick-system source found. It is a DMCA risk, like the CoD4 repository that was removed in #11.

### Rejected

| Candidate | Reason |
| --- | --- |
| Terraria, Stardew Valley, Mindustry, OpenRCT2, OpenTTD, Cataclysm DDA, RimWorld | ❌ 2D or isometric 2D (3D-only rule) |
| Hades, Hades II | ❌ isometric game with 2D-sprite art. The repositories hold mod tooling, not game source |
| Barony | ❌ levels are a 2D tile grid |
| Raft | ❌ the source is access-gated and not on GitHub |
| Valheim (`Blaakan/MC_Valheim`), Lethal Company modding wiki, Risk of Rain 2 diff guide | ❌ documentation or local-decompile guides, with no pinned gameplay source to cite |
| Source SDK 2013 HL2 slice, Doom 3 BFG, OpenMW, Ocarina of Time, Super Mario 64 | ✅ already in the catalog (only the TF2 slice is new, item 18) |

## Discovery sources (Phase 6)

Read these indexes for more 3D candidates. Commit only mapped games (`README.md` "Candidate intake": unreviewed repository lists are never committed).

- `SubmitGame/awesome-decomp-games`: 3,000+ projects with a machine-readable `data/games.json`. Filter it to 3D platforms and to repositories with matched or readable source.
- `madpai/game-decomp-compendium`: about 790 projects.
- The `commercial-game-sources` GitHub organization: released commercial source code.
- `smshahbaj/awesome-open-source-games`: open-source games by genre.

## Procedure (per game)

1. Clone at HEAD into `.sources/<id>` and record the full SHA.
2. Record the README license in the PR body. Stop and ask João only for leaked source.
3. Write `data/games/<id>.json` per `scripts/scout/BRIEF.md`: at least 10 cards, each constant with unit and timestep, and each source `path:line` holding the literal.
4. Add one catalog row: tier 1, platform, kind, rating, genre and an optional subgenre. Survival games use genre `simulation` with subgenre `survival`. The genre vocabulary stays closed.
5. Run `node scripts/validate.mjs --game <id> --source .sources/<id> --isolated` until it passes.
6. Commit by path (`data/games/<id>.json data/catalog.json`), push, and tick the row in this PRD.

## Acceptance criteria

- [ ] AC1: Phase 1 naval: games 1 to 5 mapped (1/5).
- [ ] AC2: Phase 2 survival: games 6 to 12 mapped.
- [ ] AC3: Phase 3 shooters, stealth and horror: games 13 to 19 mapped.
- [ ] AC4: Phase 4 RPG, MMO and life sim: games 20 and 21 mapped.
- [ ] AC5: Phase 5 sports and vehicles: games 22 to 30 mapped.
- [ ] AC6: every gap in the matrix has at least one mapped game.
- [ ] AC7: `npm test`, `npm run check:data` and `npm run validate` pass locally, with results recorded in the PR.
- [ ] AC8: release chain done (`threenative-release-chain` skill: merge, then a `v*` tag), and this file moved to `docs/PRDs/done/` with `git mv`.

A repository that cannot support 10 real 3D-gameplay cards is not padded. Move it to "Rejected" with the reason, and promote its backup.

## Non-goals

- No TypeScript mechanic implementations or `mechanics/` folder in this repository. Cards stay prose plus cited constants.
- No schema or genre-vocabulary change.
- No 2D games.
