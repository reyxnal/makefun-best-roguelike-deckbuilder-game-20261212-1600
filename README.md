# THE ORRERY AT MIDNIGHT

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![make.fun rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/reyxnal/makefun-best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![make.fun reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/reyxnal/makefun-best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

**Hold a card for its planet, land it x2: conjunction doubles every card, an eclipse erases every intent — a celestial-chart deckbuilder.**

Three keepers tend the orrery, each with her own starter deck and face:
**Sister Aurel** of the sun crown (+1 Strength), **Mother Mirea** of the
crescent veil (+6 Block each turn), and **Widow Thren** of the ember mask
(foes start burning). Card art is drawn by effect family — comet-lance,
flare burst, constellation chart, supernova ring, brass aegis, card fan,
turning orrery — with the attunement motif in the corner. Every screen is drawn as an engraved celestial
chart — brass plate frame, degree ticks, cross-hatch shading.

A roguelike deckbuilder set in a brass-and-navy observatory. Three planets —
golden **Aurel**, silver-blue **Mirea**, copper **Thren** — circle the orrery
at different speeds. Every card is attuned to one planet; play it while that
planet crosses the alignment arc at the top of the dial and it lands for
**x2** and feeds the eclipse meter. The forecast always shows next turn's
alignment, so every hand is a timing puzzle. Two planets in the arc at once
is a **Conjunction** — every attunement lands x2 — and every fourth turn the
instrument runs **Retrograde**, stepping the planets backwards. Fill the
meter and trigger an **Eclipse**: every enemy intent is erased and all
foes burn.

## The night in numbers

- **270 cards (540 forms)** — 90 designs attuned to each of the 3 planets, every card with an upgraded form
- **108 foes** — 36 kinds returning stronger (plain, Gilded, Eclipsed) across 3 acts
- **12 bosses** — four guarding each act, enraging into **Phase II** at half health
- **72 charms** — passive keepsakes attuned to each planet
- **54 omen events** — 18 scenes told under each planet's light, with different prices
- **3 keepers** with distinct decks and passives · **HOLD** up to 2 cards
  across turns to wait for their alignment · bosses enrage into **Phase II**
- **24 tonics**, and **3 acts x 16 rooms** of branching map: foes, elites, omens, rest, shops, boss

## How to play

- Click a card to play it; targeted cards then ask for a foe. Keys `1`–`5`
  play hand cards, `Enter` ends the turn, `E` fires the Eclipse, `Q` holds the selected card, `H` help,
  `M` mute, `Esc` pause.
- Enemy intent badges show exactly what happens when you end the turn.
- Starburn damages foes each turn; Vulnerable means +50% damage taken;
  Weak cuts attacks by 25%; Block absorbs damage, then fades.
- Win fights to draft cards, charms and tonics. Survive all 3 acts and
  face **The Orrery Itself**.

## Run it

Static files, offline, no build step: open `game/index.html` in a browser,
or `node serve.ts` and visit the printed address. Screenshot poses live at
`?shot=cover|map|draft|boss&seed=1`. The make.fun entry program is
`node main.ts`, which copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

Built fresh for the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed.
