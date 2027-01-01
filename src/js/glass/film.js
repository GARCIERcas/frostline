function Xy() {
  (Ul = new zt(qu * 1.5, qu * 0.875, { depthBuffer: !1, stencilBuffer: !1 })),
    (ta = new Ut()),
    ta.setAttribute("position", new Pt(Nl, 3).setUsage(rs)),
    ta.setAttribute("filmState", new Pt(Ya, 4).setUsage(rs)),
    ta.setAttribute("impact", new Pt(hitSize, 1).setUsage(rs)),
    (Yu = new Ns());
  let n = new It({
    transparent: !0,
    blending: nl,
    depthWrite: !1,
    depthTest: !1,
    vertexShader: shader("glass/film.vert.glsl"),
    fragmentShader: shader("glass/film.frag.glsl"),
  });
  (Tu = new Fs(ta, n)), (Tu.frustumCulled = !1), Yu.add(Tu);
}
function qy() {
  if (it !== "drive" && mi !== "seat") return null;
  if ($.cameraMode.value < 3.5) {
    const m = $.worldToLocal.value.elements,
      c = we.position;
    const y = m[1] * c.x + m[5] * c.y + m[9] * c.z + m[13];
    const z = m[2] * c.x + m[6] * c.y + m[10] * c.z + m[14];
    if (!In || z > 2.42 * (y - 1.11) + 0.16) return null;
  }
  Ul || Xy();
  let n = 0;
  for (let e = 0; e < In; e++) {
    let t = Ui[e],
      i = t.age,
      s = t.water,
      r = 1 - Le(((i - t.thaw) / (t.end - t.thaw) - 0.19) / 0.81),
      a = 1 - s,
      o = t.strike ? 1 : Le(i * 12.7),
      l = t.tail,
      c = t.r * qu * 3.13 * (1 - 0.094 * s) * (0.55 + 0.45 * $t(r)),
      h = n * 3,
      u = n * 4;
    const spread = t.strike * (1 - Le(i / 0.23));
    hitSize[n] = spread;
    c *= 1 + spread * 0.32;
    (Nl[h] = t.x),
      (Nl[h + 1] = t.y),
      (Nl[h + 2] = pe(2.6, c)),
      (Ya[u] = a * o),
      (Ya[u + 1] = Le(s * 1.19) * $t(r)),
      (Ya[u + 2] = t.seed),
      (Ya[u + 3] = l),
      n++;
  }
  if ((ta.setDrawRange(0, n), n))
    for (let e of ["position", "filmState", "impact"]) {
      let t = ta.attributes[e];
      t.clearUpdateRanges(), t.addUpdateRange(0, n * t.itemSize), (t.needsUpdate = !0);
    }
  return Ne.setRenderTarget(Ul), Ne.render(Yu, vc), Ul.texture;
}
