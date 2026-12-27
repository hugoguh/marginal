/* The only thing the rules tell the outside world: a list of events, each with a name and a few numbers or ids.
   Pictures (view/reactions.js), sounds (ui/sound.js) and the narrator (ui/narrator.js) each react to the ones they
   care about, ignore the rest, and never change the game. The rules refuse to send an event that is not listed here. */
export const EVENTS = {
  meet: ['id', 'n'],
  stone: [],
  tip: ['about'],
  cliff: [],
  idle: ['why'],
  crown: ['id', 'n', 'kind', 'quiet'],
  power: ['id', 'who', 'turn'],
  favor: ['id', 'on', 'by'],
  phone: ['to'],
  /* the police start asking about a garage */
  garage: [],
  police: ['got', 'id', 'vip', 'res', 'legal', 'self', 'garage'],
  ticket: ['id', 'n', 'vip', 'back', 'about'],
  unpainted: ['x', 'n'],
  deadend: ['id', 'n', 'vip', 'back'],
  enter: ['x0', 'x1'],
  leave: ['half'],
  step: [],
  door: ['x'],
  bump: ['on', 'id', 'kind'],
  scratch: ['id', 'x', 'n'],
  squeezed: ['cm'],
  pastry: ['id'],
  curb: [],
  road: [],
  sidewalk: [],
  honk: ['id'],
  /* a parked car keeps this driver from seeing you on the crossing */
  unseen: ['id'],
  /* blind: this driver did not see you because of a parked car */
  hit: ['id', 'x', 'z', 'blind'],
  fall: [],
  streak: ['n'],
  win: [],
  snap: [],
  closed: [],
};
