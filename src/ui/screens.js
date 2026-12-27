/* The screens around the game: title, choosing, the end, and everything that must change with the language. */
import { $, all, el, store } from './dom.js';
import { i18n, LANGUAGES } from './i18n.js';
import { CHARACTERS, lineUp } from '../content/characters/index.js';
import { titleFor } from '../content/titles.js';
import { RELEASE } from '../content/release.js';

/* a sentence with {symbols} in it. A symbol never wraps away from the word before it */
const symbol = (name) => $('symbols').content.querySelector(`[data-symbol="${name}"]`).cloneNode(true);
const withSymbols = (text) =>
  text.split(/(\S+ \{\w+\}\S*)/).map((part, i) => {
    if (!(i % 2)) return part;
    const [, word, name, after] = part.match(/^(\S+) \{(\w+)\}(\S*)$/);
    return el('span', { className: 'whole' }, `${word} `, symbol(name), after);
  });
const at = (path) => path.split('.').reduce((o, key) => o[key], i18n.words);
export const narrowest = (G) => (G.narrow ? G.narrow + ' cm' : i18n.words.none);
/* arriving and being late depend on the errand; running out of patience does not */
export const endWords = (G) => i18n.words.goals[G.S.goal][G.over] || i18n.words.end[G.over];
export const show = (name) => {
  document.body.dataset.screen = name;
};
export const showing = () => document.body.dataset.screen;

/* who is in this release; somebody in season comes first */
const line = () =>
  lineUp(
    CHARACTERS.filter((c) => RELEASE.characters === 'all' || RELEASE.characters.includes(c.id)),
    new Date(),
  );

export function createScreens({ goal, onGoal, onChoose }) {
  function cards() {
    $('cards').replaceChildren(
      ...line().map((c) => {
        const w = i18n.who(c.id);
        return el(
          'button',
          { className: 'card', onclick: () => onChoose(c.id) },
          el('img', { src: `assets/who-${c.id}.png`, alt: '' }),
          el('b', w.name),
          el('span', w.kind),
          el('small', `${Math.round(c.body.hz * 200)} ${i18n.words.width}`),
          el('p', null, el('b', w.power), w.joke),
        );
      }),
    );
  }
  function errands() {
    $('goals').replaceChildren(
      ...RELEASE.errands.map((id) => {
        const w = i18n.words.goals[id];
        return el(
          'label',
          null,
          el('input', { type: 'radio', name: 'goal', value: id, checked: id === goal(), onchange: () => onGoal(id) }),
          el('b', w.name),
          el('span', w.sub),
        );
      }),
    );
  }
  return {
    translate() {
      const L = i18n.words;
      document.documentElement.lang = i18n.lang;
      all('[data-t]').forEach((node) => {
        node.textContent = at(node.dataset.t);
      });
      $('bLang').lang = i18n.after();
      $('bLang').textContent = LANGUAGES[i18n.after()].self;
      $('bSound').setAttribute('aria-label', L.sound);
      $('bPause').setAttribute('aria-label', L.pause);
      $('pat').parentNode.setAttribute('aria-label', L.patience);
      $('chg').parentNode.setAttribute('aria-label', L.power);
      cards();
      errands();
      $('bShare').hidden = !RELEASE.share;
      $('errand').hidden = RELEASE.errands.length < 2;
      $('howto').replaceChildren(...L.howto.map((text) => el('li', text)));
      /* nothing to add when it was already opened from the home screen */
      $('homehow').hidden = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
      $('homeios').replaceChildren(...withSymbols(L.homeios));
      $('homeandroid').textContent = L.homeandroid;
      $('news').firstElementChild.textContent = `${L.newTitle} (${RELEASE.version})`;
      $('news').lastElementChild.replaceChildren(...RELEASE.news.map((version) => el('li', null, el('b', version), ` ${L.news[version]}`)));
      for (const list of all('.keys')) list.replaceChildren(...L.keys.flatMap(([key, use]) => [el('b', key), el('span', use)]));
    },
    choose() {
      show('choose');
      $('cards').firstElementChild.focus({ preventScroll: true });
    },
    end(G) {
      const L = i18n.words,
        score = G.score(),
        best = Number(store.get('best') || 0),
        [title, text] = endWords(G);
      if (score > best) store.set('best', score);
      $('eT').textContent = title;
      $('eS').textContent = text;
      $('eTitle').textContent = `${L.title}: ${L.titles[titleFor(G)]}`;
      const rows = [
        [L.stats.score, score + (score > best && best ? ' ★' : ''), 's'],
        [L.stats.crowns, G.crowns],
        [L.stats.streak, G.bestStreak],
        [L.stats.narrow, narrowest(G)],
        [L.stats.tickets, G.tickets],
      ];
      if (G.bills) rows.push([L.stats.bills, G.bills]);
      rows.push([L.stats.road, Math.round(G.roadTime)], [L.stats.dist, Math.round(Math.max(0, G.x)) + ' m']);
      $('eD').replaceChildren(
        ...rows.flatMap(([label, value, className = '']) => [
          el('dt', { className, textContent: label }),
          el('dd', { className, textContent: value }),
        ]),
      );
      show('end');
      $('bAgain').focus({ preventScroll: true });
    },
  };
}
