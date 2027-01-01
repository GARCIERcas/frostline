// Secondary cabin light. Look down from the overhead console to collect
// surface positions, normals and material groups in a reflective shadow map.
// Integrate their diffuse return into a small 3D grid attached to the car.
// Unlike screen-space lighting, this also sees the seat beside the driver.
const cabinGI = { surface: null, grid: null, gather: null, integrate: null, lamp: -1, dirty: true };
function prepareCabinGI(makePass, type) {
  if (type !== Os) return;
  const cache = cabinGI;
  cache.surface = new zt(16, 12, { count: 3, type, minFilter: Ot, magFilter: Ot, depthBuffer: false });
  cache.grid = new zt(12 * 16, 8, { type, depthBuffer: false });
  cache.gather = makePass(Vi.replaceAll("varying ", "") + _o + shader("lighting/cabin-surface.glsl"), {
    ...$,
    lining: te(null),
    carPose: te(Mn.matrixWorld),
  });
  cache.integrate = makePass(shader("lighting/cabin-integrate.glsl"), {
    patches: te(cache.surface.textures[0]),
    directions: te(cache.surface.textures[1]),
    radiance: te(cache.surface.textures[2]),
  });
}
function updateCabinGI() {
  const cache = cabinGI;
  $.hasCabinGI.value = 0;
  if (!bt || !cache.grid || !vehicleLight.domeTarget) return;
  if (cache.dirty || cache.lamp !== $.cabinLamp.value) {
    cache.gather.uniforms.lining.value = vehicleLight.domeTarget.texture;
    rc.material = cache.gather;
    Ne.setRenderTarget(cache.surface);
    Ne.render(ac, vc);
    rc.material = cache.integrate;
    Ne.setRenderTarget(cache.grid);
    Ne.render(ac, vc);
    Ne.setRenderTarget(null);
    cache.dirty = false;
    cache.lamp = $.cabinLamp.value;
  }
  $.cabinField.value = cache.grid.texture;
  $.hasCabinGI.value = 1;
}

// A tile of irregular pressed grain. RG are local slopes, B is relief and
// A carries hairline brushing. Mipmaps filter the grain in distant views.
function makeCabinGrain() {
  const size = 512,
    count = 84,
    rand = gi(130488);
  const seeds = new Float32Array(count * count * 2);
  const height = new Float32Array(size * size);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = 0.11 + 0.78 * rand();
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      const x = (col * count) / size + 0.135 * j((row * Wt * 23) / size),
        y = (row * count) / size + 0.14 * j((col * Wt * 37) / size);
      let nearest = 8,
        next = 8;
      const u = Lt(x),
        v = Lt(y);
      for (let b = v - 1; b <= v + 1; b++)
        for (let a = u - 1; a <= u + 1; a++) {
          const k = 2 * (((a + count) % count) + ((b + count) % count) * count);
          const d = (x - a - seeds[k]) ** 2 + (y - b - seeds[k + 1]) ** 2;
          if (d < nearest) {
            next = nearest;
            nearest = d;
          } else if (d < next) next = d;
        }
      const ridge = Le(($t(next) - $t(nearest)) / 0.22);
      height[row * size + col] = 0.14 + 0.41 * ridge + 0.19 * H(1 - nearest) + 0.26 * (rand() - 0.5);
    }
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    let brush = rand();
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      data[i] = Ue(255 * H(0.5 + at(x - 1, y) - at(x + 1, y)));
      data[i + 1] = Ue(255 * H(0.5 + at(x, y - 1) - at(x, y + 1)));
      data[i + 2] = Ue(255 * at(x, y));
      brush = 0.968 * brush + 0.032 * rand();
      data[i + 3] = Ue(255 * H(0.5 + (brush - 0.5) * 2.1 + 0.36 * (rand() - 0.5)));
    }
  }
  // Keep all three finishes in one mipmapped array. This also keeps the
  // car shader within WebGL 2's minimum of 16 fragment texture units.
  const plane = size * size,
    layers = new Uint8Array(12 * plane);
  layers.set(data);
  const bits = size - 1;
  const index = (x, y) => (x & bits) + size * (y & bits);
  const field = new Float32Array(plane);
  for (let i = 0; i < plane; i++) field[i] = rand() - 0.5;
  // Periodic value noise. Coarse changes in the lay of the fabric and
  // short, slightly aligned fibres are filtered independently of the hide.
  // Lattices at octave intervals must share both edges of the tile.
  function tuft(x, y, shift, dx, dy) {
    const u = x >> shift,
      v = y >> shift,
      mask = bits >> shift;
    const a = Le((x - (u << shift)) / (1 << shift)),
      b = Le((y - (v << shift)) / (1 << shift));
    const l = dx + u,
      r = dx + ((u + 1) & mask),
      t = dy + v,
      d = dy + ((v + 1) & mask);
    return (
      (1 - b) * ((1 - a) * field[index(l, t)] + a * field[index(r, t)]) +
      b * ((1 - a) * field[index(l, d)] + a * field[index(r, d)])
    );
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = index(x, y),
        k = 4 * (plane + i);
      const a = tuft(x, y, 6, 0, 9),
        b = tuft(x, y, 4, 30, 31),
        c = tuft(x, y, 2, 168, 265);
      const pile = 0.5 * a + 0.37 * b + 0.36 * c + 0.22 * tuft(x, y, 1, 71, 81);
      const fibre = field[i] + 0.48 * (field[index(x - 1, y)] + field[index(x + 1, y)]);
      const cross = field[index(y, x)] + 0.45 * field[index(y + 1, x)];
      layers[k] = Ue(255 * H(0.5 + pile));
      layers[k + 1] = Ue(255 * H(0.5 + 0.58 * fibre));
      layers[k + 2] = Ue(255 * H(0.5 + 0.47 * cross));
      layers[k + 3] = Ue(255 * H(0.5 + 0.71 * b + 0.49 * c));
      // Variable ridge width, broken pore edges and small curling folds.
      const u = x + 2.6 * b + 0.99 * c,
        v = y + 2.34 * tuft(x, y, 4, 149, 58) + 0.85 * tuft(x, y, 2, 7, 271);
      const ix = Math.floor(u),
        iy = Math.floor(v),
        fx = u - ix,
        fy = v - iy;
      const ridge =
        (1 - fy) * ((1 - fx) * at(ix, iy) + fx * at(ix + 1, iy)) +
        fy * ((1 - fx) * at(ix, iy + 1) + fx * at(ix + 1, iy + 1));
      layers[k + 4 * plane + 2] = Ue(255 * H(ridge + 0.12 * c + 0.08 * field[i]));
      layers[k + 4 * plane + 3] = Ue(255 * H(0.5 + 0.39 * b + 0.34 * c + 0.13 * fibre));
    }
  const grain = (x, y) => layers[8 * plane + 4 * index(x, y) + 2];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const k = 8 * plane + 4 * index(x, y);
      layers[k] = Ue(255 * H(0.5 + (grain(x - 1, y) - grain(x + 1, y)) / 248));
      layers[k + 1] = Ue(255 * H(0.5 + (grain(x, y - 1) - grain(x, y + 1)) / 248));
    }
  const tex = new hl(layers, size, size, 3);
  tex.wrapS = tex.wrapT = Br;
  tex.generateMipmaps = true;
  tex.minFilter = wl;
  tex.magFilter = Zt;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  $.trimGrain.value = tex;
}
