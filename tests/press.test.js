/* Buttons on a touch screen. A bug from December 2026: with one thumb steering, no button worked. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { press } from '../src/ui/dom.js';

function button() {
  const node = new EventTarget();
  let count = 0;
  press(node, () => count++);
  return {
    send(type, props, time) {
      const e = Object.assign(new Event(type), props);
      Object.defineProperty(e, 'timeStamp', { value: time });
      node.dispatchEvent(e);
    },
    count: () => count,
  };
}

test('a second finger works, although the browser sends no click for it', () => {
  const b = button();
  b.send('pointerdown', { pointerType: 'touch' }, 100);
  assert.equal(b.count(), 1);
});

test('a single tap counts once, not twice', () => {
  const b = button();
  b.send('pointerdown', { pointerType: 'touch' }, 100);
  b.send('click', { detail: 1 }, 180);
  assert.equal(b.count(), 1);
});

test('mouse and keyboard count once each', () => {
  const b = button();
  b.send('pointerdown', { pointerType: 'mouse' }, 100);
  b.send('click', { detail: 1 }, 180);
  assert.equal(b.count(), 1);
  b.send('click', { detail: 0 }, 200);
  assert.equal(b.count(), 2);
});
