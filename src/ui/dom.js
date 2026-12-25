/* Small helpers for the page. */
export const $ = (id) => document.getElementById(id);
export const all = (selector) => [...document.querySelectorAll(selector)];
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
export const any = (list) => list[Math.floor(Math.random() * list.length)];

/* el('b', 'hello') or el('button', { className: 'x' }, child, child) */
export function el(tag, props, ...children) {
  const node = document.createElement(tag);
  if (typeof props === 'string') node.textContent = props;
  else if (props) Object.assign(node, props);
  node.append(...children);
  return node;
}

/* A button that also works while another finger is steering. Browsers send no click for a second finger, so touch
   counts from the moment it lands, and the click that may follow is ignored. Mouse and keyboard use the click. */
export function press(node, action) {
  let touched = -Infinity;
  node.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    touched = e.timeStamp;
    action();
  });
  node.addEventListener('click', (e) => {
    if (e.detail && e.timeStamp - touched < 1000) return;
    action();
  });
  return node;
}

/* Remembered on this device only. Private windows may refuse, and that is fine. */
export const store = {
  get(key) {
    try {
      return localStorage.getItem('marginal.' + key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('marginal.' + key, value);
    } catch {
      /* not remembered */
    }
  },
};
