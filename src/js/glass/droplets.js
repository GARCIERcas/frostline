function zp() {
  if (Kr) return;
  let n = vs,
    e = cr;
  for (let { id: a, geo: o } of ps[0]) {
    if (a !== 15 && a !== 16) continue;
    let l = o.attributes.position,
      c = o.index.array,
      h = (u) => [(l.getZ(u) + 0.84) / xs - 0.5, (l.getY(u) - 0.88) / xs - 0.5, l.getX(u)];
    for (let u = 0; u < c.length; u += 3) {
      let [f, m, g] = h(c[u]),
        [x, d, p] = h(c[u + 1]),
        [w, b, S] = h(c[u + 2]),
        C = (d - b) * (f - w) + (w - x) * (m - b);
      if (K(C) < 1e-5) continue;
      let E = g > 0 ? e : 0;
      for (let A = pe(0, Di(We(m, d, b))); A <= We(e - 1, pe(m, d, b)); A++)
        for (let P = pe(0, Di(We(f, x, w))); P <= We(n - 1, pe(f, x, w)); P++) {
          let W = ((d - b) * (P - w) + (w - x) * (A - b)) / C,
            y = ((b - m) * (P - w) + (f - w) * (A - b)) / C,
            _ = 1 - W - y;
          if (We(W, y, _) < -1e-6) continue;
          let D = (A + E) * n + P,
            L = g * W + p * y + S * _;
          K(L) > K(Ju[D]) && (Ju[D] = L), (ic[D] = 100);
        }
    }
  }
  let t = ic,
    i = 1.414214;
  for (let a = n; a < t.length - n; a++)
    t[a] && (t[a] = We(t[a], t[a - n] + 1, t[a - 1] + 1, t[a - n - 1] + i, t[a - n + 1] + i));
  for (let a = t.length - n - 1; a >= n; a--)
    t[a] && (t[a] = We(t[a], t[a + n] + 1, t[a + 1] + 1, t[a + n + 1] + i, t[a + n - 1] + i));
  let s = new Uint8Array(t.length),
    r = [];
  for (let a = 0; a < t.length; a++) t[a] >= 2 && r.push(a), (s[a] = Ue(We(255, t[a] * 5)));
  (Fl = Uint32Array.from(r)),
    (Kr = new is(s, n, e * 2, Zr)),
    (Kr.magFilter = Kr.minFilter = Zt),
    (Kr.needsUpdate = !0);
}
function Zy(n, e, t) {
  let i = Lt((n + 0.84) / xs),
    s = Lt((e - 0.88) / xs);
  return i < 0 || i >= vs || s < 0 || s >= cr ? -1 : (s + (t ? cr : 0)) * vs + i;
}
function Op(n, e, t) {
  let i = (n + 0.84) / xs - 0.5,
    s = (e - 0.88) / xs - 0.5,
    r = Lt(i),
    a = Lt(s),
    o = (a + (t ? cr : 0)) * vs + r,
    l = Ju,
    c = o + vs;
  return !l[o] || !l[o + 1] || !l[c] || !l[c + 1]
    ? l[Zy(n, e, t)] || 0
    : Ke(Ke(l[o], l[o + 1], i - r), Ke(l[c], l[c + 1], i - r), s - a);
}
var ls = te(0.55),
  kn = gi(771602),
  bo = 6200,
  Zs = Array.from({ length: bo }, () => ({
    x: 0,
    y: 0,
    z: 0,
    right: !1,
    age: 0,
    radius: 0,
    seed: 0,
    hold: 0,
    melts: 0,
    expires: 0,
    heat: 0,
    adhesion: 0,
    stress: 0,
    free: -1,
    vx: 0,
    vy: 0,
    vz: 0,
    water: 0,
    opacity: 0,
  })),
  Bn = 0,
  Za = 0,
  Bp = !1;
function Vp(n = !1) {
  if (Bn === bo || !Fl.length) return;
  let e = Zs[Bn++],
    t = Fl[Lt(kn() * Fl.length)],
    i = Lt(t / vs);
  (e.right = i >= cr),
    (e.z = ((t % vs) + 0.11 + 0.78 * kn()) * xs - 0.84),
    (e.y = ((i % cr) + 0.11 + 0.78 * kn()) * xs + 0.88),
    (e.x = Op(e.z, e.y, e.right));
  let s = 1 - Le(ic[t] / 17);
  e.seed = kn();
  let r = kn() ** 1.94;
  (e.radius = (0.00067 + 0.0015 * r + 0.00063 * r * r) * (0.97 + 0.31 * s)),
    (e.vx = e.vy = e.vz = e.stress = e.water = 0),
    (e.free = -1),
    (e.hold = (0.37 + 1.26 * kn() + 0.83 * r) * (1 + 0.65 * s)),
    (e.melts = e.hold + 1.14 + 1.31 * kn() + 0.94 * r),
    (e.expires = e.melts + 2.5 + 3.1 * kn()),
    (e.adhesion = kn() < 0.32 ? 0.065 + 0.34 * kn() : 0.49 + 2.62 * kn()),
    (e.adhesion *= 1 + 0.47 * s),
    (e.age = n ? kn() * e.hold * 1.17 : 0),
    (e.opacity = +n);
}
function Gp() {
  zp(), (Za = Bn = 0), (Bp = !0);
  let n = Ue(([0, 58, 151, 341, 596][an] * Ln.value) / 0.63);
  for (let e = 0; e < n; e++) Vp(!0);
  ls.value = Ln.value > 0.001 && an ? 0.74 : 0;
}
function Au(n) {
  let e = Zs[n];
  (Zs[n] = Zs[--Bn]), (Zs[Bn] = e);
}
function Jy(n) {
  Bp || Gp();
  let e = it === "drive",
    t = e ? v.u : 0,
    i = H(K(t) / 24),
    s = Ln.value,
    r = [0, 0.1, 0.245, 0.585, 1][an],
    a = (0.56 + 0.41 * r) * (1 - 0.185 * i) * H(s / 0.46) * H(an);
  if (((ls.value = xt(ls.value, a, n * (a > ls.value ? 0.16 : 0.26))), s < 0.001)) {
    (Bn = 0), (Za = 0), (ls.value = 0);
    return;
  }
  let o = e ? H(K(v.v) / 6) : 0,
    l = ((r * s) / 0.63) * (123 + 88 * i + 48 * o);
  for (Za += n * l; Za >= 1; ) Za--, Vp();
  let c = H(K(t) / 15, 0, 2.4),
    h = Le((K(t) - 1.35) / 5.1),
    u = e ? H(v.shake * 0.62 + K(v.ay) * 0.021) : 0,
    f = h * (0.22 + c * c * 0.96 + o * 0.17 + u),
    m = H(t / 22, -1.23, 1.36),
    g = 1 - Kt(-n * 11);
  for (let x = Bn - 1; x >= 0; x--) {
    let d = Zs[x];
    if (((d.age += n), d.age >= d.expires)) {
      Au(x);
      continue;
    }
    if (d.free >= 0) {
      (d.free += n),
        (d.vz = xt(d.vz, t, n * (2.5 + 3.8 * d.seed))),
        (d.vy = pe(-1.32, d.vy - 5.06 * n)),
        (d.y += d.vy * n),
        (d.z += n * d.vz),
        (d.x += d.vx * n),
        (d.opacity = (1 - Le((d.free - 0.038) / 0.225)) * (1 - d.water)),
        (d.free > 0.266 || d.y < 0.786 || d.z > 1.52 || d.z < -1.02) && Au(x);
      continue;
    }
    if (
      ((d.water = Le((d.age - d.hold) / (d.melts - d.hold))),
      (d.opacity = Le(d.age * 16) * (1 - Le((d.age - d.melts) / (d.expires - d.melts)))),
      h ? (d.stress += n * f * (0.51 + 0.65 * d.seed)) : (d.stress = 0),
      h > 0 && d.water < 0.62 && d.stress > d.adhesion)
    ) {
      (d.free = 0),
        (d.vx = (d.right ? 1 : -1) * (0.107 + 0.162 * d.seed + 0.085 * c)),
        (d.vz = t * (0.053 + 0.091 * d.seed)),
        (d.vy = -0.087 - 0.16 * d.seed + 0.115 * i);
      continue;
    }
    let p = h * Le((d.stress / d.adhesion - 0.64) * 2.78) * (1 - d.water),
      w = Le((d.water - 0.51) / 0.49),
      b = Le((d.radius * d.water - 0.00128) / 0.00116);
    if ((h || (d.vz = 0), p + w > 0.001)) {
      let S = (0.19 * p + 0.124 * w) * h * m * (0.36 + K(m));
      (d.vz = Ke(d.vz, S, g)),
        (d.vy = Ke(d.vy, -0.023 * p - b * (0.014 + 0.039 * d.seed), g)),
        (d.y += n * d.vy),
        (d.z += n * d.vz),
        (d.x = Op(d.z, d.y, d.right)),
        K(d.x) < 0.45 && Au(x);
    }
  }
}
var to,
  kl = new Float32Array(bo * 3),
  Ja = new Float32Array(bo * 4),
  zl = new Float32Array(bo * 3);
function $y() {
  let n = new li(2, 2),
    e = new bl();
  e.setIndex(n.index), e.setAttribute("position", n.attributes.position);
  for (let [i, s, r] of [
    ["site", kl, 3],
    ["cap", Ja, 4],
    ["motion", zl, 3],
  ])
    e.setAttribute(i, new Xr(s, r).setUsage(rs));
  let t = new It({
    uniforms: sc.uniforms,
    side: ln,
    transparent: !0,
    depthTest: !1,
    depthWrite: !1,
    forceSinglePass: !0,
    vertexShader: shader("glass/drops.vert.glsl"),
    fragmentShader: shader("glass/drops.frag.glsl"),
  });
  (to = Pn(e, t, cs)), (to.frustumCulled = !1), (to.renderOrder = 2);
}
function Ky() {
  to || $y();
  let n = to.geometry;
  for (let e = 0; e < Bn; e++) {
    let t = Zs[e],
      i = 3 * e,
      s = 4 * e;
    (kl[i] = t.x),
      (kl[i + 1] = t.y),
      (kl[i + 2] = t.z),
      (Ja[s] = t.radius),
      (Ja[s + 1] = t.opacity),
      (Ja[s + 2] = t.water),
      (Ja[s + 3] = t.seed),
      (zl[i] = t.vx),
      (zl[i + 1] = t.vy),
      (zl[i + 2] = t.vz);
  }
  n.instanceCount = Bn;
  for (let e of ["site", "cap", "motion"]) {
    let t = n.attributes[e];
    t.clearUpdateRanges(), Bn && t.addUpdateRange(0, Bn * t.itemSize), (t.needsUpdate = !0);
  }
}
