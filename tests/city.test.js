/* A town must be complete, and nothing about it may live anywhere else. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { CITY } from '../src/content/city.js';
import { LANGUAGES } from '../src/ui/i18n.js';
import { createKit } from '../src/view/kit.js';

const src = new URL('../src/', import.meta.url),
  cities = readdirSync(new URL('content/cities/', src));
/* what every town must have. The list is here, and not taken from a town, so that a missing part is always noticed */
const NEEDS = {
  poster: { head: 'string', headPaper: 'string', slogan: 'string', paper: 'string' },
  sky: { gradient: 'list', fog: 'string', sun: 'string', light: 'string', bounce: 'string' },
  stone: { mortar: 'string', stones: 'list', top: 'list' },
  flowers: { leaf: 'string', petals: 'list', boxes: 'list' },
  horizon: { water: 'string', glints: 'list', fields: 'list', hedges: 'string', walls: 'string', roofs: 'string', hills: 'list' },
};
const HOUSE = [
  'wall',
  'height',
  'trim',
  'plinth',
  'cornice',
  'corners',
  'frames',
  'closed',
  'doorColor',
  'doorPanels',
  'stains',
  'shutters',
  'chimney',
  'balcony',
  'lintels',
  'mailbox',
  'oldTiles',
];
const shape = (v) =>
  Array.isArray(v) ? 'list' : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).map((k) => [k, shape(v[k])])) : typeof v;
const { F } = createKit({ T: new Proxy({}, { get: () => class {} }), street: { seed: 1 } });

for (const name of cities) {
  const { default: city } = await import(`../src/content/cities/${name}/index.js`);
  test(`${name} has everything a town needs`, () => {
    for (const lang of Object.keys(LANGUAGES)) {
      const { sender, slogans, flowers } = city.words[lang] || {};
      assert.ok(sender && flowers, `words.${lang}: sender and flowers`);
      assert.ok(slogans.length >= 5, `words.${lang}: five slogans or more, so that no street repeats one`);
      for (const lines of slogans) assert.equal(lines.length, 2, `two lines: ${lines}`);
      for (const letter of [sender, ...slogans.flat()].join('').toUpperCase())
        assert.ok(letter === ' ' || F[letter], `no pixel letter for "${letter}"`);
    }
    const long = [...city.name].reduce((n, letter) => n + (F[letter] ? F[letter].length / 5 : 3) + 1, 0);
    assert.ok(long <= 66, `the name does not fit on the sign: ${long} pixels of 66`);
    for (const letter of city.name) assert.ok(letter === ' ' || F[letter], `no pixel letter for "${letter}" in the name`);
    const { rows, colors } = city.crest;
    for (const row of rows) {
      assert.equal(row.length, rows[0].length, `the crest should be a rectangle: ${row}`);
      for (const letter of row) assert.ok(letter === '.' || colors[letter], `no color for "${letter}" in the crest`);
    }
    assert.ok(rows.length <= 18 && rows[0].length <= 18, 'the crest does not fit on the sign');
    for (const [part, needs] of Object.entries(NEEDS)) {
      assert.ok(city[part], `${part} is missing`);
      assert.deepEqual(shape(city[part]), needs, part);
      for (const [key, v] of Object.entries(city[part])) if (Array.isArray(v) && key !== 'hills') assert.ok(v.length, `${part}.${key} is empty`);
    }
    assert.ok(city.houses.length > 3 && city.houses.every((h) => h.wall && h.height), 'houses');
    const code = readFileSync(new URL('view/buildings.js', src), 'utf8') + readFileSync(new URL('view/scenery.js', src), 'utf8');
    for (const house of city.houses)
      for (const option of Object.keys(house)) {
        assert.ok(HOUSE.includes(option), `houses have no option "${option}"`);
        assert.ok(new RegExp(`\\.${option}\\b`).test(code), `nothing draws the option "${option}"`);
      }
  });
}

test('the name, the slogans and the sender of the billboards are only in the town folder', () => {
  const own = Object.values(CITY.words).flatMap(({ sender, slogans, flowers }) => [sender, flowers, ...slogans.map((lines) => lines[0])]);
  own.push(CITY.name);
  for (const file of readdirSync(src, { recursive: true }).filter((f) => f.endsWith('.js') && !f.includes('cities'))) {
    const code = readFileSync(new URL(file, src), 'utf8').toLowerCase();
    for (const words of own) assert.ok(words.length < 10 || !code.includes(words.toLowerCase()), `"${words}" is also in src/${file}`);
  }
});
