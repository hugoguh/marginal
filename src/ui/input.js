/* Keyboard and touch. Reports a direction, and calls back for buttons. */
import { $ } from './dom.js';
import { CAMERAS } from '../content/cameras.js';

const MOVE = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
const REACH = 52; /* how far a thumb travels for full speed, in pixels */

/* active(): is a walk going on? keys: { KeyV: fn, ... } */
export function createInput({ canvas, active, keys }) {
  const held = new Set(),
    pad = $('touch'),
    knob = pad.firstElementChild;
  let stick = null;

  addEventListener('keydown', (e) => {
    if (!active() || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (MOVE[e.code]) {
      held.add(MOVE[e.code]);
      e.preventDefault();
      return;
    }
    if (e.repeat || !keys[e.code]) return;
    e.preventDefault();
    keys[e.code]();
  });
  addEventListener('keyup', (e) => held.delete(MOVE[e.code]));
  addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointerdown', (e) => {
    if (!active() || stick || (e.pointerType === 'mouse' && e.button)) return;
    stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    canvas.setPointerCapture(e.pointerId);
    Object.assign(pad.style, { display: 'block', left: e.clientX + 'px', top: e.clientY + 'px' });
    knob.style.transform = '';
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!stick || e.pointerId !== stick.id) return;
    const x = (e.clientX - stick.x) / REACH,
      y = (e.clientY - stick.y) / REACH,
      far = Math.max(1, Math.hypot(x, y));
    stick.dx = x / far;
    stick.dy = y / far;
    knob.style.transform = `translate(${stick.dx * 42}px,${stick.dy * 42}px)`;
  });
  const drop = (e) => {
    if (stick && e.pointerId === stick.id) release();
  };
  const release = () => {
    stick = null;
    pad.style.display = 'none';
  };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const on = (name) => (held.has(name) ? 1 : 0);
  return {
    clear() {
      held.clear();
      release();
    },
    /* "up" is forward when the camera is behind the walker, and across the street otherwise */
    direction(view) {
      const right = stick ? stick.dx : on('right') - on('left'),
        up = stick ? -stick.dy : on('up') - on('down');
      return CAMERAS[view].behind ? { x: up, z: right } : { x: right, z: -up };
    },
  };
}
