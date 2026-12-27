/* What you see while walking: patience, power, clock, the free width, the phone and the four buttons. */
import { $, all, el, press } from './dom.js';
import { i18n } from './i18n.js';
import { ERRANDS } from '../content/errands.js';
import { TUNE } from '../rules/tune.js';

const ICON = {
  enter: 'M5 23V3h12v20M3 23h16M14 13h.1M21 9l4 4-4 4',
  crown: 'M3 20V8l6 5 4-9 4 9 6-5v12z',
  power: 'M15 2L5 15h7l-2 10 11-14h-7z',
  call: 'M6 4l4-1 3 6-3 2q2 4 5 6l3-2 5 4-2 4Q8 23 6 4z',
  favor: 'M4 22v-8q0-3 4-3l1-5h4l1 5h4q4 0 4 3v8M10 11h6',
};
const SVG = 'http://www.w3.org/2000/svg';
function icon(path) {
  const svg = document.createElementNS(SVG, 'svg'),
    line = document.createElementNS(SVG, 'path');
  svg.setAttribute('viewBox', '0 0 26 26');
  svg.setAttribute('aria-hidden', 'true');
  line.setAttribute('d', path);
  svg.append(line);
  return svg;
}

export const ACTIONS = ['crown', 'power', 'call', 'favor'];
const EVERY = 90; /* milliseconds between updates */
const two = (n) => String(n).padStart(2, '0');
const write = (node, text) => {
  if (node.textContent !== text) node.textContent = text;
};

export function createHud({ onAction, onPowerReady }) {
  let last = 0,
    ready = false;

  function translate() {
    $('acts').replaceChildren(
      ...ACTIONS.map((name, i) => {
        const b = press(el('button', { id: 'a-' + name }), () => onAction(name));
        b.append(el('kbd', String(i + 1)), icon(ICON[name]), el('span', i18n.words.act[name]));
        return b;
      }),
    );
  }

  function start(G) {
    ready = false;
    $('face').src = `assets/who-${G.who}.png`;
    $('who').textContent = i18n.who(G.who).name;
    $('closes').textContent = i18n.words.goals[G.S.goal].closes;
    update(G, true);
  }

  function update(G, now) {
    const t = performance.now();
    if (!now && t - last < EVERY) return;
    last = t;
    bars(G);
    clock(G);
    buttons(G);
    gap(G);
    plank(G);
    phone(G);
  }

  function level(id, value) {
    $(id).style.width = value + '%';
    $(id).parentNode.setAttribute('aria-valuenow', Math.round(value));
  }

  function bars(G) {
    level('pat', G.patience);
    $('pat').parentNode.classList.toggle('low', G.patience < 28);
    level('chg', G.charge);
    $('chg').parentNode.classList.toggle('full', G.charge >= 100);
    if (G.charge >= 100 && !ready && G.crowns) onPowerReady();
    ready = G.charge >= 100 && (ready || G.crowns > 0);
  }

  function clock(G) {
    const passed = TUNE.time - Math.ceil(G.left),
      minutes = ERRANDS[G.S.goal].opens + Math.floor(passed / 60);
    write($('clock'), `${Math.floor(minutes / 60)}:${two(minutes % 60)}:${two(passed % 60)}`);
    $('clock').parentNode.classList.toggle('hurry', G.left < 30);
    write($('dist'), Math.max(0, Math.round(G.S.shopX - G.x)) + ' m');
  }

  function buttons(G) {
    const can = G.can();
    for (const name of ACTIONS) {
      /* next to a house that sticks out, the first button is its front door */
      const b = $('a-' + name),
        door = name === 'crown' && can.enter,
        shown = door ? 'enter' : name,
        on = !!can[shown],
        /* the phone button says who will answer */
        who = name === 'call' && on && i18n.words.callTo[can.callTo],
        label = who || i18n.words.act[shown];
      if (b.lastChild.textContent !== label) {
        write(b.lastChild, label);
        if (who) b.setAttribute('aria-label', `${i18n.words.act.call}: ${who}`);
        else b.removeAttribute('aria-label');
      }
      if (b.dataset.shown !== shown) {
        b.dataset.shown = shown;
        b.querySelector('path').setAttribute('d', ICON[shown]);
      }
      b.setAttribute('aria-disabled', String(!on));
      b.classList.toggle('hot', on && (name === 'crown' || name === 'power'));
      b.classList.toggle('tip', name === 'call' && can.tip);
    }
  }

  function gap(G) {
    const tight = !G.onRoad && G.gap !== null && G.gap < 1.15 && !G.over,
      no = G.gap < G.W.hz * 2 - 0.005,
      box = $('gap');
    box.classList.toggle('on', tight);
    if (!tight) return;
    box.classList.toggle('no', no);
    write(box.firstElementChild, Math.max(0, Math.round(G.gap * 100)) + ' cm');
    write(box.lastElementChild, no ? i18n.words.tooNarrow : i18n.words.gap);
  }

  function plank(G) {
    const left = G.plankLeft(),
      box = $('plank');
    box.classList.toggle('on', left !== null);
    if (left === null) return;
    box.classList.toggle('low', left < 0.4);
    box.querySelector('u').style.width = Math.round(left * 100) + '%';
    write(box.lastElementChild, i18n.words.plank);
  }

  function phone(G) {
    const call = G.phone,
      W = i18n.words.phone,
      box = $('phone');
    box.classList.toggle('on', !!call);
    if (!call) return;
    const police = call.to === 'police',
      steps = W.steps[call.to];
    write(box.children[0], W[call.to]);
    const asked = call.asked !== undefined;
    write(box.children[1], asked ? '' : W.ring + '.'.repeat(1 + (Math.floor(G.t * 2) % 3)));
    /* the garage question takes the place of the three steps. The second line is yours, in your own words if you have them */
    if (asked) {
      const lines = [W.garage[0], (i18n.walker && i18n.who(i18n.walker).garage) || W.garage[1], W.garage[2]];
      all('#phone li').forEach((li, i) => {
        li.className = i === 1 ? 'you' : 'them';
        write(li, i > call.asked ? '' : lines[i]);
      });
      return;
    }
    all('#phone li').forEach((li, i) => {
      const answer = call.res[i],
        known = answer !== undefined;
      li.className = known ? (answer ? 'y' : 'n') : '';
      write(
        li,
        i > call.step ? '' : steps[i] + (police ? ` ${Math.round(call.odds[i] * 100)}%` : '') + (known ? ': ' + (answer ? W.yes : W.no) : ''),
      );
    });
  }

  return { translate, start, update };
}
