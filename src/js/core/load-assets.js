function Lp(n, e, t, i = vn, s = Br) {
  let r = new is(n, e, t, i);
  return (
    (r.wrapS = r.wrapT = s),
    (r.generateMipmaps = !0),
    (r.minFilter = wl),
    (r.magFilter = Zt),
    (r.needsUpdate = !0),
    r
  );
}
async function Ry() {
  let { out: n, geometry: e, img: t, loops: i } = window.ASSETS,
    s = Cy(window.ASSETS.skyVolume);
  (Pp = window.ASSETS.motor),
    (Bu = new Int16Array(Qr(window.ASSETS.blade).buffer)),
    (Ip = window.ASSETS.contact.map((c) => new Int16Array(Qr(c).buffer)));
  let r = new Response(
    new Blob([Qr(e)]).stream().pipeThrough(new DecompressionStream("gzip"))
  ).arrayBuffer();
  await Promise.all(
    Object.entries(t).map(async ([c, h]) => {
      let u = Qr(h),
        f = await createImageBitmap(new Blob([u]), {
          colorSpaceConversion: "none",
          premultiplyAlpha: "none",
        }),
        m = new nn(f);
      (m.flipY = !1),
        (m.wrapS = m.wrapT = Br),
        (m.needsUpdate = !0),
        (m.anisotropy = ["fresh", "ruts", "rutsAO", "groove"].includes(c) ? 4 : 2),
        (Zl[c] = m),
        $[c] && ($[c].value = m);
    })
  );
  let a = await r,
    o = 0;
  for (let [c, h, u, f] of n) {
    let m = new Ut(),
      g = new Int16Array(a, o, u * 8),
      x = new Int8Array(a, o, u * 16),
      d = new Float32Array(3 * u),
      p = new Int8Array(3 * u),
      w = new Float32Array(2 * u),
      b = new Uint8Array(u);
    for (let S = 0; S < u; S++) {
      for (let C = 0; C < 3; C++)
        (d[3 * S + C] = g[S * 8 + C] / (c < 2 ? 1e4 : 1800)), (p[3 * S + C] = x[S * 16 + 6 + C]);
      (w[S * 2] = g[S * 8 + 5] / 1024),
        (w[S * 2 + 1] = g[S * 8 + 6] / 1024),
        (b[S] = x[S * 16 + 9] & 255);
    }
    o += u * 16;
    for (let [S, C, E, A] of [
      ["position", d, 3, !1],
      ["normal", p, 3, !0],
      ["uv", w, 2, !1],
      ["ao", b, 1, !0],
    ])
      m.setAttribute(S, new Pt(C, E, A));
    m.setIndex(new Pt(new Uint16Array(a, o, f), 1)),
      (o += f * 2 + (f % 2) * 2),
      ps[c].push({ geo: m, id: h });
  }
  await Promise.all([s, readCabinLight()]), (window.ASSETS = null);
  let l = new Uint8Array(256 * 256 * 4);
  for (let c = 0; c < l.length; c++) l[c] = nt() * 256;
  $.cloud.value = Lp(l, 256, 256);
}
