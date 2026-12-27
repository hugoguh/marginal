/* Houses, walls, hedges, trees, poles: each one is drawn into a kit mesh `m`. */
import { CITY } from '../content/city.js';

export function createBuildings(kit) {
  const { random, pick } = kit;
  const tuft = (m, x, y, z, k) => {
    for (let i = 0; i < 4 * k; i++)
      m.box(
        x + (random() - 0.5) * 0.25 * k,
        y,
        z + (random() - 0.5) * 0.16 * k,
        0.05 + random() * 0.06,
        0.06 + random() * 0.16 * k,
        0.05 + random() * 0.05,
        pick(['#7fae4a', '#93bf55', '#5f9440', '#a8c860']),
      );
  };
  /* buildings */
  /* A house of width w and height h with its middle at x. Options, all of them optional:
     colors: trim (around windows and doors), plinth, frames, doorColor, doorPanels, cornice, corners, stains, shutters
     parts: chimney, balcony, lintels, mailbox, closed (some blinds down), oldTiles
     doors: doorIndex (which opening is the door), hatches (windows with a moving shutter), garageAt, flush (no step)
     z: the front. f: 1 faces the road from this side, -1 from the other. shop: leave the ground floor empty */
  function house(m, x, w, h, col, o = {}) {
    const z = o.z || -2.8,
      f = o.f || 1,
      Z = (d) => z + f * d,
      D = 6,
      trim = o.trim || '#5a5c62',
      plinth = o.plinth || '#6f7278',
      frames = o.frames || '#f1eee6',
      doorColor = o.doorColor || '#2a6b52',
      gable = 1.6;
    m.box(x, 0, z - (f * D) / 2, w, h, D, col);
    m.box(x, 0.12, Z(0.03), w + 0.02, 0.85, 0.08, plinth);
    m.box(x, h - 0.26, Z(0.1), w + 0.1, 0.26, 0.24, o.cornice || trim);
    if (o.corners) for (const s of [-1, 1]) m.box(x + s * (w / 2 - 0.13), 0.95, Z(0.03), 0.26, h - 1.2, 0.07, o.corners);
    for (let i = 0; i < w * 2.4; i++) {
      const H = 0.3 + random() * 1.1,
        t = random() < 0.5;
      m.box(
        x - w / 2 + 0.3 + random() * (w - 0.6),
        t ? h - 0.26 - H : 0.97,
        Z(0.012),
        0.08 + random() * 0.3,
        H * (t ? 1 : 0.6),
        0.02,
        o.stains || '#cfccc0',
      );
    }
    const n = Math.max(2, Math.round(w / 2.3));
    const win = (X, y, H) => {
      m.box(X, y - 0.14, Z(0.05), 1.2, H + 0.34, 0.12, trim);
      m.box(X, y - 0.2, Z(0.12), 1.34, 0.12, 0.28, trim);
      if (o.lintels) m.box(X, y + H + 0.16, Z(0.14), 1.42, 0.12, 0.3, trim);
      if (o.closed && random() < 0.6) {
        m.box(X, y, Z(0.1), 0.92, H, 0.06, o.shutters || frames);
        for (let k = 1; k < H / 0.16; k++) m.box(X, y + k * 0.16, Z(0.14), 0.8, 0.035, 0.02, '#9aa09c');
        m.box(X, y, Z(0.145), 0.05, H, 0.02, '#8a908c');
        return;
      }
      m.box(X, y, Z(0.1), 0.92, H, 0.06, frames);
      const c = random() < 0.6;
      for (const s of [-1, 1])
        for (let k = 0; k < 3; k++)
          m.box(
            X + s * 0.2,
            y + 0.07 + (k * (H - 0.1)) / 3,
            Z(0.14),
            0.32,
            (H - 0.1) / 3 - 0.07,
            0.03,
            c ? pick(['#c9d2d6', '#b9c4cb']) : pick(['#55657c', '#62748c']),
          );
      if (o.shutters && !o.closed)
        for (const s of [-1, 1]) {
          /* no decoration shutter up against a window whose shutter moves */
          if (y < 2 && (o.hatches || []).some((q) => (q - X) * s > 0 && Math.abs(q - X) < 1.7)) continue;
          m.box(X + s * 0.88, y - 0.04, Z(0.09), 0.5, H + 0.08, 0.09, o.shutters);
          for (let k = 1; k < H / 0.17; k++) m.box(X + s * 0.88, y + k * 0.17, Z(0.14), 0.38, 0.03, 0.02, '#1f4f3d');
        }
    };
    const door = (X) => {
      m.box(X, 0.15, Z(0.06), 1.32, 2.62, 0.14, trim);
      m.box(X, 2.77, Z(0.14), 1.6, 0.14, 0.32, trim);
      m.box(X, 0.2, Z(0.12), 0.96, 2.4, 0.08, doorColor);
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) m.box(X + s * 0.22, 0.36 + k * 0.72, Z(0.17), 0.3, 0.56, 0.03, o.doorPanels || '#1f5641');
      m.box(X + 0.36, 1.15, Z(0.2), 0.08, 0.08, 0.08, '#e2c25a');
      if (!o.flush) m.box(X, 0.12, Z(0.3), 1.3, 0.1, 0.5, '#5f6066');
    };
    /* no door or window where a moving shutter goes; the front door moves along to the next free place */
    const at = (i) => x - w / 2 + (w * (i + 0.5)) / n,
      taken = (X) => (o.hatches || []).some((q) => Math.abs(q - X) < 1.2),
      free = [...Array(n).keys()].map((k) => ((o.doorIndex ?? 0) + k) % n).find((i) => !taken(at(i)));
    for (let i = 0; i < n; i++) {
      const X = x - w / 2 + (w * (i + 0.5)) / n;
      if (!o.shop && !(o.garageAt !== undefined && Math.abs(o.garageAt - X) < 2.3)) {
        if (!taken(X)) {
          if (i === free) door(X);
          else win(X, 1.15, 1.45);
        }
      }
      if (h > 5.2) {
        win(X, 3.75, 1.4);
      }
    }
    /* a window one leaf wide, for the shutter that moves */
    for (const q of o.hatches || []) {
      m.box(q, 1.01, Z(0.05), 0.78, 1.79, 0.12, trim);
      m.box(q, 0.95, Z(0.12), 0.92, 0.12, 0.28, trim);
      m.box(q, 1.15, Z(0.1), 0.5, 1.45, 0.06, '#55657c');
    }
    if (o.balcony) {
      const X = x - w / 2 + (w * ((n >> 1) + 0.5)) / n;
      m.box(X, 3.3, Z(0.42), 1.9, 0.13, 0.8, trim);
      for (let k = 0; k < 9; k++) m.box(X - 0.88 + k * 0.22, 3.42, Z(0.78), 0.035, 0.85, 0.035, '#2f6b58');
      m.box(X, 4.25, Z(0.78), 1.86, 0.06, 0.07, '#2f6b58');
      flowers(m, X - 0.4, 3.43, Z(0.55), 0.7);
    }
    if (o.mailbox) m.box(x - w / 2 + 0.4, 1.35, Z(0.16), 0.34, 0.5, 0.26, '#2a6b52').box(x - w / 2 + 0.4, 1.85, Z(0.18), 0.42, 0.08, 0.34, '#1f5641');
    const W = w + 0.3,
      k = Math.round(W / 0.34),
      th = Math.atan2(gable, 3.3),
      old = o.oldTiles;
    for (let i = 0; i < k; i++) {
      const X = x - W / 2 + (W * (i + 0.5)) / k;
      m.box(
        X,
        h + gable / 2 - 0.02,
        z - f * 1.45,
        (W / k) * 0.62,
        0.17,
        3.95,
        pick(old ? ['#8a5b48', '#7a5244', '#96654e', '#6f5046'] : ['#c4694a', '#b95f44', '#cd7652', '#b0573f']),
        { rx: f * th },
      );
    }
    const under = old ? '#5e4238' : '#94483a';
    m.box(x, h + gable / 2 - 0.1, z - f * 1.45, W, 0.12, 3.9, under, { rx: f * th });
    m.box(x, h + gable / 2 - 0.1, z - f * 4.6, W, 0.14, 3.9, under, { rx: -f * th });
    m.box(x, h + gable - 0.02, z - f * 3.05, W, 0.2, 0.34, old ? '#96654e' : '#d08060');
    for (const s of [-1, 1])
      for (let j = 0; j < 5; j++) m.box(x + s * (w / 2 - 0.12), h, z - f * (0.9 + j * 0.95), 0.34, 0.45 + Math.min(j, 4 - j) * 0.62 + 0.1, 0.96, col);
    if (o.chimney)
      m.box(x + w * 0.22, h + 0.6, z - f * 2.2, 0.9, 2, 0.9, col)
        .box(x + w * 0.22, h + 2.6, z - f * 2.2, 1.06, 0.16, 1.06, trim)
        .box(x + w * 0.22, h + 2.76, z - f * 2.2, 0.5, 0.3, 0.5, '#b95f44');
  }
  const { stone, flowers: bloom } = CITY;
  function stoneWall(m, x0, x1, h, o = {}) {
    const f = o.f || 1,
      z = o.z || -2.75,
      Z = (d) => z + f * d;
    m.box((x0 + x1) / 2, 0, Z(-0.35), x1 - x0, h - 0.05, 0.62, stone.mortar);
    for (let y = 0.1; y < h - 0.2; y += 0.27)
      for (let x = x0 + 0.1; x < x1 - 0.1;) {
        const w = 0.2 + random() * 0.32;
        m.box(
          Math.min(x + w / 2, x1 - 0.12),
          y + random() * 0.06,
          Z(-0.03),
          w - 0.03,
          0.2 + random() * 0.12,
          0.1 + random() * 0.14,
          pick(stone.stones),
          {
            rz: (random() - 0.5) * 0.3,
          },
        );
        if (random() < 0.05) tuft(m, x, y, Z(0.08), 1.5);
        x += w;
      }
    for (let x = x0; x < x1; x += 0.45) m.box(x + 0.22, h - 0.12 + random() * 0.08, Z(-0.34), 0.47, 0.2, 0.8, pick(stone.top));
    for (let i = 0; i < (x1 - x0) * 1.2; i++) tuft(m, x0 + random() * (x1 - x0), h + 0.02, Z(-0.2), 2);
  }
  function hedge(m, x0, x1, h, o = {}) {
    const f = o.f || 1,
      z = o.z || -2.75,
      Z = (d) => z + f * d,
      c = ['#4f7f3e', '#5d8f45', '#6da04e', '#46733a', '#7fae55'];
    m.box((x0 + x1) / 2, 0.1, Z(-0.6), x1 - x0, h - 0.12, 1.1, '#3f6a36');
    for (let x = x0; x < x1; x += 0.3)
      for (let y = 0.15; y < h; y += 0.28) m.box(x + 0.15, y, Z(-0.04 + random() * 0.08), 0.26 + random() * 0.1, 0.26, 0.14, pick(c));
    for (let x = x0; x < x1; x += 0.32)
      for (let k = 0; k < 4; k++)
        m.box(x + 0.16, h - 0.08 + random() * 0.06, Z(-0.15 - k * 0.3), 0.3, 0.16, 0.28, pick(['#8fbd5a', '#7fae55', '#a3cc66', '#6da04e']));
  }
  function bush(m, x, y, z, s, c) {
    for (let i = 0; i < 34 * s; i++) {
      const a = random() * 6.3,
        b = random() * 1.5,
        q = (0.35 + random() * 0.5) * Math.min(1.3, s);
      m.box(
        x + Math.cos(a) * Math.cos(b) * 1.5 * s,
        y + Math.sin(b) * 1.5 * s,
        z + Math.sin(a) * Math.cos(b) * 1.1 * s,
        q,
        q * 0.75,
        q,
        pick(c || ['#3f6f3c', '#4f8246', '#5f9450', '#34603a']),
      );
    }
  }
  function flowers(m, x, y, z, w) {
    m.box(x, y, z, w, 0.2, 0.24, '#6a4a44');
    for (let k = 0; k < w * 9; k++) {
      const q = 0.13 + random() * 0.1;
      m.box(x - w / 2 + random() * w, y + 0.14 + random() * 0.16, z - 0.1 + random() * 0.22, q, q, q, pick(bloom.boxes));
    }
  }
  function hydra(m, x, y, z, s) {
    for (let k = 0; k < 20 * s; k++) {
      const a = random() * 6.3,
        r = random() * 0.5 * s,
        h = random() * 0.6 * s,
        q = 0.2 + random() * 0.12;
      m.box(x + Math.cos(a) * r, y + h * 0.8, z + Math.sin(a) * r * 0.7, q, q, q, k % 3 ? pick(bloom.petals) : bloom.leaf);
    }
  }
  function shop(m, x, w, c1, c2, o = {}) {
    const z = -2.8;
    m.box(x, 0.3, z + 0.07, w, 2.5, 0.14, o.frame || '#5a2f3d');
    m.box(x - 0.6, 0.75, z + 0.12, w - 1.9, 1.85, 0.1, o.in || '#ffe2a0', { e: 1 });
    for (let i = 1; i < 3; i++) m.box(x - 0.6 - (w - 1.9) / 2 + ((w - 1.9) * i) / 3, 0.75, z + 0.18, 0.09, 1.85, 0.05, o.frame || '#5a2f3d');
    for (let i = 0; i < Math.round(w * 1.5); i++) {
      const X = x - w / 2 + 0.75 + random() * (w - 2.4),
        Y = random() < 0.5 ? 0.8 : 1.5;
      m.box(X, Y, z + 0.18, 0.2 + random() * 0.25, 0.18 + random() * 0.4, 0.02, pick(['#c98a52', '#b9744a', '#8a6a7a', '#6f8a9a']), { e: 1 });
    }
    m.box(x - 0.6, 1.44, z + 0.18, w - 1.9, 0.05, 0.03, '#a86a44', { e: 1 });
    const dx = x + w / 2 - 0.7;
    m.box(dx, 0.15, z + 0.12, 0.95, 2.35, 0.1, o.door || '#7a3a34');
    m.box(dx, 0.95, z + 0.18, 0.65, 1.35, 0.05, '#ffedbd', { e: 1 });
    m.box(dx + 0.36, 1.05, z + 0.22, 0.07, 0.25, 0.07, '#ffd05a');
    m.box(x, 2.72, z + 0.09, w + 0.24, 0.16, 0.2, '#474a5c');
    for (const s of [-1, 1]) m.box(x + s * (w / 2 + 0.06), 0.14, z + 0.08, 0.16, 2.6, 0.18, '#474a5c');
    const n = o.aw ? Math.round(w / 0.42) : 0;
    for (let i = 0; i < n; i++)
      m.box(x - w / 2 + (w * (i + 0.5)) / n, 2.72, z + 0.62, w / n, 0.1, 1.25, i % 2 ? c1 : c2, { rx: 0.28 }).box(
        x - w / 2 + (w * (i + 0.5)) / n,
        2.36,
        z + 1.2,
        w / n,
        0.26,
        0.05,
        i % 2 ? c1 : c2,
      );
  }
  function pole(m, x, z, f) {
    m.box(x, 0.1, z, 0.3, 7.2, 0.3, '#7c6a56', { tx: 0.62, tz: 0.62 });
    for (let y = 0.8; y < 6.4; y += 0.55) m.box(x, y, z + f * 0.14, 0.12, 0.05, 0.04, '#5e5042');
    m.box(x, 6.75, z, 0.1, 0.1, 1.1, '#5e5042');
    for (const k of [-0.45, 0, 0.45]) m.box(x, 6.85, z + k, 0.09, 0.16, 0.09, '#dfe3e6');
    m.box(x, 5.6, z + f * 0.65, 0.07, 0.07, 1.3, '#b9c0c6', { rx: -f * 0.14 }).box(x, 5.72, z + f * 1.35, 0.2, 0.08, 0.5, '#dfe6ea');
    m.box(x + 0.12, 3.1, z, 0.16, 0.3, 0.22, '#a9b0b4');
  }
  const wire = (m, a, b, z) => {
    for (const k of [-0.45, 0, 0.45]) {
      let px = a,
        py = 6.95;
      for (let i = 1; i <= 10; i++) {
        const u = i / 10,
          x = a + (b - a) * u,
          y = 6.95 - Math.sin(u * Math.PI) * 0.75;
        const L = Math.hypot(x - px, y - py);
        m.box((x + px) / 2, (y + py) / 2 - 0.015, z + k, L + 0.03, 0.03, 0.03, '#3a3d44', { rz: Math.atan2(y - py, x - px) });
        px = x;
        py = y;
      }
    }
  };
  function tree(m, x, z, s) {
    m.box(x, 0.1, z, 1.1, 0.1, 1.1, '#77766f');
    m.box(x, 0.1, z, 0.22 * s, 2.1 * s, 0.22 * s, '#6a4350');
    const c = ['#3f8a6c', '#4f9e74', '#357a66', '#66b07a'];
    for (let i = 0; i < 26; i++) {
      const a = random() * 6.3,
        r = random() * 0.95 * s,
        y = 2 + random() * 1.7,
        q = (0.5 + random() * 0.45) * s * (1.2 - (y - 2) * 0.3);
      m.box(x + Math.cos(a) * r * (1.25 - (y - 2) * 0.4), y * s, z + Math.sin(a) * r * (1.25 - (y - 2) * 0.4), q, q * 0.8, q, c[i % 4]);
    }
  }
  return { tuft, house, stoneWall, hedge, bush, flowers, hydra, shop, pole, wire, tree };
}
