# Add a character

1. **Copy a file.** In `src/content/characters/`, copy the character closest to yours, for example `child.js` to `nurse.js`.
2. **Change what is in it:**
   - `id`: the file name, `nurse`.
   - `body`: half the width (`hz`) and half the length (`hx`) in meters, how far the shape reaches ahead of the person (`ox`, for a stroller), walking speed (`v`), and how tall they are (`height`, in meters). The width decides where the character fits; somebody short is hidden from drivers by a car parked near a crossing.
   - `traits`, only if needed: `wheels` (ramps only), `vip` (everybody hurries), `police` (their own odds that the police answer, come and act, in place of the ones in `rules/tune.js`), `soothe` (comfort counts more), `reads` (knows the poem about the stone, and recites it), `scratches` (when a gap leaves less room to spare than this many meters, a car close by gets a scratch and the character pays for the paint), `roadCost` (how many times over the road wears on patience), `stopsClock` (the clock and patience wait while the power works).
   - `powerTime`: how many seconds the power holds the player still. Make it as long as the animation.
   - `words`, in every language: `name`, `kind`, `power`, `joke`. Optional: `after` (the narrator's line when the power is used), `start` (said at the beginning), `road` (when forced into the road), `leave` (after walking through a house). `say` holds the shouts, drawn in pixel letters: capitals only. `say.inside` is what is heard through the wall.
   - `draw(kit)`: clothes and hair. `person({...})` does most of it; its options are listed in `src/view/people.js`. Add boxes with `new MeshBuilder().box(x, y, z, width, height, depth, color)`, explained in `src/view/kit.js`. The figure may also carry `stride` (how fast the legs go), `seated: true` (no bouncing), and on `parts.armL` or `parts.armR` `fix: 1` (the arm stays where you put it) or `slow: 1` (a cane).
   - `power(kit, c, x, z0, say, turn)`: what happens to the car `c`, which stands at `x`, `z0`. `turn` counts from 0, for somebody with more than one power (see `elder.js`; then `after` is a list). Finish with it gone or flat.
   - `animate(me, { swing, moving, speed, dt, now, abyss })`, optional: anything else that moves while walking, like wheels or a dog. `abyss`: there is no road, only the drop. Whoever comes along uses `createFollower` from `src/view/follow.js`, as in `walker.js` and `family.js`.
   - `season`, optional: a month from 1 to 12 in which this character comes first in the list. `seasonEnds`, optional: the last day of that month this still holds.
   - `leaveHouse(kit, half, say)`, optional: a special way out of a house, like Santa's chimney.
3. **Add it to the list** in `src/content/characters/index.js`: one import, one name, before Santa, who stays last outside his season. And to `src/content/release.js`, so that players can choose it.
4. **Add a portrait**, 56 × 56 pixels: `assets/who-nurse.png`.
5. **Run `npm test`.** It says what is missing, and checks that the character can finish every street.

Tools you can use in a power, all from `kit`:

| | |
|---|---|
| `tween(seconds, k => ...)`, `wait(seconds)` | movement over time, with `k` going from 0 to 1; use with `await` |
| `me`, `myPlace()` | the character's figure, and where it stands |
| `off` | moves the figure without moving the player (`off.x`, `off.y`, `off.z`, `off.rz`). **Set it back to 0 at the end** |
| `bubble(text, x, y, z, seconds, who)` | a speech bubble |
| `puff(x, y, z, amount, speed)`, `drip(x, y, z)`, `jolt(strength)` | dust, drops, a shaking camera |
| `leave(c)`, `flatten(c)` | drive away; or stay flat enough to walk over |
| `prop(name, make)` | an object you bring along, made once |

Keep characters invented. They are types, not portraits of real neighbors.
