/* Nothing half-added: every character, errand and event is complete, in every language.
   This file fails with a clear message when something is missing, so it doubles as a checklist. */
import { farBoards } from '../src/view/billboards.js';
import { buildStreet } from '../src/rules/street.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHARACTERS, lineUp } from '../src/content/characters/index.js';
import { RELEASE } from '../src/content/release.js';
import { TITLES } from '../src/content/titles.js';
import { ERRANDS } from '../src/content/errands.js';
import { PROPS } from '../src/content/props.js';
import { CAMERAS } from '../src/content/cameras.js';
import { EVENTS } from '../src/rules/events.js';
import { TUNE } from '../src/rules/tune.js';
import { FORMAL, LANGUAGES } from '../src/ui/i18n.js';
import { Sound } from '../src/ui/sound.js';
import { createLines } from '../src/ui/narrator.js';
import { createReactions } from '../src/view/reactions.js';
import { createKit } from '../src/view/kit.js';

const { en } = LANGUAGES;
/* enough of three.js for the kit to load */
const fakeThree = new Proxy({}, { get: () => class {} });
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
/* the shape of an object: its keys, all the way down */
const shape = (v) =>
  Array.isArray(v)
    ? v.length && typeof v[0] === 'object'
      ? v.map(shape)
      : 'list'
    : v && typeof v === 'object'
      ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
      : typeof v;

for (const c of CHARACTERS)
  test(`character: ${c.id}`, () => {
    for (const key of ['hx', 'hz', 'ox', 'v']) assert.equal(typeof c.body[key], 'number', `body.${key}`);
    assert.ok(c.powerTime > 0, 'powerTime');
    assert.equal(typeof c.draw, 'function', 'draw');
    assert.equal(typeof c.power, 'function', 'power');
    for (const lang of Object.keys(LANGUAGES)) {
      assert.ok(c.words[lang], `words.${lang}`);
      for (const key of ['name', 'kind', 'power', 'joke']) assert.ok(c.words[lang][key], `words.${lang}.${key}`);
      assert.deepEqual(shape(c.words[lang]), shape(c.words.en), `words.${lang} and words.en should have the same lines`);
    }
    assert.ok(existsSync(new URL(`assets/who-${c.id}.png`, root)), `assets/who-${c.id}.png`);
  });

test('every character file is in the list', () => {
  const files = readdirSync(new URL('src/content/characters/', root))
    .filter((f) => f !== 'index.js')
    .map((f) => f.replace('.js', ''));
  assert.deepEqual(files.sort(), CHARACTERS.map((c) => c.id).sort());
});

test('the release only lists things that exist', () => {
  for (const id of RELEASE.errands) assert.ok(ERRANDS[id], id);
  if (RELEASE.characters !== 'all')
    for (const id of RELEASE.characters)
      assert.ok(
        CHARACTERS.some((c) => c.id === id),
        id,
      );
  assert.ok(RELEASE.errands.length && RELEASE.characters.length);
});

test('every title has its words', () => {
  for (const words of Object.values(LANGUAGES)) for (const [id] of TITLES) assert.ok(words.titles[id], id);
});

test('all languages have the same words', () => {
  for (const [lang, words] of Object.entries(LANGUAGES)) assert.deepEqual(shape(words), shape(en), lang);
});

test('every errand and camera has its words', () => {
  for (const words of Object.values(LANGUAGES)) {
    for (const id of Object.keys(ERRANDS)) {
      for (const key of ['name', 'sub', 'closes', 'start', 'win', 'closed', 'share']) assert.ok(words.goals[id]?.[key], `goals.${id}.${key}`);
      assert.ok(words.world.arrive[id] && words.world.shopSign[id], `world words for ${id}`);
      assert.equal(typeof ERRANDS[id].building, 'function');
    }
    for (const id of Object.keys(CAMERAS)) assert.ok(words.views[id], `views.${id}`);
  }
  assert.ok(TUNE.time > 0);
});

test('the texts used by the page exist', () => {
  const at = (path) => path.split('.').reduce((o, key) => o?.[key], en);
  for (const [, path] of read('index.html').matchAll(/data-t="([\w.]+)"/g)) assert.equal(typeof at(path), 'string', path);
});

test('pictures, sounds and narrator only listen to events that exist', () => {
  /* the tables are only listed here, never played, so they need nothing real to work with */
  const { reactions } = createReactions({ character: CHARACTERS[0], lang: 'en' });
  for (const [where, names] of [
    ['view/reactions.js', Object.keys(reactions)],
    ['ui/narrator.js', Object.keys(createLines({}))],
    ['ui/sound.js', Sound.names],
  ])
    for (const name of names) assert.ok(EVENTS[name], `${where} listens to "${name}", which is not in rules/events.js`);
});

test('the pixel font has every letter drawn in the street', () => {
  const { F } = createKit({ T: fakeThree, street: { seed: 1 } });
  const check = (v, where) => {
    if (typeof v === 'string') for (const letter of v) assert.ok(letter === ' ' || F[letter], `no pixel letter for "${letter}" in "${v}" (${where})`);
    else if (v) Object.values(v).forEach((x) => check(x, where));
  };
  for (const [lang, words] of Object.entries(LANGUAGES)) {
    const { adHead, ads, ...rest } = words.world,
      posters = [adHead, ...ads.flat()].map((line) => line.toUpperCase()); /* billboards print in capitals */
    check({ ...rest, posters }, `words/${lang}.js`);
    for (const c of CHARACTERS) check(c.words[lang].say, `characters/${c.id}.js`);
  }
});

test('rules and content never touch the page or three.js', () => {
  for (const dir of ['src/rules/', 'src/content/'])
    for (const file of readdirSync(new URL(dir, root), { recursive: true }).filter((f) => f.endsWith('.js'))) {
      const code = read(dir + file);
      assert.ok(!/\b(document|window|THREE)\b\./.test(code), `${dir}${file} uses the page`);
      if (dir === 'src/rules/') assert.ok(!/from '\.\.\/(view|ui)\//.test(code), `${file} imports pictures or screens`);
    }
});

test('most streets have the first billboard, and never twice', () => {
  let streets = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const firsts = farBoards({ seed, end: 190 }).filter((b) => b.ad === 0).length;
    assert.ok(firsts <= 1);
    streets += firsts;
  }
  assert.equal(streets, 80);
});

test('no street shows the same slogan twice', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const slogans = en.world.ads.length,
      near = buildStreet(seed).boards.map((_, i) => 1 + ((seed + i) % (slogans - 1))),
      all = [...near, ...farBoards({ seed, end: 190 }, slogans).map((b) => b.ad)];
    assert.equal(new Set(all).size, all.length, `street ${seed}: ${all}`);
  }
});

test('accents and cedillas are not cut off at the edge of a sign', () => {
  let canvas, dots;
  const before = globalThis.document;
  globalThis.document = {
    createElement: () => (canvas = { getContext: () => ({ scale() {}, fillRect: (x, y, w, h) => dots.push({ x, y, w, h }) }) }),
  };
  try {
    const { tex } = createKit({ T: fakeThree, street: { seed: 1 } });
    for (const pad of [0, 1, 2]) {
      dots = [];
      tex(['ÉÃÕÂ', 'ÇÁ'], '#000', null, pad);
      for (const d of dots) assert.ok(d.y >= 0 && d.y + d.h <= canvas.height / 4, `pad ${pad}: a dot at row ${d.y} is outside`);
    }
  } finally {
    globalThis.document = before;
  }
});

test('shared links and installed icons point at pictures that exist', () => {
  const [, shared] = read('index.html').match(/property="og:image" content="([^"]+)"/);
  assert.match(shared, /^https:\/\//, 'og:image needs the full address');
  assert.ok(existsSync(new URL(shared.slice(shared.indexOf('assets/')), root)), shared);
  for (const { src, sizes } of JSON.parse(read('manifest.webmanifest')).icons) {
    const png = readFileSync(new URL(src, root));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes, src);
  }
});

test('every full address of the game is the one in CNAME', () => {
  const home = `https://${read('CNAME').trim()}/`;
  for (const file of ['index.html', 'README.md', 'README.pt.md', '.github/workflows/site.yml'])
    assert.ok(read(file).includes(home), `${file} should point at ${home}`);
  for (const [, url] of read('index.html').matchAll(/property="og:(?:url|image)" content="([^"]+)"/g)) assert.ok(url.startsWith(home), url);
});

test('everything the game needs is saved for offline play', () => {
  const listed = [.../const FILES = \[([^\]]*)\]/.exec(read('sw.js'))[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  /* pictures that only other sites and the README ask for */
  const elsewhere = ['assets/share.png', 'assets/icon-readme.png'];
  const under = (dir) =>
    readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && !entry.name.endsWith('.txt'))
      .map((entry) => relative(fileURLToPath(new URL('../', import.meta.url)), join(entry.parentPath, entry.name)));
  const needed = ['./', 'manifest.webmanifest', 'vendor/three.min.js', ...['assets', 'css', 'src'].flatMap(under)];
  assert.deepEqual(listed.toSorted(), needed.filter((file) => !elsewhere.includes(file)).toSorted(), 'update FILES in sw.js');
});

test('every character says how tall they are', () => {
  for (const c of CHARACTERS) assert.ok(c.body.height > 0.8 && c.body.height < 2.2, `${c.id}: body.height in meters`);
});

/* without its own line, bumping into it is called a pole */
test('what belongs on the sidewalk has its own words for a bump', () => {
  for (const [kind, prop] of Object.entries(PROPS))
    if (prop.belongs) for (const words of Object.values(LANGUAGES)) assert.ok(Array.isArray(words.say[kind]) && words.say[kind][0], kind);
});

test('whoever is on wheels has their own answer to the garage question', () => {
  for (const { id, words } of CHARACTERS)
    for (const lang of Object.keys(LANGUAGES)) assert.equal(Boolean(words[lang].garage), ['chair', 'bike', 'parent'].includes(id), `${id} ${lang}`);
});

test('Santa comes first until Christmas, and last after it', () => {
  const on = (month, day) => lineUp(CHARACTERS, new Date(2026, month - 1, day)).map((c) => c.id);
  for (const day of [1, 24, 25]) assert.equal(on(12, day)[0], 'santa', `${day} December`);
  for (const [month, day] of [
    [12, 26],
    [12, 31],
    [1, 1],
    [11, 30],
  ])
    assert.equal(on(month, day).at(-1), 'santa', `${day}/${month}`);
});

test('"What\'s new" is up to date, short and in every language', () => {
  assert.equal(RELEASE.version, JSON.parse(readFileSync('package.json', 'utf8')).version);
  assert.equal(RELEASE.news[0], RELEASE.version);
  assert.ok(RELEASE.news.length <= 3);
  for (const words of [...Object.values(LANGUAGES), ...Object.values(FORMAL)])
    for (const version of RELEASE.news) assert.ok(words.news[version], version);
});
