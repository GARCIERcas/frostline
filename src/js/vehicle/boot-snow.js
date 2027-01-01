// Build the settled snow once in vehicle space. Orthographically rasterize the
// rear body panels from above and behind, keeping the outer
// surface. The trim, glass, light lenses and plate recess cut holes in the cap.
function buildBootSnow() {
  const nx = 251,
    ny = 170,
    step = 0.0076,
    rows = nx * ny;
  const dep = new Float32Array(rows).fill(-10),
    paint = new Uint8Array(rows);
  const weight = new Float32Array(rows),
    index = [],
    points = [],
    tex = [],
    amount = [];
  const cs = 0.8,
    sn = 0.6;
  for (const { id, geo } of ps[0]) {
    if (![0, 1, 4, 7, 8, 47, 49, 60, 64].includes(id)) continue;
    const { position: p } = geo.attributes,
      idx = geo.index.array;
    const u = new Float32Array(p.count),
      v = new Float32Array(p.count),
      d = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i),
        z = p.getZ(i) - 2;
      u[i] = p.getX(i) / step + 125;
      v[i] = (cs * y - sn * z + 0.185) / step;
      d[i] = sn * y + cs * z;
    }
    for (let k = 0; k < idx.length; k += 3) {
      const a = idx[k],
        b = idx[k + 1],
        c = idx[k + 2];
      if (pe(p.getZ(a), p.getZ(b), p.getZ(c)) < 1.38) continue;
      const ex = u[b] - u[a],
        ey = v[b] - v[a],
        fx = u[c] - u[a],
        fy = v[c] - v[a];
      const determinant = ex * fy - ey * fx;
      if (K(determinant) < 0.00001) continue;
      const x0 = pe(0, Di(We(u[a], u[b], u[c]))),
        x1 = We(nx - 1, Lt(pe(u[a], u[b], u[c])));
      const y0 = pe(0, Di(We(v[a], v[b], v[c]))),
        y1 = We(ny - 1, Lt(pe(v[a], v[b], v[c])));
      for (let j = y0; j <= y1; j++)
        for (let i = x0; i <= x1; i++) {
          const dx = i - u[a],
            dy = j - v[a];
          const b0 = (dx * fy - dy * fx) / determinant,
            c0 = (dy * ex - dx * ey) / determinant;
          if (b0 < 0 || c0 < 0 || b0 + c0 > 1) continue;
          const h = d[a] + (d[b] - d[a]) * b0 + (d[c] - d[a]) * c0,
            t = j * nx + i;
          if (h <= dep[t]) continue;
          dep[t] = h;
          paint[t] = +(id === 1);
        }
    }
  }
  const rand = gi(13921),
    values = Float32Array.from({ length: 65536 }, () => rand() - 0.5);
  function grain(x, y) {
    const u = Lt(x),
      v = Lt(y),
      dx = Le(x - u),
      dy = Le(y - v);
    const a = ((v & 255) << 8) + (u & 255),
      b = ((v & 255) << 8) + ((u + 1) & 255);
    return Ke(
      Ke(values[a], values[b], dx),
      Ke(values[(a + 256) & 65535], values[(b + 256) & 65535], dx),
      dy
    );
  }
  for (let j = 1; j < ny - 1; j++)
    for (let i = 1; i < nx - 1; i++) {
      const t = j * nx + i;
      if (!paint[t]) continue;
      const x = (i - 125) * step,
        h = j * step - 0.185,
        y = cs * h + sn * dep[t],
        z = 2 + cs * dep[t] - sn * h;
      if (z < 1.45 || y < 0.51 || y > 1.125) continue;
      const glass = Le((z + 0.26 * x * x - 1.869) / 0.083);
      const deck = Le((y - 0.858) / 0.101) * glass;
      const shelf = Le((y - 0.551) / 0.072) * Le((0.704 - y) / 0.051) * Le((z - 2.299) / 0.125);
      let edge = 1;
      for (const off of [-1, 1, -nx, nx]) {
        if (!paint[t + off] || K(dep[t] - dep[t + off]) > 0.037) {
          edge = 0;
          break;
        }
        if (!paint[t + 2 * off] || K(dep[t] - dep[t + 2 * off]) > 0.06) edge = 0.48;
      }
      const ridge = 0.5 + grain(x * 5, h * 8);
      const powder =
        1 + 0.44 * grain(x * 11, h * 13) + 0.19 * grain(x * 38, h * 48) + 0.066 * grain(x * 97, h * 103);
      weight[t] = edge * powder * (deck * (0.01 + 0.019 * ridge) + shelf * 0.01);
    }
  const lookup = new Int32Array(rows).fill(-1);
  function vertex(t) {
    if (lookup[t] >= 0) return lookup[t];
    const i = t % nx,
      j = Lt(t / nx),
      h = j * step - 0.185;
    const depth = dep[t] + weight[t] - 0.0008;
    const y = cs * h + sn * depth,
      z = 2 + cs * depth - sn * h;
    points.push((i - 125) * step, y, z);
    tex.push(i / nx, j / ny);
    amount.push(H(weight[t] * 70));
    return (lookup[t] = amount.length - 1);
  }
  function face(a, b, c) {
    if (!paint[a] || !paint[b] || !paint[c] || weight[a] + weight[b] + weight[c] < 0.001) return;
    if (pe(dep[a], dep[b], dep[c]) - We(dep[a], dep[b], dep[c]) > 0.046) return;
    index.push(vertex(a), vertex(b), vertex(c));
  }
  for (let j = 1; j < ny - 1; j++)
    for (let i = 1; i < nx - 1; i++) {
      const t = j * nx + i;
      face(t, t + 1, t + nx);
      face(t + 1, t + nx + 1, t + nx);
    }
  const sheet = new Ut();
  sheet.setAttribute("position", new cn(points, 3));
  sheet.setAttribute("uv", new cn(tex, 2));
  sheet.setAttribute("ao", new cn(amount, 1));
  sheet.setIndex(index);
  sheet.computeVertexNormals();
  const snow = pi(snowSkin);
  Pn(sheet, snow, Mn);
}
