# Move the game to your city

Cars on sidewalks are not a local problem. Everything that makes the game look like one place is in one folder, so you can make your own.

1. **Copy the folder** `src/content/cities/vila-barbara/` and give it the name of your town, for example `src/content/cities/ponte-torta/`.
2. **Change what is in it.** In `index.js`:
   - `name`: on the council's signs. Capitals, about 15 letters. Accents are fine.
   - `crest`: the coat of arms, one letter for each pixel, with the colors below it. 18 by 18 pixels at most.
   - `houses`: colors and heights, in the order they line up. The options are at the top of `src/view/buildings.js`: old roof tiles, balconies, shutters, chimneys.
   - `stone`: the walls. Dark for lava, grey for granite, pale for limestone.
   - `flowers`, `sky`, `poster` (the billboards) and `horizon`: the water, the fields and the hills at the end of the street. No hills? Leave the list empty.

   In `words.js`, in every language: `sender` (who pays for the billboards), `slogans` (two lines each, five or more, the best one first) and `flowers` (what is said when you bump into them).
3. **Switch to it.** `src/content/city.js` has one line. Change the name of the folder there.
4. **Run `npm test`.** It says what is missing: a letter that the pixel font does not have, a crest that is not a rectangle, a slogan with one line.
5. **Take new pictures**: `assets/share.png` (what people see when they share the link) and those in `docs/images/`.

## Put it on GitHub Pages

Delete the `CNAME` file, which holds the address of this game. Push your copy to GitHub, then choose *Settings → Pages → Deploy from a branch → main → / (root)*. Change the addresses in the `og:` lines near the top of `index.html`, so that shared links show your picture, and the play links at the top of the READMEs.

## What needs more than this folder

This gives you a town with its own colors, arms, jokes and hills. Some things still need a little code, because no town has asked for them yet:

- a different horizon, such as a river with a bridge: the end of `src/view/scenery.js`
- facades with patterned tiles: `house()` in `src/view/buildings.js`
- other traffic, such as trams: `src/view/vehicles.js` for how it looks, `src/rules/traffic.js` for how it moves
- the paving, the roofs, the hedges and the trees: their colors are in `src/view/scenery.js` and `src/view/buildings.js`
- no flowers on the sidewalk: take the block called `flowers` out of `src/content/blocks.js`

Things you may also want to change, because every place has its own excuses:

- how streets are blocked: `src/content/blocks.js`. Look at your own street first.
- who is walking: `src/content/characters/`. The boy on the bicycle has a ferry horn, for instance.
- the shop at the end: `src/content/errands.js`.
- a language: `src/content/words/`, see [ARCHITECTURE.md](ARCHITECTURE.md).

The joke is about the habit, so keep real people and license plates out of it.

If you make one, we would love to see it.
