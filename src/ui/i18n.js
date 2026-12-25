/* Which language, and its words. To add one: write content/words/xx.js, add it here,
   and add `xx` words to every character (the tests list what is missing). */
import en from '../content/words/en.js';
import pt from '../content/words/pt.js';
import ptFormal from '../content/words/pt-formal.js';
import { CITY } from '../content/city.js';
import { byId } from '../content/characters/index.js';
import { store } from './dom.js';

/* the words of the game, with those of the town in their places */
const at = (words, { sender, slogans, flowers }) => ({
  ...words,
  say: { ...words.say, hydra: [flowers] },
  world: { ...words.world, adHead: sender, ads: slogans },
});
export const LANGUAGES = { en: at(en, CITY.words.en), pt: at(pt, CITY.words.pt) };
/* `changes` laid over `words`: objects merge, lines and lists are replaced */
const over = (words, changes) => {
  const out = { ...words };
  for (const [key, value] of Object.entries(changes)) out[key] = value.constructor === Object ? over(words[key], value) : value;
  return out;
};
/* languages that have two ways to say "you" */
export const FORMAL = { pt: over(LANGUAGES.pt, ptFormal) };
const wanted = store.get('lang') || (navigator.language || 'en').slice(0, 2).toLowerCase();

export const i18n = {
  lang: LANGUAGES[wanted] ? wanted : 'en',
  /* the id of who is walking, or null between walks. It decides how the game addresses the player */
  walker: null,
  get words() {
    return (byId[this.walker]?.formal && FORMAL[this.lang]) || LANGUAGES[this.lang];
  },
  who(id) {
    return byId[id].words[this.lang];
  },
  after() {
    const all = Object.keys(LANGUAGES);
    return all[(all.indexOf(this.lang) + 1) % all.length];
  },
  next() {
    this.lang = this.after();
    store.set('lang', this.lang);
  },
};
