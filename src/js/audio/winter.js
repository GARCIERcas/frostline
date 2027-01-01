function Tb(n, e, t) {
  let i = n.sampleRate,
    s = gi(60993),
    r = (g, x, d) => {
      let p = n.createBuffer(2, Ue(i * g), i);
      for (let w = 0; w < 2; w++) {
        let b = p.getChannelData(w),
          S = Lt(g * x);
        for (let C = 0; C < S; C++) {
          let E = Lt((b.length - i * 0.063) * s()),
            A = d ? 168 + s() * 335 : 730 + 1230 * s(),
            P = (d ? 0.118 : 0.067) * (0.076 + 0.924 * s() ** 4),
            W = (d ? 95 : 255) * (1 + 0.94 * s()),
            y = Di((5.3 * i) / W),
            _ = 0,
            D = 0;
          for (let L = 0; L < y; L++) {
            let z = L / i,
              B = Kt(-W * z),
              U = B * (1 - Kt(-z * 5500));
            (_ += 0.31 * (s() * 2 - 1 - _)),
              (D += 0.094 * (_ - D)),
              (b[E + L] += P * U * (0.64 * (_ - D) * B + 0.47 * j(A * Wt * z) * B + 0.61 * D));
          }
        }
      }
      return p;
    },
    a = t(r(5.283, 124, !1), "lowpass", 4380, -0.8),
    o = t(r(3.724, 41, !0), "lowpass", 2070, -0.9),
    l = n.createBuffer(1, Bu.length, 24e3),
    c = l.getChannelData(0);
  for (let g = 0; g < c.length; g++) c[g] = Bu[g] / 32768;
  let h = n.createBuffer(1, Ue(i * Cn), i),
    u = h.getChannelData(0),
    f = 0,
    m = 0;
  for (let g = 0; g < u.length; g++) {
    let x = g / i,
      d = x / Cn,
      p = 0.5 - 0.5 * Ze(d * Wt),
      w = K(j(Wt * d));
    (f += 0.313 * (s() * 2 - 1 - f)), (m += (f - m) * 0.044);
    let b = 0.37 + 0.63 * w,
      S = 0.4 + 0.23 * j(p * 28.5) + 0.19 * j(p * 53) + 0.12 * Ze(p * 168.2),
      C = j(p * 411 + j(p * 166.4) * 0.626);
    u[g] = w * b * (0.75 * (f - m) + 0.72 * m + 0.153 * S * C) * (0.6 + 0.65 * S);
  }
  return { impact: a, wheel: o, blade: l, rubber: h };
}
function Ab() {
  if (!At) return;
  let { ctx: n, master: e, winter: t } = At,
    i = n.currentTime,
    s = H(In / 4700),
    r = n.createStereoPanner();
  r.pan.setValueAtTime(0.32, i),
    r.pan.linearRampToValueAtTime(-0.36, i + Cn * 0.5),
    r.pan.linearRampToValueAtTime(0.27, i + Cn),
    r.connect(e);
  let a = 2;
  function o(l, c, h, u) {
    let f = n.createBufferSource(),
      m = n.createGain();
    (f.buffer = l),
      (f.playbackRate.value = h),
      (m.gain.value = c),
      f.connect(m),
      m.connect(r),
      f.start(i, u),
      (f.onended = () => {
        f.disconnect(), m.disconnect(), --a === 0 && r.disconnect();
      });
  }
  o(t.blade, 0.152 + s * 0.036, 1.215 / Cn, 0.096),
    o(t.rubber, 0.099 + 0.083 * s, 1, 0),
    fs(0.094, 510, 139, 0.108, "lowpass", Cn * 0.492),
    fs(0.138, 339, 110, 0.127, "lowpass", Cn * 0.963);
}
function Eb(n, e, t, i, s) {
  let r = [0, 0.18, 0.37, 0.67, 1][an],
    a = H(i * 1.7),
    o = n.winter.impact;
  s(o.g, t ? r * (e ? 0.57 : 0.25) * (0.43 + 1.23 * a) : 0, 0.16),
    s(o.f, e ? 3640 : 2570, 0.12),
    s(o.src.playbackRate, 0.82 + 0.46 * a, 0.22);
  let l = n.winter.wheel,
    c = H(0.19 + 1.41 * v.deep + 0.37 * v.spin + 0.68 * v.slip);
  s(l.g, t ? c * (e ? 0.59 : 0.84) * H(i * 4) : 0, 0.061),
    s(l.f, e ? 1390 : 3680, 0.061),
    s(l.src.playbackRate, 0.58 + i * 1.31, 0.123);
}
function Rb() {
  let n = $.skyVolume?.value?.image?.data;
  if (!n) return 0.52;
  let e = H(Ue((v.s + 144) / 0.75), 0, 7423),
    t = e >= 3712 ? 1 : 0,
    i = ((e + 1 - t * 3712) * 576 + t * 288) * 4,
    s = H(Ue(v.x / 0.75) + 144, 12, 275);
  return H(1 - (n[i + 4 * (s - 11)] + n[i + 4 * (s + 11)]) / 456);
}
