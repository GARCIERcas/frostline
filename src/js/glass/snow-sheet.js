// The particles carry individual snow cores. This lower resolution sheet
// remembers the slush they leave behind after contact, melting and wiping.
// One texel = 3.9 mm. Red stores packed snow, green the wet film.
function makeSnowSheet() {
  const width = 384,
    height = 224,
    count = width * height,
    scale = width / 1.5;
  const depth = new Float32Array(count),
    wet = new Float32Array(count);
  const chilling = new Float32Array(count),
    pixels = new Uint8Array(count * 2);
  const map = new is(pixels, width, height, Sl);
  map.minFilter = map.magFilter = Zt;
  map.needsUpdate = true;
  let elapsed = 0,
    active = false,
    dirty = false,
    prepared = false;
  const steps = 192;
  const blades = Ci.map((blade) => ({
    ...blade,
    slices: Array.from({ length: steps }, () => []),
    ridge: new Float32Array(200),
  }));
  function prepare() {
    if (prepared) return;
    prepared = true;
    for (let i = 0; i < count; i++) {
      const x = ((i % width) + 0.5) / scale - 0.75,
        y = (Lt(i / width) + 0.5) / scale;
      const rim = We(0.698 - 0.181 * y - K(x), 0.774 - 0.175 * x * x - y, y - 0.026);
      const cold = 1 - Le((rim - 0.008) / 0.116),
        shelter = Le((kp(x, y) + 0.006) / 0.046);
      chilling[i] = pe(cold, shelter * 0.86);
      if (rim < -0.049) continue;
      for (const blade of blades) {
        const dx = x - blade.x,
          dy = y - tc,
          r = Gn(dx, dy);
        if (r > blade.tip || r < 0.098) continue;
        const t = (xo(dy, dx) - ec) / (blade.end - ec);
        if (t >= 0 && t < 1) blade.slices[Lt(t * steps)].push(i, Lt(r * scale));
      }
    }
  }
  function reset() {
    depth.fill(0);
    wet.fill(0);
    pixels.fill(0);
    for (const blade of blades) blade.ridge.fill(0);
    map.needsUpdate = true;
    elapsed = 0;
    active = dirty = false;
  }
  function settle(mark) {
    const x = (mark.x + 0.75) * scale,
      y = mark.y * scale;
    const ix = Lt(x),
      iy = Lt(y),
      k = iy * width + ix;
    const large = mark.r * scale,
      cold = chilling[k];
    // Damp glass captures fragments more readily. Blower heat and shear
    // keep the middle of the driver's swept area relatively clean.
    const mass =
      (0.0037 + 0.031 * cold + 0.009 * mark.strike) *
      (0.42 + 1.25 * mark.seed * mark.seed) *
      (0.41 + 1.65 * large) *
      (1 + 0.46 * wet[k]);
    const radius = 0.61 + large * 1.34 + 0.42 * mark.seed + 0.21 * cold;
    const inv = 1 / (radius * radius);
    for (let row = iy - 2; row <= iy + 2; row++) {
      const dy = row + 0.5 - y;
      const cy = dy * dy * (1.24 - 0.57 * mark.seed);
      for (let col = ix - 2; col <= ix + 2; col++) {
        const dx = col + 0.5 - x + 0.42 * dy * (mark.seed - 0.5);
        const f = 1 - (dx * dx + cy) * inv;
        if (f <= 0) continue;
        const j = row * width + col;
        depth[j] = We(1.48, depth[j] + mass * f);
      }
    }
    active = true;
  }
  function trail(k, strength) {
    if (k < 0 || k >= count) return;
    wet[k] = pe(wet[k], strength);
    active = true;
  }
  function sweep(from, to) {
    if (!active) return;
    const turn = Cn * 0.5;
    // Split a long frame at the reversal so both strokes clear the full arc.
    if (from < turn && to > turn) {
      sweep(from, turn);
      sweep(turn, to);
      return;
    }
    const out = from < turn;
    const phase = (s) => Ue(steps * (0.5 - 0.5 * Ze(Wt * H(s / Cn))));
    const a = phase(from),
      b = phase(to);
    for (const blade of blades) {
      const { slices, ridge } = blade;
      for (let u = We(a, b); u < pe(a, b); u++) {
        const row = slices[u];
        for (let i = 0; i < row.length; i += 2) {
          const idx = row[i],
            r = row[i + 1],
            snow = depth[idx];
          if (out) ridge[r] += snow * 0.4;
          wet[idx] = We(1, 0.16 * wet[idx] + 0.39 * snow + 0.013 * wipeWet.value);
          depth[idx] = snow * 0.024;
        }
      }
      if (out && to >= turn) {
        // Leave broken ridges just beyond each blade, never a drawn white line.
        for (let r = 25; r < ridge.length; r++) {
          const amount = We(1.65, ridge[r]);
          if (amount < 0.008) continue;
          const offset = 1.84 + 0.89 * j(2.61 * r) + 0.73 * j(0.39 * r + blade.x);
          const x = Lt((blade.x + 0.75) * scale + blade.ca * r - blade.sa * offset);
          const y = Lt(tc * scale + blade.sa * r + blade.ca * offset);
          if (x <= 0 || x >= width - 1 || y <= 0 || y >= height - 1) continue;
          const k = y * width + x;
          depth[k] = We(1.5, depth[k] + amount * 0.63);
          depth[k - 1] = We(1.5, depth[k - 1] + amount * 0.21);
          depth[k + width] = We(1.5, depth[k + width] + amount * 0.16);
        }
        ridge.fill(0);
      }
    }
    dirty = true;
  }
  function advance(step) {
    if (Ln.value < 0.001) {
      if (active || dirty) reset();
      return;
    }
    if (!active) return;
    elapsed += step;
    const thaw = elapsed >= 0.096;
    if (!dirty && !thaw) return;
    let live = false;
    const heat = 1 + 0.64 * H(K(v.u) / 29);
    for (let i = 0; i < count; i++) {
      let snow = depth[i],
        film = wet[i];
      if (thaw && (snow > 0 || film > 0)) {
        const cold = chilling[i];
        const lost = snow * We(1, elapsed * (0.208 + 0.85 * heat * (1 - cold)));
        snow -= lost;
        film = We(1, film * pe(0, 1 - elapsed * (0.37 - 0.21 * cold)) + lost * 0.86);
        depth[i] = snow < 0.0018 ? 0 : snow;
        wet[i] = film < 0.0018 ? 0 : film;
      }
      if (snow >= 0.0018 || film >= 0.0018) live = true;
      pixels[2 * i] = We(255, Ue(255 * snow));
      pixels[2 * i + 1] = We(255, Ue(255 * film));
    }
    if (thaw) elapsed = 0;
    active = live;
    dirty = false;
    map.needsUpdate = true;
  }
  return { map, prepare, reset, settle, sweep, advance, trail };
}
const snowSheet = makeSnowSheet();
