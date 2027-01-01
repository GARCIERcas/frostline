function Cp(n, e) {
  let t = (p, w) => Math.exp(-0.69314718 * (p * p + w * w)),
    i = 0.0175 * Le((n + 0.056) / 0.156),
    s = 1 - Le((e + 0.033 - i) / 0.025),
    r = t((n - 0.009) / 0.59, (e + 0.101) / 0.113),
    a = t((n - 0.027) / 0.331, (e + 0.055) / 0.039),
    o = t((n - 0.013) / 0.185, (e + 0.029) / 0.024),
    l = t(n / 1.03, (e + 0.134) / 0.153),
    c = t((n - 0.015) / 0.706, (e + 0.205) / 0.15),
    h = t((n - 0.295) / 0.353, (e + 0.034) / 0.052),
    u = t((n + 0.08) / 0.458, (e + 0.011) / 0.082),
    f = t(n / 0.446, (e + 0.365) / 0.186),
    m = t(n / 0.226, (e + 0.121) / 0.058),
    g =
      s * (10.6 * r + 18.74 * a + 40.5 * o + 0.82 * c + 5.82 * h + 5.45 * m + 0.98 * f) +
      2.69 * l +
      1.32 * u,
    x =
      108 * t((n + 0.006) / 0.129, (e + 0.002) / 0.036) +
      16 * t(n / 0.346, (e + 0.008) / 0.072) +
      9.22 * t(n / 0.63, (e + 0.032) / 0.139),
    d = 1 / (1 + Math.pow(Math.max(0, e - 0.018) / 0.181, 4));
  return [g * d, x * d];
}
function wy() {
  let t = new Uint8Array(393216);
  for (let s = 0; s < 384; s++)
    for (let r = 0; r < 512; r++) {
      let a = 2 * (s * 512 + r),
        [o, l] = Cp(((r + 0.5) / 512 - 0.5) * 3.76, ((s + 0.5) / 384 - 0.5) * 1.84);
      (t[a] = Ue(255 * $t(o / 192))), (t[a + 1] = Ue(255 * $t(l / 192)));
    }
  let i = new is(t, 512, 384, Sl);
  (i.magFilter = i.minFilter = Zt), (i.needsUpdate = !0), ($.projectors.value = i);
}
var Sy = shader("lighting/headlights.glsl"),
  Ba = [0, 0.075, 0.165, 0.29, 0.492, 0.782, 1.22],
  El = [1.43, 2.05, 2.94, 3.98, 5.27, 6.65, 8.52, 10.8, 13.4, 16.9, 21.5, 27.8, 35],
  Ty = { x: 1e6, z: 0, pitch: 0, yaw: 0, turn: 0, level: -1 };
function Ay() {
  let n = $.pos.value,
    e = $.dir.value,
    t = Bi ? ($.beam.value + 1) * $.lightPower.value : 0,
    i = Ty,
    s = $.snowSources.value;
  if (
    K(n.x - i.x) + K(n.z - i.z) < 0.059 &&
    K(v.yaw - i.yaw) < 0.0025 &&
    K($.phead.value - i.pitch) < 8e-4 &&
    K($.turn.value - i.turn) < 0.0016 &&
    i.level === t
  )
    return;
  Object.assign(i, { x: n.x, z: n.z, pitch: $.phead.value, yaw: v.yaw, turn: $.turn.value, level: t });
  for (let u = 0; u < 8; u++) s[u].set(0, 0, 0, 0);
  let r = $.returnLight.value;
  if ((r.set(0, 0, 0), t <= 0)) return;
  let a = n.x + e.x * 2.215,
    o = n.z + e.y * 2.215,
    l = n.y + 0.646 + 2.215 * $.phead.value,
    c = $.beam.value,
    h = $.turn.value;
  for (let u = 0; u < 2; u++) {
    let f = u ? 1 : -1;
    for (let m = 1; m < Ba.length; m++) {
      let g = Ba[m] - Ba[m - 1],
        x = (Ba[m] + Ba[m - 1]) * 0.5 * f + h,
        d = -5,
        p = l;
      for (let w = 0; w < El.length - 1; w++) {
        let b = El[w],
          S = El[w + 1],
          C = (b + S) * 0.5,
          E = C * x,
          A = a + e.x * C - e.y * E,
          P = o + e.y * C + e.x * E,
          W = mo(A, -P),
          y = W - l,
          _ = y / C,
          D = w > 0 ? (W - p) / (C - (El[w - 1] + b) * 0.5) : 0,
          L = Le((_ - d + 0.009) / 0.012);
        if (((p = W), (d = pe(d, _)), L < 0.001 || _ > 0.44)) continue;
        let z = (y - $.phead.value * C - E * $.beamRoll.value) / (C + 0.19),
          B = 0;
        for (let re = -1; re <= 1; re += 2) {
          let ce = E - re * 0.622,
            [ze, je] = Cp(ce / (C + 0.19) - h * (1 + 0.165 * re * H(h * 9, -1, 1)) - 0.018 * re, z);
          B += (ze + c * je) / (ce * ce + C * C + y * y + 26);
        }
        let U = Le((K(E) - 2.9) / 2.3),
          Y = H(0.17 + 1.08 * (D - _), 0.035, 0.74),
          O = B * Y * L * $.lightPower.value * (S - b) * g * C,
          oe = C < 6.65 ? u : C < 13.4 ? u + 2 : u + 4;
        for (let re = 0; re < 2; re++) {
          let ce = O * (re ? U : 1 - U),
            ze = s[re ? 6 + u : oe];
          (ze.x += A * ce), (ze.y += W * ce), (ze.z += P * ce), (ze.w += ce);
        }
      }
    }
  }
  for (let u = 0; u < 8; u++) {
    let f = s[u];
    if (f.w > 1e-5) {
      let m = 1 / f.w;
      (f.x *= m), (f.y = f.y * m + 0.05), (f.z *= m), (f.w = We(1.4, f.w * 0.075));
    } else f.set(n.x, n.y, n.z, 0);
  }
  r.set(
    s[0].w + 0.57 * s[2].w + 0.84 * s[6].w,
    s[0].w + s[1].w + 0.27 * (s[2].w + s[3].w),
    s[1].w + 0.57 * s[3].w + 0.84 * s[7].w
  );
}
