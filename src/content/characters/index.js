/* Everyone you can play. To add someone: write their file, then add one line here twice.
   See docs/ADD_A_CHARACTER.md. */
import child from './child.js';
import chair from './chair.js';
import pregnant from './pregnant.js';
import elder from './elder.js';
import parent from './parent.js';
import walker from './walker.js';
import judge from './judge.js';
import santa from './santa.js';
import pilar from './pilar.js';
import surfer from './surfer.js';
import bike from './bike.js';
import family from './family.js';

export const CHARACTERS = [child, chair, pregnant, elder, parent, walker, judge, santa, pilar, surfer, bike, family];
export const byId = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));
