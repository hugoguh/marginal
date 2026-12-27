/* The dry voice at the bottom of the screen. Picks a line for each event, one entry per event name. */
import { $, any, fill } from './dom.js';
import { i18n } from './i18n.js';

/* how many seconds a line stays: long lines take longer to read */
const stay = (text) => Math.max(3, text.length * 0.055);

/* what to say about each event */
export const createLines = ({ words, me, tell, recite, shout, first, onCliff }) => ({
  /* the poem, one verse per car, until the poet gives up */
  meet: (e) => recite(words().poem[e.n - 1]),
  /* here is something for the council. Said once for each kind of thing */
  tip: (e) => first('tip' + e.about) && shout(words().tip[e.about]),
  stone: () => recite(words().stone[0]),
  idle: (e) => shout(words().idle[e.why]),
  cliff: () => first('cliff') && tell(words().cliff[0]),
  /* special cars have lines of their own, told in order and then repeated from the last one */
  crown(e) {
    const own = words().crownkind[e.kind];
    shout(own ? own.find((_, i) => i === own.length - 1 || first(e.kind + i)) : fill(any(words().crown), e));
  },
  /* one line, or one for each turn of somebody with more than one power */
  power(e) {
    /* somebody whose power says it all has no line */
    if (!me().after) return;
    const after = [me().after].flat();
    shout(after[e.turn % after.length]);
  },
  favor: (e) => shout(e.by === 'captain' ? words().captain : e.on === 'sign' ? words().cousinsign : words().cousin),
  police: (e) => {
    if (e.garage) return shout(words().policegarage);
    shout(e.vip ? words().policevip : e.self ? words().policeself[Math.min(e.got, 2)] : e.legal ? words().policelegal : words().police[e.got]);
  },
  ticket: (e) =>
    shout(
      e.vip
        ? e.about === 'sign'
          ? words().ticketvip
          : words().ticketvipmind
        : fill(e.id ? any(e.about === 'sign' ? words().ticket : words().ticketmind) : words().ticketnone, e),
    ),
  deadend: (e) => shout(fill(e.vip ? words().deadendvip : any(words().deadend), e)),
  unpainted: (e) => shout(fill(words().unpainted, e)),
  enter: () => shout(any(words().enter)),
  leave: () => shout(me().leave || any(words().leave)),
  step: () => shout(words().step[0]),
  scratch: (e) => shout(words().scratch[e.n > 1 ? 1 : 0]),
  squeezed: (e) => tell(fill(any(words().squeezed), e)),
  pastry: () => first('pastry', 2) && tell(any(words().pastry)),
  /* a line for the exact thing (hydra, bollard...) if there is one, or for its family (post, door, car, sign) */
  bump(e) {
    const key = words()[e.kind] ? e.kind : e.on;
    if (words()[key] && first(key, 2)) tell(words()[key][0]);
  },
  hit: (e) => shout(words()[e.blind ? 'hidhit' : 'hit'][0]),
  fall: () => shout(words().fall[0]),
  curb: () => first('curb', 3) && tell(words().curb[0]),
  honk: () => first('honk') && tell(words().honk[0]),
  unseen: () => first('unseen', 2) && tell(words().unseen[0]),
  road: () => first('road') && tell((!onCliff() && me().road) || words().road[0]),
});

/* the lines waiting for their turn. show(text) puts one on the screen, show(null) takes it away */
export function createQueue(show) {
  const KEEP = 2.5; /* a verse is never cut off before this many seconds */
  let queue = [],
    now = null,
    shown = 0;
  return {
    clear() {
      queue = [];
      now = null;
      show(null);
    },
    /* tell: wait your turn */
    tell(text) {
      if (text && queue.length < 2) queue.push({ text, for: stay(text) });
    },
    /* recite: also wait, but a poem deserves to be finished */
    recite(text) {
      if (text) queue.push({ text, for: stay(text), verse: true });
    },
    /* shout: right now, or as soon as a verse has been readable */
    shout(text) {
      if (!text) return;
      queue = [...queue.filter((line) => line.verse), { text, for: stay(text) }];
      if (now) now.for = now.verse ? Math.min(now.for, KEEP) : 0;
      for (const line of queue) if (line.verse) line.for = KEEP;
    },
    tick(dt) {
      shown += dt;
      if (now && shown < now.for) return;
      const next = queue.shift() || null;
      if (next || now) show(next && next.text);
      now = next;
      shown = 0;
    },
  };
}

export function createNarrator() {
  let told = {},
    G = null;
  const box = $('say'),
    words = () => i18n.words.say,
    me = () => i18n.who(G.who),
    queue = createQueue((text) => {
      if (text) box.textContent = text;
      box.classList.toggle('on', !!text);
    });
  /* true for the first `times` times only */
  const first = (key, times = 1) => {
    told[key] = (told[key] || 0) + 1;
    return told[key] <= times;
  };
  const lines = createLines({ words, me, ...queue, first, onCliff: () => G.cliff });

  return {
    start(game) {
      G = game;
      told = {};
      queue.clear();
      queue.tell(i18n.words.goals[G.S.goal].start);
      queue.tell(me().start);
    },
    hear(events) {
      for (const e of events) if (lines[e.t]) lines[e.t](e);
    },
    powerReady() {
      queue.tell(words().full[0]);
    },
    tick: queue.tick,
  };
}
