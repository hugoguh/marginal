/* The narrator always has something to say. A clumsy player presses everything, everywhere, as every character,
   and each line that comes out must be a real sentence in every language. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStreet, create } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { LANGUAGES, FORMAL, i18n } from '../src/ui/i18n.js';
import ptFormal from '../src/content/words/pt-formal.js';
import { createLines, createQueue } from '../src/ui/narrator.js';

/* a small random number generator, so that a failure can be repeated */
function dice(seed) {
  let n = seed;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}

function play(who, seed) {
  const r = dice(seed * 97 + 11),
    G = create({ who, street: buildStreet(seed), untimed: true, steady: true }),
    heard = [];
  let input = { x: 1, z: 0 };
  for (let k = 0; k < 60 * 90 && !G.over; k++) {
    G.patience = 90;
    if (k % 30 === 0) input = { x: r() < 0.8 ? 1 : -1, z: r() < 0.5 ? 0 : r() * 2 - 1 };
    if (k % 45 === 0) G.act(['crown', 'power', 'call', 'favor', 'enter'][Math.floor(r() * 5)]);
    if (k % 1200 === 600) G.setCliff(!G.cliff);
    G.step(input);
    for (const v of [G.x, G.z, G.patience, G.charge]) assert.ok(Number.isFinite(v), `${who}, street ${seed}: a number went missing`);
    heard.push(...G.take());
  }
  return heard;
}

const events = [];
test('every character survives a clumsy player', () => {
  for (const { id } of CHARACTERS) for (let seed = 1; seed <= 6; seed++) for (const e of play(id, seed)) events.push([id, e]);
  assert.ok(new Set(events.map(([, e]) => e.t)).size > 15);
});

for (const [lang, { say }] of Object.entries(LANGUAGES))
  test(`the narrator never runs out of words (${lang})`, () => {
    for (const [who, e] of events)
      for (const first of [() => true, () => false]) {
        const check = (line) => {
          assert.equal(typeof line, 'string', `no line for ${JSON.stringify(e)}`);
          assert.ok(line.length && !/undefined|null|NaN|\{/.test(line), `"${line}" for ${JSON.stringify(e)}`);
        };
        const me = () => CHARACTERS.find((c) => c.id === who).words[lang];
        const lines = createLines({
          words: () => say,
          me,
          tell: (l) => l !== undefined && check(l),
          recite: (l) => l !== undefined && check(l),
          shout: check,
          first,
          onCliff: () => false,
        });
        lines[e.t]?.(e);
      }
  });

test('a verse can be read, even when somebody shouts', () => {
  const said = [];
  let t = 0;
  const q = createQueue((text) => said.push([Math.round(t * 10) / 10, text])),
    wait = (seconds) => {
      for (let k = 0; k < seconds * 10; k++) {
        t += 0.1;
        q.tick(0.1);
      }
    };
  q.recite('verse');
  q.shout('tip');
  wait(1);
  q.tell('small talk');
  q.shout('LONG LIVE THE KING');
  wait(8);
  assert.deepEqual(
    said.map(([, text]) => text),
    ['verse', 'LONG LIVE THE KING', null],
  );
  const [verse, king] = said.map(([at]) => at);
  assert.ok(king - verse >= 2.4 && king - verse < 3, `the verse had ${king - verse} seconds`);
  /* without a verse, a shout comes at once */
  q.tell('small talk');
  wait(0.2);
  q.shout('NOW');
  wait(0.1);
  assert.equal(said.at(-1)[1], 'NOW');
});

test('the judge and Sr. Norberto are addressed formally in Portuguese, everybody else as "tu"', () => {
  const was = i18n.lang;
  i18n.lang = 'pt';
  for (const { id } of CHARACTERS) {
    i18n.walker = id;
    const formal = id === 'judge' || id === 'elder';
    assert.equal(i18n.words.tooNarrow, `Estreito demais para ${formal ? 'si' : 'ti'}`, id);
  }
  i18n.walker = null;
  i18n.lang = was;
});

test('the formal lines only replace lines that exist, and nothing formal is left in the informal ones', () => {
  const stray = (changes, words, path) => {
    for (const [key, value] of Object.entries(changes)) {
      assert.ok(key in words, `pt-formal.js has ${path}${key}, pt.js does not`);
      if (value.constructor === Object) stray(value, words[key], `${path}${key}.`);
    }
  };
  stray(ptFormal, LANGUAGES.pt, '');
  assert.deepEqual(Object.keys(FORMAL.pt), Object.keys(LANGUAGES.pt));
  /* the call center and the council stay formal with everybody, and so does a king's title */
  const official = ['A sua chamada é importante', 'A fechar o seu pedido', 'SUA MAJESTADE'];
  const look = (v) => {
    if (typeof v !== 'string') return Object.values(v).forEach(look);
    if (!official.some((line) => v.includes(line))) assert.ok(!/(^|[\s-])(si|lhe|seu|sua|Você)([\s.,:]|$)/i.test(v), v);
  };
  look(LANGUAGES.pt);
});

test('the end of a walk speaks to each walker in their own voice', () => {
  const { goals, title } = FORMAL.pt,
    informal = LANGUAGES.pt;
  assert.equal(informal.goals.bakery.win[0], 'Trouxeste o pão');
  assert.equal(goals.bakery.win[0], 'Trouxe o pão');
  assert.equal(informal.title, 'Hoje foste');
  assert.equal(title, 'Hoje foi');
});
