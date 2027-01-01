var At;
var fr = 0.34,
  Cb = gi(177401);
function Md() {
  if (At) {
    At.ctx.resume().catch(() => {});
    return;
  }
  try {
    let b = function (_, D, L, z, B = !1, U = 0, Y = B ? s : u) {
        let O = n.createBufferSource(),
          oe = n.createBiquadFilter(),
          re = n.createGain();
        if (
          ((oe.type = D),
          (oe.frequency.value = L),
          (oe.Q.value = z),
          (re.gain.value = 0),
          (O.buffer = _),
          (O.loop = !0),
          O.connect(oe),
          oe.connect(re),
          U && n.createStereoPanner)
        ) {
          let ce = n.createStereoPanner();
          (ce.pan.value = U), re.connect(ce), ce.connect(Y);
        } else re.connect(Y);
        return O.start(), { src: O, f: oe.frequency, g: re.gain };
      },
      n = new AudioContext({ latencyHint: "interactive" }),
      e = n.createGain(),
      t = n.createDynamicsCompressor();
    (t.threshold.value = -9),
      (t.knee.value = 8),
      (t.ratio.value = 5),
      (t.attack.value = 0.003),
      (t.release.value = 0.119);
    let i = n.createBiquadFilter();
    (i.type = "lowpass"),
      (i.frequency.value = 18e3),
      (i.Q.value = -0.9),
      (e.gain.value = 0),
      e.connect(i),
      i.connect(t),
      t.connect(n.destination);
    let s = n.createGain(),
      r = n.createBiquadFilter(),
      a = n.createBiquadFilter();
    (r.type = "peaking"),
      (r.frequency.value = 127),
      (r.Q.value = 0.87),
      (r.gain.value = 1.5),
      (a.type = "highshelf"),
      (a.frequency.value = 1040);
    let o = n.createBiquadFilter(),
      l = n.createBiquadFilter();
    (o.type = "peaking"),
      (o.frequency.value = 575),
      (o.Q.value = 0.7),
      (o.gain.value = -2.3),
      (l.type = "lowshelf"),
      (l.frequency.value = 126),
      (l.gain.value = 1.42);
    let c = n.createGain(),
      h = n.createStereoPanner(),
      u = n.createGain(),
      f = n.createBiquadFilter();
    (f.type = "lowpass"),
      (f.frequency.value = 14500),
      (f.Q.value = -0.8),
      u.connect(f),
      f.connect(e),
      s.connect(r),
      r.connect(l),
      l.connect(o),
      o.connect(a),
      a.connect(h),
      h.connect(c),
      c.connect(e);
    let m = wb(n, s, Pp),
      g = n.createConvolver(),
      x = n.createGain();
    x.gain.value = 0.126;
    let d = n.createBuffer(2, Ue(n.sampleRate * 0.337), n.sampleRate),
      p = gi(525440);
    for (let _ = 0; _ < 2; _++) {
      let D = d.getChannelData(_);
      for (let L = 0; L < D.length; L++) {
        let z = L / n.sampleRate;
        D[L] = z > 0.025 ? (p() - 0.5) * Kt(-z * 19.86) * 0.19 : 0;
      }
      for (let L of [0.021, 0.039, 0.061, 0.083, 0.127])
        D[Ue(n.sampleRate * (L + p() * 0.007))] = (0.45 + p() * 0.59) * Kt(-L * 10.4);
    }
    (g.buffer = d), s.connect(g), g.connect(x), x.connect(e);
    let w = n.createBuffer(2, n.sampleRate * 3, n.sampleRate);
    for (let _ = 0; _ < 2; _++) {
      let D = w.getChannelData(_);
      for (let L = 0; L < D.length; L++) D[L] = p() * 2 - 1;
    }
    let S = b(w, "bandpass", 980, 1.28),
      C = b(w, "lowpass", 433, 0.46),
      E = b(w, "bandpass", 1380, 2.7),
      A = b(w, "lowpass", 340, 0.75, !1, 0, e),
      P = b(w, "bandpass", 4200, 6, !0),
      W = n.createBuffer(2, n.sampleRate * 2, n.sampleRate);
    for (let _ = 0; _ < 2; _++) {
      let D = W.getChannelData(_);
      for (let L = 0; L < 2350; L++) {
        let z = Lt(p() * D.length),
          B = 540 + 3500 * p(),
          U = 0.055 + p() ** 5 * 0.33;
        for (let Y = 0; Y < 360; Y++) {
          let O = Y / n.sampleRate;
          D[(z + Y) % D.length] += U * Kt(-O * 506) * (j(B * Wt * O) + p() - 0.5);
        }
      }
    }
    let y = Ip.map((_, D) => {
      let L = n.createBuffer(1, _.length, 24e3),
        z = L.getChannelData(0);
      for (let B = 0; B < z.length; B++) z[B] = _[B] / 32768;
      return b(L, "lowpass", 4600, -0.8, !1, [0, -0.62, 0.62][D]);
    });
    (At = {
      winter: Tb(n, e, b),
      ctx: n,
      noise: w,
      master: e,
      bus: s,
      cabinFilter: i,
      contact: y,
      motor: m,
      bodyTone: r,
      silencer: a,
      engineGain: c,
      panEngine: h,
      roadGain: u,
      tyreLP: f,
      wind: A,
      snow: S,
      soft: C,
      skid: E,
      air: P,
      echo: x,
      crunch: b(W, "lowpass", 2300, 0.7),
      lastThrottle: 0,
      lastShift: 0,
      lastDip: 0,
    }),
      n.resume().catch(() => {});
  } catch (n) {
    console.warn("Web Audio", n);
  }
}
function fs(n, e, t, i, s = "lowpass", r = 0) {
  if (!At) return;
  let { ctx: a, noise: o, master: l } = At,
    c = a.currentTime + r,
    h = a.createBufferSource(),
    u = a.createBiquadFilter(),
    f = a.createGain();
  (h.buffer = o),
    h.connect(u),
    u.connect(f),
    f.connect(l),
    (u.type = s),
    u.frequency.setValueAtTime(e, c),
    u.frequency.exponentialRampToValueAtTime(t, c + i),
    f.gain.setValueAtTime(1e-4, c),
    f.gain.linearRampToValueAtTime(n, c + 0.007),
    f.gain.exponentialRampToValueAtTime(1e-4, c + i),
    h.start(c, Cb()),
    h.stop(c + i + 0.01);
}
function Pb(n) {
  if (!At) return;
  let e = H(n * 0.09);
  fs(3.2 * e, 1820, 83, 0.51),
    fs(1.2 * e, 176, 48, 0.48, "bandpass"),
    fs(0.52 * e, 3700, 320, 0.31, "bandpass", 0.033);
}
function ya() {
  if (!At) return;
  let { ctx: n, master: e, snow: t, soft: i, skid: s, wind: r, air: a, crunch: o, echo: l } = At,
    c = (B, U, Y = 0.045) => B.setTargetAtTime(U, n.currentTime, Y),
    h = it === "drive",
    u = h ? H(Gn(v.u, v.v) / 40) : 0,
    f = h ? v.load : 0,
    m = h ? v.rev : 810,
    g = h && _n.visible,
    x = bs(),
    p = (1 - (x ? Ze(Ie.yawNow) : Dn || ut === 2 || ut === 3 ? -1 : 1)) * 0.5,
    w = x ? j(Ie.yawNow) : g ? j(qe.yawNow) : 0,
    b = x ? H((6.3 - Ie.radius) * 0.158, -0.23, 0.38) : ut === 1 ? 0.125 : 0;
  Sb({
    running: h,
    reverse: v.reverse,
    rpm: m,
    load: f,
    gas: h ? v.gas : 0,
    boost: h ? v.boost : 0,
    shift: h ? v.shift : 0,
    up: v.shiftSide > 0,
    cut: h ? v.cut : 0,
    inside: +g,
    ahead: p,
    brake: v.brake,
    v: u,
  }),
    c(At.panEngine.pan, g ? -0.153 * w : 0.39 * w, 0.056),
    c(At.engineGain.gain, g ? 0.695 : 1.04 - 0.147 * p + b, 0.051),
    c(At.bodyTone.frequency, g ? 118 : 118 + f * 36, 0.11),
    c(At.bodyTone.gain, g ? 2.21 : 1.58, 0.08),
    c(At.silencer.gain, g ? -8.56 : -2.3 - 2.7 * p - 0.86 * f, 0.05),
    c(At.tyreLP.frequency, g ? 1220 : 4870, 0.046),
    c(At.roadGain.gain, fr * (g ? 0.49 : 1 - 0.23 * p), 0.061),
    c(At.cabinFilter.frequency, g ? 3430 : 17700, g ? 0.028 : 0.051),
    c(e.gain, Fi || document.hidden ? 0 : di * (h ? 0.97 : it === "menu" ? 0.39 : 0.12), 0.053);
  let S = Rb();
  c(l.gain, (g ? 0.041 : 0.083 + 0.061 * u) * (0.64 + 0.81 * S), 0.267), Eb(At, g, h, u, c);
  let [C, E, A] = At.contact,
    P = 0,
    W = 0,
    y = 0,
    _ = 0,
    D = 0;
  for (let B of v.wheels) {
    let U = H(B.normal / 4760, 0, 1.3) * H((K(B.omega) * dr + K(v.v) * 0.7) * 0.29) * (1 - 0.84 * B.ice),
      Y = H(0.65 * (1 - B.mark) + B.fluff * 0.91 + B.spin * 0.47 + B.skid * 0.65),
      O = U * Y;
    B.side < 0 ? ((P += O), (_ += K(B.omega))) : ((W += O), (D += K(B.omega))),
      (y += U * (0.76 + 0.35 * Y) * 0.25);
  }
  let L = h ? (0.052 + 0.119 * $t(u)) * y : 0;
  c(C.g, L, 0.078),
    c(C.f, 1380 + u * 3430),
    c(C.src.playbackRate, 0.66 + u * 0.85 + 0.026 * j(dt * 2.35));
  for (let B = 0; B < 2; B++) {
    let U = B ? A : E,
      Y = B ? W : P;
    c(U.g, h ? (g ? 0.061 : 0.058) * Y : 0, 0.055),
      c(U.f, 1690 + u * 2180 + 1320 * v.slip),
      c(
        U.src.playbackRate,
        0.58 + 0.077 * B + We(1.13, 0.0047 * (B ? D : _)) + 0.064 * j(dt * 2.81 + 4 * B)
      );
  }
  let z = (0.049 + 0.116 * v.deep) * $t(u);
  c(t.g, z * (0.91 + 0.074 * j(dt * 23))),
    c(t.f, 610 + u * 670),
    c(i.g, 0.131 * $t(u) + v.deep * 0.19 * H(u * 6)),
    c(o.src.playbackRate, 0.543 + u * 0.93),
    c(o.g, (0.113 + 0.143 * v.deep) * H(u * 7)),
    c(r.g, u * u * (g ? 0.082 : 0.25) + $.storm.value * fr * (g ? 0.004 : 0.012), 0.181),
    c(r.f, 184 + u * 625, 0.155),
    c(s.g, h ? (v.slip * 0.28 + v.deep * 0.146 + v.spin * 0.18) * H(u * 5 + 0.32 * v.spin) : 0),
    c(s.f, 688 + $t(u) * 677 + j(dt * 17) * 57),
    c(a.g, 0.016 * f * H(m / 4900)),
    c(a.f, 2300 + 0.51 * m),
    h &&
      v.shift > 0 &&
      At.lastShift <= 0 &&
      (fs(0.215, 222, 72, 0.136),
      v.shiftSide > 0
        ? fs(0.071, 1280, 260, 0.126, "lowpass", 0.062)
        : fs(0.125, 216, 129, 0.172, "bandpass", 0.025)),
    (At.lastShift = v.shift),
    (At.lastThrottle = v.gas);
}
