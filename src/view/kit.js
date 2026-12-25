/* The drawing kit: coloured boxes merged into one mesh, pixel lettering, and repeatable dice.
   Everything else in the view, and every character, draws with these. */
export function createKit(kit) {
  const { T, street } = kit;
  const F = {
    0: '111101101101111',
    3: '111001011001111',
    5: '111100111001111',
    6: '111100111101111',
    7: '111001001010010',
    8: '111101111101111',
    9: '111101111001111',
    ',': '000000000010100',
    ':': '000010000010000',
    A: '010101111101101',
    B: '110101110101110',
    C: '111100100100111',
    D: '110101101101110',
    E: '111100110100111',
    F: '111100110100100',
    G: '111100101101111',
    H: '101101111101101',
    I: '111010010010111',
    J: '001001001101111',
    K: '101101110101101',
    L: '100100100100111',
    M: '1000111011101011000110001',
    N: '10011101101110011001',
    O: '111101101101111',
    P: '111101111100100',
    Q: '111101101111001',
    R: '110101110101101',
    S: '111100111001111',
    T: '111010010010010',
    U: '101101101101111',
    V: '101101101101010',
    W: '1000110001101011101110001',
    X: '101101010101101',
    Y: '101101010010010',
    Z: '111001010100111',
    '!': '010010010000010',
    "'": '010010000000000',
    1: '010110010010111',
    2: '111001111100111',
    4: '101101111001001',
    '?': '111001010000010',
    '-': '000000111000000',
    '.': '000000000000010',
  };
  const ACC = {
    Á: ['A', [[2, -2]]],
    É: ['E', [[2, -2]]],
    Í: ['I', [[2, -2]]],
    Ó: ['O', [[2, -2]]],
    Ú: ['U', [[2, -2]]],
    Â: ['A', [[1, -2]]],
    Ê: ['E', [[1, -2]]],
    Ã: [
      'A',
      [
        [0, -2],
        [1, -2],
        [2, -2],
      ],
    ],
    Õ: [
      'O',
      [
        [0, -2],
        [1, -2],
        [2, -2],
      ],
    ],
    Ç: [
      'C',
      [
        [1, 5],
        [1, 6],
      ],
    ],
    À: ['A', [[0, -2]]],
  };
  for (const k in ACC) F[k] = F[ACC[k][0]];
  function tex(lines, fg, bg, pad, border) {
    pad = pad == null ? 2 : pad;
    const fw = (c) => (F[c] ? F[c].length / 5 : 3),
      lw = (l) => [...l].reduce((a, c) => a + fw(c) + 1, -1),
      W = Math.max(...lines.map(lw)) + pad * 2,
      /* accents stand above the first line and cedillas hang below the last: make room if the margin is too thin */
      marks = (l) => [...l].flatMap((ch) => (ACC[ch] ? ACC[ch][1].map((dot) => dot[1]) : [])),
      above = Math.max(0, -Math.min(0, ...marks(lines[0])) - pad),
      below = Math.max(0, Math.max(0, ...marks(lines[lines.length - 1])) - 4 - pad),
      top = pad + above,
      H = lines.length * 7 - 2 + pad * 2 + above + below,
      c = document.createElement('canvas');
    c.width = W * 4;
    c.height = H * 4;
    const g = c.getContext('2d');
    g.scale(4, 4);
    if (bg) {
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    }
    if (border) {
      g.fillStyle = border;
      g.fillRect(0, 0, W, 1);
      g.fillRect(0, H - 1, W, 1);
      g.fillRect(0, 0, 1, H);
      g.fillRect(W - 1, 0, 1, H);
    }
    g.fillStyle = fg;
    lines.forEach((l, k) => {
      let x = Math.floor((W - lw(l)) / 2);
      for (const ch of l) {
        const f = F[ch];
        if (f) for (let i = 0; i < f.length; i++) if (f[i] === '1') g.fillRect(x + (i % fw(ch)), top + k * 7 + ((i / fw(ch)) | 0), 1, 1);
        if (ACC[ch]) for (const [u, v] of ACC[ch][1]) g.fillRect(x + u, top + k * 7 + v, 1, 1);
        x += fw(ch) + 1;
      }
    });
    const t = new T.CanvasTexture(c);
    t.magFilter = T.NearestFilter;
    t.minFilter = T.LinearFilter;
    t.generateMipmaps = false;
    t.asp = W / H;
    return t;
  }
  const plate = (lines, fg, bg, w, o = {}) => {
    const t = tex(lines, fg, bg, o.pad, o.border),
      m = new T.Mesh(
        new T.PlaneGeometry(w, w / t.asp),
        new (o.glow ? T.MeshBasicMaterial : T.MeshLambertMaterial)({
          map: t,
          transparent: !bg,
          side: o.two ? T.DoubleSide : T.FrontSide,
          ...(o.glow ? {} : { emissive: new T.Color('#1c1826') }),
        }),
      );
    return m;
  };
  /* merged coloured boxes */
  const lit = new T.MeshLambertMaterial({ vertexColors: true }),
    glow = new T.MeshBasicMaterial({ vertexColors: true });
  /* Collects boxes and cylinders and turns them into one mesh: new MeshBuilder().box(...).cyl(...).done()
     box(x, y, z, width, height, depth, color, options): x and z are the middle, y is the bottom.
     options: rx, ry, rz turn it; tx, tz make the top narrower (0.5 is half); sx shifts the top; e: 1 makes it glow */
  function MeshBuilder() {
    this.a = [[], [], []];
    this.b = [[], [], []];
  }
  const M4 = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    N3 = new T.Matrix3(),
    V = new T.Vector3(),
    CO = new T.Color();
  MeshBuilder.prototype.geo = function (g, x, y, z, col, o = {}) {
    g = g.index ? g.toNonIndexed() : g;
    E.set(o.rx || 0, o.ry || 0, o.rz || 0);
    Q.setFromEuler(E);
    M4.compose(new T.Vector3(x, y, z), Q, new T.Vector3(1, 1, 1));
    N3.getNormalMatrix(M4);
    g.computeVertexNormals();
    const P = g.attributes.position,
      NN = g.attributes.normal,
      t = o.e ? this.b : this.a;
    CO.set(col);
    for (let i = 0; i < P.count; i++) {
      V.fromBufferAttribute(P, i).applyMatrix4(M4);
      t[0].push(V.x, V.y, V.z);
      V.fromBufferAttribute(NN, i).applyMatrix3(N3).normalize();
      t[1].push(V.x, V.y, V.z);
      t[2].push(CO.r, CO.g, CO.b);
    }
    return this;
  };
  MeshBuilder.prototype.box = function (x, y, z, w, h, d, col, o = {}) {
    const g = new T.BoxGeometry(w, h, d);
    if (o.tx || o.tz || o.sx) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++)
        if (p.getY(i) > 0) {
          p.setX(i, p.getX(i) * (o.tx || 1) + (o.sx || 0));
          p.setZ(i, p.getZ(i) * (o.tz || 1));
        }
    }
    return this.geo(g, x, y + h / 2, z, col, o);
  };
  MeshBuilder.prototype.cyl = function (x, y, z, r, l, col, o = {}) {
    return this.geo(new T.CylinderGeometry(o.r2 || r, r, l, o.n || 12), x, y, z, col, o);
  };
  MeshBuilder.prototype.done = function () {
    const group = new T.Group();
    [
      [this.a, lit],
      [this.b, glow],
    ].forEach(([t, m], k) => {
      if (!t[0].length) return;
      const g = new T.BufferGeometry();
      ['position', 'normal', 'color'].forEach((n, i) => g.setAttribute(n, new T.Float32BufferAttribute(t[i], 3)));
      const q = new T.Mesh(g, m);
      q.castShadow = !k;
      q.receiveShadow = !k;
      group.add(q);
    });
    return group;
  };
  let sd = ((street.seed * 97 + 5) % 2147483646) + 1;
  const random = () => {
      sd = (sd * 16807) % 2147483647;
      return sd / 2147483647;
    },
    pick = (a) => a[(random() * a.length) | 0];
  return { tex, plate, MeshBuilder, lit, glow, random, pick, F, ACC };
}
