/* Can this body reach the end with no crowns, powers or favors? A flood fill on a 5 cm grid.
   G: anything with the street S, the body W, solids(), wallAt() and the curb edge */
export function wayThrough(G, from = { x: 0, z: -1.3 }) {
  const { S, W } = G,
    DX = 0.1,
    DZ = 0.05,
    X0 = -2,
    Z0 = -2.6;
  const nx = Math.round((S.shopX - X0) / DX),
    nz = Math.round(4.8 / DZ),
    seen = new Uint8Array((nx + 1) * (nz + 1));
  const solids = G.solids().filter((b) => b.k !== 'door'),
    walls = [],
    ramps = [],
    near = [];
  for (let i = 0; i <= nx; i++) {
    const x = X0 + i * DX;
    walls.push(G.wallAt(x + W.ox - W.hx, x + W.ox + W.hx));
    near.push(solids.filter((b) => Math.abs(x + W.ox - b.x) < W.hx + b.hx));
    ramps.push(S.ramps.some((p) => Math.abs(p.x - x) < p.hw));
  }
  const free = (i, j) => {
    const z = Z0 + j * DZ;
    if (z - W.hz < walls[i]) return false;
    if (W.wheels && z > G.edge + 1e-6 && z < G.edge + 2 * W.hz && !ramps[i]) return false;
    return !near[i].some((b) => Math.abs(z - b.z) < W.hz + b.hz);
  };
  /* cells still to visit, as numbers. Forward is pushed last, so it is tried first */
  const H = nz + 1,
    todo = [Math.max(0, Math.round((from.x - X0) / DX)) * H + Math.round((from.z - Z0) / DZ)];
  let far = 0;
  while (todo.length) {
    const cell = todo.pop();
    if (seen[cell]) continue;
    seen[cell] = 1;
    const i = Math.floor(cell / H),
      j = cell % H;
    if (!free(i, j)) continue;
    const x = X0 + i * DX;
    far = Math.max(far, x);
    if (x + W.ox > S.shopX - 0.5 && Z0 + j * DZ < G.edge) return { ok: true, far };
    if (i > 0) todo.push(cell - H);
    if (j > 0) todo.push(cell - 1);
    if (j < nz) todo.push(cell + 1);
    if (i < nx) todo.push(cell + H);
  }
  return { ok: false, far };
}
