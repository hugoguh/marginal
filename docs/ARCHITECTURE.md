# How the code is organised

Plain JavaScript modules. No build step, no framework, nothing to install to play.

```
index.html              the page
src/main.js             joins everything; read this first
sw.js                   keeps a copy on the player's device, for when there is no connection
src/rules/              the game, with no pictures, sound or words
src/content/            the things you are most likely to change
src/view/               three.js: draws what the rules say
src/ui/                 screens, buttons, narrator, sound
tests/                  run with: npm test. tests/browser with: npm run test:browser
```

## One direction only

```
content  →  rules  →  events  →  view, sound, narrator
                 ↖  input
```

- The **rules** move the game on, 60 steps a second, and never know who is watching. They run in Node, which is how the tests play the game.
- What happened comes out as **events**, listed in `src/rules/events.js`: a name and a few numbers or ids. Never words, never pictures.
- The **view**, the **sounds** and the **narrator** each have a table with one entry per event they care about. They ignore the others and never write to the game.
- Things that move all the time (position, traffic, patience) are read from the game `G` each frame.

## The rules, in parts

`src/rules/game.js` holds the state `G` and the order of one step. The work is in small `createX(kit)` parts, and each can only use the ones above it:

| Part | Does |
|---|---|
| `mood.js` | patience, and the streak |
| `space.js` | what is solid, what fits, what is near. Changes nothing |
| `way.js` | whether a body can still get to the end. The police ask before they park, and so do the tests |
| `actions.js` | the four buttons: what they act on, and doing it |
| `calls.js` | the phone, who answers, and the signs the council puts up |
| `finds.js` | pastries, the stone, new cars, hints |
| `walking.js` | movement, curbs, shutters, tight gaps, planks |
| `traffic.js` | moving cars, and whether they stop at a crossing |

`street.js` builds a street from blocks, `tune.js` has the numbers, `events.js` the list of events.

`tests/replay.test.js` has whole walks recorded. If you tidy the rules, it must stay green. If you change how the game plays, or how streets are built, record them again with `npm run record`.

## Where to change what

| I want to... | Go to |
|---|---|
| add or change a character | `src/content/characters/`, see [ADD_A_CHARACTER.md](ADD_A_CHARACTER.md) |
| add a way to block the sidewalk | `src/content/blocks.js` (and `props.js` for a new kind of object) |
| add a new kind of building | `kinds` in `src/view/scenery.js`, then use its name in `b.seg()` |
| move the game to another town | `src/content/cities/`, see [CHANGE_THE_CITY.md](CHANGE_THE_CITY.md) |
| add an errand | `src/content/errands.js`, then `goals` and `world` in `src/content/words/` |
| change a joke or a translation | `src/content/words/en.js` and `pt.js`. What only makes sense in this town, like the slogans, is in its folder in `src/content/cities/` |
| change how somebody formal is addressed | `src/content/words/pt-formal.js` holds only the lines that differ. A character asks for it with `formal: true` |
| add a language | copy a file in `src/content/words/`, list it in `src/ui/i18n.js`, add it to each character. Its `self` is the name on the language button. New accents go in `src/view/kit.js`. |
| change a camera (also the one that watches signs come down, and the one that keeps you in view behind a corner) | `src/content/cameras.js`, and its name under `views` in the words |
| change the opening screens | `src/content/openings.js` |
| make it easier or harder, or change the points | `src/rules/tune.js` |
| add a file the game loads | also list it in `FILES` in `sw.js`, or it is missing without a connection |
| choose what is in this release | `src/content/release.js`: which characters and errands players see |
| change the colors | sky, light, houses, stone and flowers: the town's folder. Cars: `src/content/looks.js` |
| change the pixel filter | `src/view/post.js` (outlines, glow, palette) |
| change the silly titles at the end | `src/content/titles.js`, and `titles` in the words |

`npm test` tells you what you forgot: a missing translation, a portrait, a street somebody cannot finish.

## Coordinates

Meters. `x` runs along the street. `z` runs across it: the wall is at -2.6, the curb at 0, the road is above 0. `y` is up.

## The same street every time

A street is made from a number (the seed). Each block has dice of its own, so changing one block does not change the ones after it. Adding a block to the shuffle does change the streets; `tests/street.test.js` notices, so that it is never an accident. The title screen uses a written list of blocks instead.

## The kit

`src/view/` is a set of `createX(kit)` functions. Each one takes what it needs from `kit` and hands back what it adds. `stage.js` calls them in this order, so a part can only use the ones above it:

| Part | Adds |
|---|---|
| `kit.js` | `MeshBuilder` (boxes), `plate` and `tex` (pixel lettering), `random` and `pick` (dice that repeat) |
| `light.js` | `scene`, `sun` |
| `buildings.js` | `house`, `stoneWall`, `hedge`, `tree`, `pole`... each draws into a mesh |
| `scenery.js` | the ground, the row of buildings, the far side, the sky, the abyss |
| `vehicles.js`, `signs.js`, `people.js` | `car`, `cars`, `signs`, `signMesh`, `person`, `part`, `SKIN` |
| the character | `me` |
| `effects.js` | `tween`, `bubble`, `puff` and the other tools for powers |
| `visitors.js` | the police, the cousin, Captain Crosswalk |
| `reactions.js` | what is shown for each event |
| `billboards.js` | the tourism boards and their photos |

Names you will meet: `T` is three.js, `G` is the running game, `S` or `street` is the street, `m` is a mesh being built, `hx` and `hz` are half a length and half a width. Characters draw themselves with the same kit, so their files need no imports and also load in Node.
