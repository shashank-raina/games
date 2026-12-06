# CLAUDE.md

Guidance for Claude Code working in this repository.

## What this repo is

A collection of small browser games and game tools, served as static files from GitHub Pages. Currently two games: `tilescore.html`, a word-game scorekeeper, and `rarefight.html`, a two-player category word duel.

## Hard constraints

These are the point of the repo, not preferences:

- **One self-contained HTML file per game.** Markup, CSS and JavaScript in the same file. No separate stylesheets or scripts.
- **No build step.** No bundler, no transpiler, no `package.json`, no `node_modules`. Editing the file and refreshing the browser is the whole workflow.
- **No frameworks or libraries.** Vanilla JavaScript. If something needs React, it doesn't belong here.
- **No network dependency for core function.** A game must be fully playable offline. Network calls are allowed only for optional extras, and must fail gracefully with a visible message — never a broken state or a silent hang. Tile Score's live table is one such extra.

Web fonts loaded from Google Fonts are the one accepted exception, and every font stack must name a real local fallback.

`index.html` is the site landing page listing every game. Adding a game means adding a card to it — same felt-and-tiles styling, no framework.

## External APIs

Tile Score looks words up against `freedictionaryapi.com` (Wiktionary data, CORS enabled, no key, 1,000 requests/hour per IP), falling back to `api.dictionaryapi.dev` when the first doesn't respond. The response shapes differ — the primary nests definitions under `entries[].senses[].definition`, the fallback under `meanings[].definitions[].definition` — so both paths need handling whenever that code is touched.

Two things not to drop:

- **Attribution is a licence condition.** Wiktionary data is CC BY-SA 4.0, and the API asks for a visible credit and a link back to the source entry. The colophon at the foot of the page and the Wiktionary link on a found word both exist for that reason.
- **Results are cached in localStorage**, so a repeated word costs nothing and works offline. Keep the cache when changing the lookup, and tolerate older cached entries that lack newer fields.

Every lookup must degrade to a visible, actionable message rather than a hang, and the rest of the app must stay fully usable when the dictionary is unreachable.

## Target environment

iOS Safari on a phone is the primary target — these get played at a table, one-handed. Desktop is secondary.

- Everything must work at 375px wide
- Tap targets no smaller than 40px
- Include the `apple-mobile-web-app-*` meta tags so Add to Home Screen works
- Test the full-screen home-screen mode, not just the browser tab

## Persistence

Use `localStorage`, wrapped in `try`/`catch` — Private Browsing throws on write, and the game must keep working when it does.

Namespace keys per game: `tilescore:game`, `tilescore:backup`, `tilescore:pad`, `tilescore:roster`, `tilescore:dict`. Never bare keys like `game` or `state`.

Tile Score's save is `{v: 2, game, archive, live}`. Scores are never stored: they are the sum of the turn log, so any turn can be corrected. Every change goes through `commit(name, args)` and an entry in `OPS`, which is what makes undo/redo and live table syncing work. Add new changes the same way rather than editing `state.game` directly. `upgrade()` brings v1 saves (players with stored scores, log by player index) forward with identical totals.

Store the whole game state as one JSON blob under one key rather than spreading it across many. When loading an older save, guard for fields that didn't exist yet:

```js
if (!state.archive) state.archive = [];
```

Never break someone's saved game with a schema change.

## Code style

- ES5-flavoured vanilla JS: `var`, `function`, no arrow functions or template literals. It reads consistently with what's there and sidesteps any old-browser surprises.
- Wrap each game's script in an IIFE
- Build DOM with `createElement` and `textContent`. Never `innerHTML` with interpolated values.
- Keep rendering in named `renderX()` functions that read from a single `state` object, with one `renderAll()` that calls them
- CSS custom properties at `:root` for the palette; no hardcoded hex values scattered through rules
- Respect `prefers-reduced-motion` and keep visible `:focus-visible` outlines

## Game rules matter

These tools get used to settle arguments, so the rules logic has to be right.

For Tile Score specifically: the 50-point bonus is added *after* word multipliers, never multiplied. Blanks score zero but still take the word multiplier. Word multipliers stack multiplicatively — two double-word squares is 4×.

If a rule varies between rule sets (challenge penalties differ between North American and Collins play, for instance), don't have the app assert one. Leave it to the table.

## Testing

There's no test suite. Before committing:

1. Open the file in a browser and play a full round
2. Check the arithmetic by hand against a known score
3. Reload to confirm state restored correctly
4. Narrow the window to phone width
5. Run the script through `node --check` to catch syntax errors

## Deployment

Cloudflare Workers Builds deploys the repo on every push. The Worker is called `games` and serves the repo root as static assets: `wrangler.jsonc` points it at `./`, and `.assetsignore` keeps the docs, config, `worker.js` and `.git` out of the upload. Pushes to `main` go to production; other branches upload a preview version. There is no build step and still no `package.json`.

`worker.js` is the one exception to "no server". It runs only for `/api/*` (`run_worker_first`), so every game file is still served straight from assets. It backs Tile Score's live tables: one Durable Object (`TableRoom`, SQLite-backed, binding `TABLES`) per five-character table code, holding the shared game and a version number. `PUT` with a stale `base` version gets a 409 and the newer game; the client replays its queued change and resends. Tables delete themselves after three days idle. Keep `worker.js` plain and dependency-free. GitHub Pages serves the files but not the Worker, so live tables there show a clear message instead.

Filenames are public URLs, so renaming a file breaks anyone's home-screen shortcut — avoid it.

To check the upload locally without deploying:

```
npx wrangler deploy --dry-run
```

Adding a new game needs no deployment change: any new file in the root is served.

## Writing

UI copy in sentence case, plain verbs, no exclamation marks. Buttons say what happens when tapped: "Finish game", not "Submit". Empty states point at the next action rather than apologising.
