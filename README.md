# Little Games

Small browser games. No apps, no accounts, no adverts — every game is a single HTML file you can open on a phone.

**[littlegames.uk](https://littlegames.uk)**

## What's here

### 🎲 Tile Score

A scorekeeper for tile-based word games. Type the word, tap the tiles that landed on premium squares, and it does the arithmetic while you argue about whether it's a real word.

**Play it:** [littlegames.uk/tilescore.html](https://littlegames.uk/tilescore.html)

- Adds up tile values as you type
- Tap a tile to mark it double letter, triple letter, or blank
- Word multipliers stack — 4×, 6×, 9× and beyond
- "Used all 7" adds the 50-point bonus, after multipliers where it belongs
- Checks words against Wiktionary and shows the meaning
- Records passes and tile exchanges as well as scoring plays
- Tap any earlier turn to correct it, or mark a word as challenged off
- Undo and redo every change, including removed players and finished games
- End game takes each rack's leftover tiles into account, using whichever rule your table plays
- Optional turn timer that passes the turn or counts overtime when it runs out
- Saved players and groups, so a regular table is one tap to set up
- Table view: big scores and a round by round score sheet
- Live table: share a code and everyone adds their own scores from their own phone
- Saves after every change and picks up where you left off, unfinished entry included

On iPhone, open it in Safari and use Share → Add to Home Screen to get it full-screen.

### 🥊 Rare Fight

A word duel for two people sharing one phone. Both get the same category and the same clock, and the rarer your answers the harder they hit.

**Play it:** [littlegames.uk/rarefight.html](https://littlegames.uk/rarefight.html)

- 40 deep categories in eight packs: rhymes, "starts with", home and life, food and drink, and more, each with well over a hundred answers
- Every answer scores as you type it: jab +1, hook +2, uppercut +3, knockout +4
- Answers not on the built-in list get a judge score the two of you agree at the reveal
- Clash rule: an answer you both gave scores nothing for either of you
- Spelling slips of a letter or two still count, and plurals match their singular
- Coins earned from points buy extra seconds or a masked hint at a rare answer
- The reveal shows a few rare answers you both missed
- Settings, names, coins and the game in progress all survive closing the tab

On iPhone, open it in Safari and use Share → Add to Home Screen to get it full-screen.

## Running it locally

Open the `.html` file in a browser. That's it.

Because iOS Safari can't open `file://` URLs, viewing on an iPhone needs a real URL — that's what the domain is for.

## Notes

Scores are stored in your browser's local storage. A live table also keeps a copy of that one game on the server so the phones can share it; tables are anonymous and deleted after three days without a change. They survive closing the tab, but they're tied to that one browser on that one device — clearing website data clears the games too.

The word checker uses [freedictionaryapi.com](https://freedictionaryapi.com), built on Wiktionary data under CC BY-SA 4.0. It's a general English dictionary rather than a tournament word list, so expect the occasional false negative, and don't let it settle a real challenge on its own.

Tile Score is an independent scorekeeping tool. It isn't affiliated with, endorsed by, or connected to the makers of any board game, and it includes no board, tiles, or word list from one. SCRABBLE is a trademark of Hasbro in the US and Canada and of Mattel elsewhere.

## Adding a game

One self-contained HTML file per game in the repo root, plus a card on `index.html`. See [CLAUDE.md](CLAUDE.md) for the conventions.
