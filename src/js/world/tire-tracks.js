var ni = 512,
  Vn = 3072,
  lc = 24,
  Oi = new Uint8Array(ni * Vn),
  no = new Int32Array(Vn).fill(-999999),
  cc = !1,
  hc = [null, null, null, null],
  Pi = 99999,
  Js = -99999,
  io = [],
  cp = -300,
  $p = (n) => ((n % Vn) + Vn) % Vn,
  so = new Map(),
  Ii = new Uint16Array(Vn).fill(512),
  Li = new Int16Array(Vn).fill(-1),
  Gs = -999999,
  ju = !1,
  go = ni,
  vo = -1;
function Qu(n, e, t) {
  (cc = !0), (go = We(go, e)), (vo = pe(vo, t)), (Pi = We(Pi, n)), (Js = pe(Js, n));
}
function Bl(n) {
  let e = $p(n);
  if (no[e] === n) return e;
  let t = e * ni;
  if (Li[e] >= 0) {
    let s = t + Ii[e],
      r = t + Li[e] + 1;
    so.set(no[e], { x: Ii[e], p: Oi.slice(s, r) }), Qu(e, Ii[e], Li[e]), Oi.fill(0, s, r);
  }
  (Ii[e] = 512), (Li[e] = -1);
  let i = so.get(n);
  return (
    i &&
      (Oi.set(i.p, t + i.x),
      (Ii[e] = i.x),
      (Li[e] = i.x + i.p.length - 1),
      Qu(e, Ii[e], Li[e]),
      so.delete(n)),
    (no[e] = n),
    e
  );
}
function g_(n) {
  let e = Ue(n * lc);
  if (K(e - Gs) < lc * 1.6) return;
  let t = Vn / 2;
  if (K(Gs - e) >= Vn) for (let i = e - t; i < e + t; i++) Bl(i);
  else if (e > Gs) for (let i = Gs + t; i < e + t; i++) Bl(i);
  else for (let i = e - t; i < Gs - t; i++) Bl(i);
  Gs = e;
}
function v_(n, e) {
  let t = Ue(e * lc),
    i = $p(t),
    s = Ue(n * 32 + 256);
  if (s < 0 || s >= ni) return 0;
  if (no[i] !== t) {
    let r = so.get(t);
    return r ? (r.p[s - r.x] || 0) / 255 : 0;
  }
  return Oi[i * ni + s] / 255;
}
function x_(n, e, t, i, s) {
  let r = hc[n],
    a = r ? Gn(e - r.u, t - r.s) : 0;
  if (a < 0.028 && r && s < 0.25) return;
  let o = r && a < 4 ? pe(1, Di(a * 34)) : 1,
    l = r ? e - r.u : 0,
    c = r ? t - r.s : 0,
    h = i + s * 0.46,
    u = H(0.718 + 0.137 * i + 0.099 * s + (n >= 2 ? 0.067 : 0));
  for (let f = 1; f <= o; f++) {
    let m = (e - l * (1 - f / o)) * 32 + 256,
      g = (t - c * (1 - f / o)) * lc,
      x = Ue(m),
      d = Ue(g);
    if (!(x < 9 || x >= ni - 9))
      for (let p = d - 3; p <= d + 3; p++) {
        let w = Bl(p),
          b = w * ni;
        Qu(w, x - 8, x + 8), (Ii[w] = We(Ii[w], x - 8)), (Li[w] = pe(Li[w], x + 8));
        let S = (p - g) * 1.42;
        for (let C = x - 7; C <= x + 7; C++) {
          let E = C - m,
            A = E * E + S * S * 1.75,
            P = b + C;
          if (A > 47) continue;
          let W = 4.62 + 0.51 * i + 0.56 * s,
            y = Le((W + 0.8 - $t(A)) / 2.1),
            D = ((((p + Ue(K(E) * 0.69)) % 3) + 3) % 3 === 0 ? 0.19 : 0) + (K(E) < 0.57 ? 0.13 : 0),
            L = Oi[P],
            z = y * (u - D * (1 - H(h))) * 255,
            B = H((47 - A) / 13) * H((A - 21) / 8) * (0.65 + 0.29 * j(28 * C + p * 18.48)) * 52;
          Oi[P] = We(255, pe(z, B, L + y * (L > 129 ? 1.8 : 1.04)));
        }
      }
  }
  hc[n] = { s: t, u: e };
}
function y_() {
  hc.fill(null),
    no.fill(-999999),
    Oi.fill(0),
    Ii.fill(512),
    Li.fill(-1),
    so.clear(),
    (Gs = -999999),
    (ju = !1),
    (cc = !0),
    (go = 0),
    (vo = ni - 1),
    (Pi = 0),
    (Js = Vn - 1);
}
function __() {
  if ((g_(v.s), !cc)) return;
  let n = $.snowMap.value;
  if (!ju || Js - Pi > Vn * 0.86) (n.needsUpdate = !0), (ju = !0);
  else if (vo >= go && Js >= Pi) {
    let e = Ne.getContext(),
      t = Ne.properties.get(n).__webglTexture;
    t
      ? (Ne.state.activeTexture(e.TEXTURE0),
        Ne.state.bindTexture(e.TEXTURE_2D, t),
        e.pixelStorei(e.UNPACK_ALIGNMENT, 1),
        e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL, !1),
        e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1),
        e.texSubImage2D(e.TEXTURE_2D, 0, 0, Pi, ni, Js - Pi + 1, e.RED, e.UNSIGNED_BYTE, Oi, Pi * ni),
        Ne.state.unbindTexture())
      : (n.needsUpdate = !0);
  }
  (Js = -99999), (Pi = 99999), (go = 512), (vo = -1), (cc = !1);
}
