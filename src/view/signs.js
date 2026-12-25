/* The council sign, front and back. */
import { CITY } from '../content/city.js';

/* the coat of arms, pixel by pixel */
function drawCrest({ rows, colors }) {
  const c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const q = c.getContext('2d');
  rows.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      if (!colors[letter]) return;
      q.fillStyle = colors[letter];
      q.fillRect(x, y, 1, 1);
    }),
  );
  return c;
}

export function createSigns(kit) {
  const { T, words, street, scene, MeshBuilder, F, ACC, CURB } = kit;
  const crest = drawCrest(CITY.crest);
  /* council sign */
  function sign(front, back, w, H) {
    const group = new T.Group(),
      m = new MeshBuilder();
    m.box(0, 0, 0, w + 0.05, 0.26, 0.5, '#9a988e').box(0, 0.26, 0, w + 0.01, 0.04, 0.42, '#c23a34');
    for (const s of [-1, 1]) m.box(s * (w / 2 - 0.1), 0.28, 0, 0.1, 0.12, 0.3, '#1d1f25');
    m.box(0, 0.36, 0, w, H, 0.22, '#25282f').box(0, 0.36 + H, 0, w * 0.6, 0.06, 0.24, '#1d1f25');
    group.add(m.done());
    [front, back].forEach((l, k) => {
      const c = document.createElement('canvas'),
        pw = Math.round(w * 56),
        ph = Math.round(H * 56);
      c.width = pw * 4;
      c.height = ph * 4;
      const q = c.getContext('2d');
      q.scale(4, 4);
      q.fillStyle = '#25282f';
      q.fillRect(0, 0, pw, ph);
      const wr = (t, x, y, n, rot) => {
        let i = 0;
        for (const ch of t) {
          const f = F[ch];
          const fw = f ? f.length / 5 : 3;
          if (f)
            for (let b = 0; b < f.length; b++)
              if (f[b] === '1') {
                const u = (i + (b % fw)) * n,
                  v = ((b / fw) | 0) * n;
                rot ? q.fillRect(x + v, y - u - n, n, n) : q.fillRect(x + u, y + v, n, n);
              }
          if (ACC[ch]) for (const [u, v] of ACC[ch][1]) rot ? q.fillRect(x + v, y - i - u - 1, 1, 1) : q.fillRect(x + i + u, y + v, 1, 1);
          i += fw + 1;
        }
      };
      const bx = pw - 13;
      q.fillStyle = '#2f8fdc';
      q.fillRect(bx, ph > 90 ? 40 : 3, 10, ph - (ph > 90 ? 43 : 6));
      q.fillStyle = '#ffffff';
      if (ph > 90) wr(CITY.name, bx + 3, ph - 7, 1, 1);
      if (ph > 90) {
        q.imageSmoothingEnabled = false;
        q.drawImage(crest, pw * 0.5 - 12.2, 3.9, crest.width * 1.9, crest.height * 1.9);
      }
      q.fillStyle = '#ffffff';
      l.forEach((t, i) => wr(t, 3, (ph > 90 ? 46 : 5) + i * 7, 1));
      const t = new T.CanvasTexture(c);
      t.magFilter = T.NearestFilter;
      t.generateMipmaps = false;
      t.minFilter = T.LinearFilter;
      const p = new T.Mesh(new T.PlaneGeometry(w, H), new T.MeshLambertMaterial({ map: t, emissive: new T.Color('#24262c') }));
      p.position.set(0, 0.36 + H / 2, k ? -0.116 : 0.116);
      p.rotation.y = k ? Math.PI : 0;
      group.add(p);
    });
    scene.add(group);
    return group;
  }
  const signs = {};
  function signMesh(s) {
    let m = signs[s.id];
    if (m) return m;
    m =
      s.says === 'end'
        ? sign(words.signEnd, words.signBack, 0.9, 2)
        : s.big
          ? sign(words.welcome, words.bye, 0.9, 2)
          : s.says === 'mind'
            ? sign(words.signMind, words.signBack, 0.9, 0.9)
            : sign(words.signs[((s.n || 1) - 1) % words.signs.length], words.signBack, 0.9, 0.9);
    m.position.set(s.x, CURB, s.z);
    m.rotation.y = -Math.PI / 2 - 0.07;
    signs[s.id] = m;
    return m;
  }
  for (const s of street.signs) signMesh(s);
  return { signs, signMesh };
}
