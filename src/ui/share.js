/* The picture to share: the last frame of the walk with the score under it. */
import { $, el, fill } from './dom.js';
import { titleFor } from '../content/titles.js';
import { i18n } from './i18n.js';
import { narrowest } from './screens.js';

const W = 1200,
  H = 630;

function draw(view, G) {
  const L = i18n.words,
    card = el('canvas', { width: W, height: H }),
    q = card.getContext('2d'),
    k = Math.max(W / view.width, H / view.height);
  const write = (text, x, y, color, font) => {
    q.fillStyle = color;
    q.font = font;
    q.fillText(String(text), x, y);
  };
  q.imageSmoothingEnabled = false;
  q.drawImage(view, (W - view.width * k) / 2, (H - view.height * k) / 2, view.width * k, view.height * k);
  q.fillStyle = 'rgba(23,24,44,.9)';
  q.fillRect(0, 400, W, 230);
  const name = $('name'),
    zoom = 3;
  q.drawImage(name, 48, 424 + (156 - name.naturalHeight * zoom) / 2, name.naturalWidth * zoom, name.naturalHeight * zoom);
  write(`${i18n.who(G.who).name}: ${L.titles[titleFor(G)]}`, 50, 608, '#D9DCF2', '500 25px Barlow');
  [
    [L.stats.score, G.score()],
    [L.stats.crowns, G.crowns],
    [L.stats.narrow, narrowest(G)],
    [L.stats.tickets, G.tickets],
  ].forEach(([label, value], i) => {
    const x = 620 + (i % 2) * 290,
      y = 470 + Math.floor(i / 2) * 92;
    write(value, x, y, '#FFD978', '700 46px Barlow');
    write(label, x, y + 29, '#fff', '500 23px Barlow');
  });
  return card;
}

export function createShare(view, game) {
  let card = null;
  $('bShare').onclick = async () => {
    const G = game(),
      text = fill(i18n.words.goals[G.S.goal].share, { n: G.crowns, cm: narrowest(G) });
    card = card || draw(view, G);
    /* phones have a share menu; everywhere else, show the picture */
    try {
      const blob = await new Promise((done) => card.toBlob(done, 'image/png')),
        file = new File([blob], 'marginal.png', { type: 'image/png' });
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: `${text} ${location.href.split('#')[0]}` });
        return;
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
    $('cardImg').src = card.toDataURL('image/png');
    $('cardImg').alt = $('cardText').textContent = text;
    $('bCardCopy').textContent = i18n.words.copytext;
    $('dCard').showModal();
  };
  $('bCardCopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('cardText').textContent);
      $('bCardCopy').textContent = i18n.words.copied;
    } catch {
      getSelection().selectAllChildren($('cardText'));
    }
  };
  return {
    forget() {
      card = null;
    },
  };
}
