var b_ = shader("world/road.glsl").replaceAll("packed", "pressedSnow"),
  Iu = new Us(),
  M_ = new Xe(),
  Lu = new Xe(),
  Du = new Xe();
function w_(n, e, t, i) {
  (!Lu.equals(t.matrixWorldInverse) || !Du.equals(t.projectionMatrix)) &&
    (Lu.copy(t.matrixWorldInverse),
    Du.copy(t.projectionMatrix),
    Iu.setFromProjectionMatrix(M_.multiplyMatrices(Du, Lu)));
  let s = this.userData.strip,
    r = i.index.count;
  Iu.intersectsBox(s.outer) ? Iu.intersectsBox(s.road) || (r = s.shoulders) : (r = 0),
    i.setDrawRange(0, r);
}
function S_() {
  let n = Lp(Oi, ni, Vn, Zr);
  (n.generateMipmaps = !1), (n.minFilter = Zt), (n.wrapS = ai), ($.snowMap.value = n);
  let e = pi(b_, {}, shader("world/road.vert.glsl")),
    t = [];
  for (let c = 0; c <= 82; c++) t.push(c * 0.075);
  for (let c of [6.45, 6.82, 7.4, 8.35, 9.7, 11.4, 14, 18, 24, 32, 49, 72]) t.push(c);
  let i = t
      .slice(1)
      .reverse()
      .map((c) => -c)
      .concat(t),
    s = [],
    r = i.length,
    a = 33,
    o = 0;
  for (let c = 0; c < 2; c++) {
    for (let h = 0; h < a - 1; h++)
      for (let u = 0; u < r - 1; u++) {
        if (+(u >= 10 && u < r - 11) !== c) continue;
        let f = h * r + u;
        s.push(f, f + 1, f + r, f + r, f + 1, f + r + 1);
      }
    c || (o = s.length);
  }
  let l = new Hr(s, 1);
  for (let c = 0; c < 27; c++) {
    let h = new Ut();
    h.setIndex(l);
    for (let [m, g] of [
      ["position", 3],
      ["uv", 2],
      ["ao", 1],
      ["normal", 3],
    ])
      h.setAttribute(m, new Pt(new Float32Array(a * r * g), g).setUsage(rs));
    let u = Pn(h, e);
    (u.frustumCulled = !0),
      u.layers.enable(1),
      u.layers.enable(2),
      u.layers.enable(4),
      (u.userData.strip = { road: new Fn(), outer: new Fn(), shoulders: o }),
      (u.onBeforeRender = w_),
      (u.visible = c < 25);
    let f = { mesh: u, cross: i, rows: a, start: 1e6, next: 1e6, filled: 0 };
    u.visible ? io.push(f) : Xs.push(f);
  }
}
var Xs = [];
function Uu(n, e, t = 33) {
  let { mesh: i, cross: s, rows: r } = n,
    a = i.geometry,
    { position: o, uv: l, ao: c } = a.attributes,
    { road: h, outer: u } = i.userData.strip;
  if ((n.next !== e && ((n.start = 1e6), (n.next = e), (n.filled = 0), h.makeEmpty()), n.start === e))
    return;
  let f = s[s.length - 11],
    m = We(r, n.filled + t),
    g = n.filled * s.length;
  for (let x = n.filled; x < m; x++) {
    let d = e + 0.25 * x,
      p = sn(ei, d),
      w = ys(d),
      b = 1 / sn(pr, d);
    (h.min.x = We(h.min.x, p - f * b - 0.02)), (h.max.x = pe(h.max.x, p + f * b + 0.02));
    for (let S of s) o.setXYZ(g, p + S * b, yd(S, d, w), -d), l.setXY(g, S, d), c.setX(g++, w);
  }
  (n.filled = m),
    !(m < r) &&
      ((o.needsUpdate = l.needsUpdate = c.needsUpdate = !0),
      a.computeVertexNormals(),
      a.computeBoundingBox(),
      a.computeBoundingSphere(),
      u.copy(a.boundingBox),
      (u.min.y -= 0.24),
      (u.max.y += 0.04),
      (h.min.y = u.min.y),
      (h.max.y = u.max.y),
      (h.min.z = u.min.z),
      (h.max.z = u.max.z),
      (n.start = e));
}
function T_(n) {
  let e = Lt((n - 64) / 8),
    t = io.length;
  if (e !== cp) {
    for (let s = e; s < e + t; s++) {
      let r = (s + t * 20) % t,
        a = s * 8,
        o = io[r];
      if (o.start === a) continue;
      let l = Xs[0].next === a ? 0 : Xs[1].next === a ? 1 : -1;
      if (l === -1) Uu(o, a);
      else {
        let c = Xs[l];
        Uu(c, a), (o.mesh.visible = !1), (c.mesh.visible = !0), (Xs[l] = o), (io[r] = c);
      }
    }
    (cp = e), ($.snowS.value = n);
  }
  let i = v.u < -0.13 ? 1 : 0;
  for (let s = 0; s < 2; s++) {
    let r = i ^ s,
      a = Xs[r],
      o = (r ? e - 1 : e + t) * 8;
    if (a.start !== o) {
      Uu(a, o, 5);
      break;
    }
  }
}
