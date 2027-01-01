var mc = class {
  constructor(e, t) {
    (this.rate = e),
      (this.rateInv = 1 / e),
      (this.fast = 1 - Math.exp(-45 / e)),
      (this.medium = 1 - Math.exp(-19 / e)),
      (this.slow = 1 - Math.exp(-6 / e)),
      (this.left = new Float32Array(4096)),
      (this.right = new Float32Array(4096)),
      (this.plenum = new Float32Array(4096)),
      (this.cursor = 0),
      (this.seed = 124910837),
      (this.stroke = 0),
      (this.next = 0),
      (this.cylinder = 0),
      (this.fire = 0),
      (this.bodyLo = 0),
      (this.chuff = 0),
      (this.hammer = 0),
      (this.order = [-1, 1, -1, 1, 1, -1, 1, -1]),
      (this.pressure = [0.98, 1.08, 0.94, 0.96, 1.05, 0.99, 1.07, 0.965]),
      (this.rpm = 798),
      (this.throttle = 0),
      (this.load = 0),
      (this.chamber = 0),
      (this.coast = 0),
      (this.manifold = 0),
      (this.rattle = 0),
      (this.charge = 0),
      (this.turboPhase = 0),
      (this.whistle = 0),
      (this.breath = 0),
      (this.cut = 0),
      (this.backfire = 0),
      (this.off = 0),
      (this.bark = 0),
      (this.boomL = 0),
      (this.boomR = 0),
      (this.texture = 0),
      (this.block = 0),
      (this.air = 0),
      (this.lastAir = 0),
      (this.pressureDrift = 0),
      (this.flame = 0),
      (this.plenumTone = 0),
      (this.damping = 0),
      (this.idle = t[0]),
      (this.hard = t[1]),
      (this.fuzz = t[2]),
      (this.init = !1),
      (this.state = {
        rpm: 798,
        load: 0,
        gas: 0,
        boost: 0,
        shift: 0,
        cut: 0,
        inside: 0,
        ahead: 0,
        brake: 0,
        v: 0,
      }),
      (this.cab = 0),
      (this.angle = 0),
      (this.tick = 0),
      (this.pulses = new Float32Array(4096)),
      (this.pulsesR = new Float32Array(4096)),
      (this.intake = new Float32Array(4096)),
      (this.speed = 0),
      (this.hotTime = 0),
      (this.liftRPM = 0),
      (this.thump = 0),
      (this.delay = 0),
      (this.rebound = 0),
      (this.decayIndex = -1),
      (this.crackGain = 0),
      (this.crackPan = 0),
      (this.hitType = 0),
      (this.shots = [this.tailpipe(0.951), this.tailpipe(1.047), this.tailpipe(1.12)]),
      (this.shot = this.shots[0]),
      (this.dcL = this.dcR = 0),
      (this.valve = 0),
      (this.lastPulse = -10),
      (this.impulses = []);
    for (let i = 0; i < 2; i++) {
      let s = Math.round(0.031 * e),
        r = new Float32Array(s),
        a = new Float32Array(s),
        o = new Float32Array(s);
      for (let l = 0; l < s; l++) {
        let c = l / e,
          h = c * (i ? 1.026 : 0.985),
          u = h * 6.2831853,
          f = (1 - Math.exp(-c * 13500)) * Math.exp(-h * 1920),
          m = Math.sin(102 * u + 0.41) * Math.exp(-h * 147),
          g = Math.sin(182 * u + 0.03) * Math.exp(-h * 231),
          x = Math.sin(415 * u + 0.77) * Math.exp(-h * 526),
          d = Math.sin(802 * u + 0.32) * Math.exp(-h * 812),
          p = Math.sin(1375 * u) * Math.exp(-h * 1300),
          w = Math.sin(2855 * u) * Math.exp(-h * 1854),
          b = Math.min(1, (s - l) / (e * 0.005));
        (r[l] = b * (0.72 * m + 0.53 * g + 0.39 * f - 0.162 * Math.exp(-h * 175) + 0.21 * x)),
          (a[l] = b * (0.22 * g + 0.38 * x + 0.242 * d + 0.126 * p + 0.018 * w + 0.3 * f)),
          (o[l] =
            b *
            (0.37 * Math.sin(245 * u) * Math.exp(-h * 183) +
              0.19 * Math.sin(558 * u) * Math.exp(-h * 314) +
              0.12 * d));
      }
      this.impulses.push([r, a, o]);
    }
  }
  random() {
    let e = this.seed;
    return (e ^= e << 13), (e ^= e >>> 17), (e ^= e << 5), (this.seed = e), e / 2147483648;
  }
  tailpipe(e) {
    let t = this.rate,
      i = Math.round(0.149 * t),
      s = new Float32Array(i),
      r = 0,
      a = 0,
      o = Math.round((0.0192 * t) / e),
      l = Math.round((0.0413 * t) / e);
    for (let c = 0; c < i; c++) {
      let h = (c * e) / t,
        u = 6.28318530718;
      (r += (this.random() - r) * (1 - Math.exp(-13800 / t))),
        (a += (r - a) * (1 - Math.exp(-2170 / t)));
      let f = Math.sin(u * (82 * h + 1.07 * (1 - Math.exp(-83 * h)))) * Math.exp(-36 * h),
        m = Math.sin(u * (194 * h + 0.61 * (1 - Math.exp(-171 * h)))) * Math.exp(-64 * h),
        g = Math.sin(u * (496 * h + 0.15 * (1 - Math.exp(-437 * h)))) * Math.exp(-183 * h),
        x = (r - a) * Math.exp(-106 * h),
        d = (0.63 * f + 0.39 * m + 0.285 * g + 1.47 * x) * (1 - Math.exp(-4550 * h));
      s[c] =
        (d + (c >= o ? 0.21 * s[c - o] : 0) + (c >= l ? 0.081 * s[c - l] : 0)) *
        Math.min(1, (i - c) / (0.035 * t));
    }
    return s;
  }
  set(e) {
    let t = this.state;
    this.init ||
      ((this.init = !0),
      (this.rpm = e.rpm),
      (this.charge = e.boost),
      (this.cab = e.inside),
      (this.angle = e.ahead));
    let i = e.running !== !1 && !e.reverse && e.v > 0.055 && e.rpm > 1880;
    if (
      (i
        ? e.gas > 0.68 &&
          e.load > 0.43 &&
          e.rpm > 2950 &&
          ((this.hotTime = 0.176),
          (this.liftRPM = e.rpm),
          this.hitType !== 2 && ((this.thump = 0), (this.rebound = 0)))
        : ((this.hotTime = 0),
          (this.thump = 0),
          (this.rebound = 0),
          e.running || ((this.off = 0), (this.decayIndex = -1))),
      e.shift > 0.015 &&
        t.shift <= 0.015 &&
        ((this.bark = e.up ? 0.57 : 0.27),
        (this.boomL += 0.21),
        (this.boomR += 0.2),
        (this.breath += e.up ? 0.135 : 0.061),
        i &&
          e.up &&
          this.off <= 0 &&
          e.gas > 0.59 &&
          this.hotTime > 0 &&
          this.liftRPM > 4e3 &&
          ((this.hitType = 2),
          (this.thump = 0.277 + 0.061 * this.charge),
          (this.delay = 0.033),
          (this.rebound = 0),
          (this.off = 0.37))),
      i && e.gas < 0.39 && t.gas >= 0.39)
    ) {
      if (
        ((this.breath = 0.27 + 0.286 * this.charge),
        this.hotTime > 0 && this.off <= 0 && e.shift <= 0.015)
      ) {
        let s = Math.min(1, (this.liftRPM - 2950) / 2550);
        (this.hitType = 0),
          (this.thump = (0.305 + 0.143 * s) * (0.94 + 0.132 * this.random())),
          (this.delay = 0.075 + 0.019 * this.random()),
          (this.off = 0.57),
          (this.rebound =
            this.liftRPM > 4620 && this.random() < 0.3 ? this.thump * (0.5 + 0.1 * this.random()) : 0);
      }
      this.hotTime = 0;
    }
    this.state = e;
  }
  sample(e, t) {
    let i = t * e[0];
    (i -= Math.floor(i)), (i *= e[1].length);
    let s = i | 0,
      r = s + 1 === e[1].length ? 0 : s + 1;
    return (e[1][s] + (e[1][r] - e[1][s]) * (i - s)) * 30517578125e-15;
  }
  ignite(e, t, i) {
    let s = this.cursor + Math.round(this.rate * 64e-6 * (1 + this.random())),
      r = i === 0 ? this.pulses : this.pulsesR,
      [a, o, l] = this.impulses[i],
      c = (0.48 + 0.38 * t) * e;
    this.fire = Math.min(1.7, this.fire * 0.37 + e);
    for (let h = 0; h < a.length; h++) {
      let u = (s + h) & 4095;
      (r[u] += e * (a[h] + t * o[h])), (this.intake[u] += c * l[h]);
    }
  }
  process(e, t) {
    let i = this.state,
      s = this.rate,
      r = this.rateInv,
      a = this.fast,
      o = this.slow,
      l = this.medium,
      c = this.cursor,
      h = e.length,
      u = this.left,
      f = this.right,
      m = this.plenum,
      g = Math.round(0.00584 * s),
      x = Math.round(0.00633 * s),
      d = Math.round(0.00177 * s),
      p = Math.round(0.00242 * s);
    for (let b = 0; b < h; b++) {
      (this.rpm += (i.rpm - this.rpm) * a),
        (this.throttle += (i.gas - this.throttle) * a),
        (this.load += (i.load - this.load) * l),
        (this.charge += (i.boost - this.charge) * (i.boost > this.charge ? o : l)),
        (this.cab += (i.inside - this.cab) * l),
        (this.angle += (i.ahead - this.angle) * l),
        (this.speed += (i.v - this.speed) * l);
      let S = this.rpm,
        C = this.throttle,
        E = this.load,
        A = Math.min(1, Math.max(0, (S - 900) / 5660)),
        P = 1 - Math.min(1, Math.max(0, (S - 834) / 585)),
        W = this.cab,
        y = this.angle,
        _ = (1 - C) * (1 - P),
        D = 0.66 * E + 0.34 * C,
        L = this.random(),
        z = this.random();
      if (
        ((this.stroke += (S * r) / 15),
        this.stroke >= 9856 && (this.stroke -= 9856),
        (this.next -= (S * r) / 15),
        this.next <= 0)
      ) {
        this.cursor = c;
        let ft = this.cylinder,
          N = (this.order[ft] + 1) >> 1;
        (this.cylinder = (ft + 1) & 7), (this.next += 1 + this.random() * (0.003 + 0.013 * P));
        let me = i.cut > 0.001 || (i.shift > 0.058 && i.up),
          Z =
            (0.58 + 0.51 * D + 0.077 * A - 0.23 * _ + 0.31 * P) *
            this.pressure[ft] *
            (1 + (0.081 + 0.065 * P) * this.random());
        this.ignite(Z * (me ? 0.24 : 1), 0.097 + 0.63 * E + 0.219 * A, N);
      }
      this.off > 0 && (this.off -= r),
        this.hotTime > 0 && (this.hotTime -= r),
        this.thump > 0 &&
          (this.delay -= r) <= 0 &&
          ((this.shot = this.shots[this.hitType]),
          (this.crackGain = this.thump),
          (this.crackPan = 0.157 * this.random()),
          (this.decayIndex = 0),
          (this.backfire = 0.41 * this.thump),
          (this.thump = this.rebound),
          (this.rebound = 0),
          (this.hitType = 1),
          (this.delay = 0.129 + 0.026 * this.random()));
      let B = 0;
      this.decayIndex >= 0 &&
        ((B = this.shot[this.decayIndex++] * this.crackGain * (1 - 0.46 * y) * (1 - 0.27 * W)),
        this.decayIndex >= this.shot.length && (this.decayIndex = -1));
      let U = i.cut > 0 || (i.shift > 0.06 && i.up) ? 0.23 : 1;
      (this.cut += (U - this.cut) * a),
        (this.bark -= this.bark * (24 * r)),
        (this.backfire -= this.backfire * (39 * r)),
        (this.fire -= this.fire * r * (223 + S * 0.047)),
        (this.breath -= this.breath * r * 6.67);
      let Y = this.stroke,
        O = this.sample(this.idle, Y),
        oe = this.sample(this.hard, Y),
        re = this.sample(this.fuzz, Y * 0.5),
        ce = this.pulses[c],
        ze = this.pulsesR[c],
        je = this.intake[c];
      (this.pulses[c] = 0), (this.pulsesR[c] = 0), (this.intake[c] = 0);
      let J = u[(c - g) & 4095],
        ie = f[(c - x) & 4095],
        xe = m[(c - p) & 4095],
        ue = (0.012 + 0.114 * E + 0.025 * A + 0.064 * P) * this.fire,
        Pe = this.bark * 0.23 + this.backfire * 0.35,
        Ee = ce + J * 0.29 - ie * 0.094 - 0.183 * u[(c - d) & 4095] + L * (ue + Pe),
        Ye = ze + ie * 0.308 - J * 0.109 - 0.175 * f[(c - d - 5) & 4095] + z * (ue + Pe),
        Qe = Math.min(0.91, (3920 + w(A, E)) * r);
      (this.boomL += Qe * (Ee - this.boomL)),
        (this.boomR += Qe * (Ye - this.boomR)),
        (u[c] = this.boomL),
        (f[c] = this.boomR),
        (this.block += (je - 0.273 * xe - this.block) * 0.38),
        (m[c] = this.block);
      let Je = (0.96 - 0.28 * A) * (1.08 - 0.32 * _),
        I = 1.16 + 1.35 * D + 0.39 * A,
        Mt = (this.boomL * 0.76 + this.boomR * 0.24 + J * 0.164) * I,
        Ge = (this.boomR * 0.76 + this.boomL * 0.24 + ie * 0.164) * I,
        $e = Mt / (1 + 0.93 * Math.abs(Mt)),
        De = Ge / (1 + 0.93 * Math.abs(Ge)),
        at = E * (0.298 + 0.422 * A) + 0.042 * _,
        R =
          (0.327 + 0.141 * P + 0.018 * E + 0.052 * _) * (1 - 0.68 * A) * O +
          (0.167 + 0.211 * P + 0.114 * E + 0.071 * _) * re +
          (0.074 + 0.81 * at + 0.048 * _) * oe,
        M = Math.min(0.95, (3970 + 12500 * E + 5160 * A) * r);
      (this.texture += M * (R - this.texture)),
        (this.air += (L - this.air) * 0.252),
        (this.lastAir += (this.air - this.lastAir) * 0.061),
        (this.turboPhase += r * (320 + this.charge * (702 + 671 * A))),
        this.turboPhase > 1 && this.turboPhase--;
      let V = this.turboPhase * 6.2831853,
        Q = Math.sin(V + this.air * 0.53) * this.charge * (0.0028 + 0.0047 * A),
        se =
          (this.air - this.lastAir) *
          (0.084 * this.charge * A + this.breath * (0.286 + 0.09 * Math.sin(this.tick * 78))),
        ee = this.bark * (0.164 * xe + 0.086 * re) + this.backfire * (0.42 * re + 0.49 * O),
        Ae = (0.094 + 0.218 * E + 0.153 * A) * (0.26 + 0.84 * y + 0.77 * W);
      (this.bodyLo += (re - this.bodyLo) * r * 638),
        (this.chuff += (L - this.chuff) * r * 6170),
        (this.hammer += (this.chuff - this.hammer) * r * 1013);
      let fe = (this.chuff - this.hammer) * this.fire * (0.093 * P + 0.121 * E + 0.089 * _);
      (this.pressureDrift += (this.fire - this.pressureDrift) * r * 84),
        (this.flame += (this.pressureDrift - this.flame) * r * 32);
      let ye = Y * 0.7853981634,
        rt = (0.042 + 0.088 * A + 0.032 * this.charge) * (0.12 + 0.88 * D + 0.34 * _) * this.cut,
        ae = 0.82 + 0.73 * (this.pressureDrift - this.flame) + 0.134 * re,
        Me =
          rt *
          ae *
          (Math.sin(2 * ye - 0.77 + 0.16 * this.charge) * (0.89 + 0.41 * A) +
            Math.sin(3 * ye + 0.31 + 0.57 * A) * 0.737 +
            Math.sin(5 * ye + 0.29 - 0.72 * A) * 0.453),
        Fe =
          (this.texture * (0.505 + 0.087 * A) * this.cut + this.block * Ae) *
            (0.71 + 0.181 * E + 0.113 * A) +
          ee +
          fe +
          this.bodyLo * (0.171 + 0.13 * E) +
          Me,
        ke = (0.149 + 0.108 * E + 0.063 * A + 0.113 * P) * Je * (1 - 0.38 * y) * (1 - 0.24 * W),
        be = 1 + 0.205 * A + 0.018 * E + 0.236 * _ + 0.038 * P,
        st = be * (Fe + $e * ke) + Q * 0.81 + se * 0.8 + B * (1 - this.crackPan),
        He = be * (Fe + De * ke) + Q + se + B * (1 + this.crackPan);
      (this.dcL += (st - this.dcL) * r * 173),
        (this.dcR += (He - this.dcR) * r * 173),
        (e[b] = (st - this.dcL) * 1.12),
        (t[b] = (He - this.dcR) * 1.12),
        (c = (c + 1) & 4095),
        (this.tick += r);
    }
    this.cursor = c;
    function w(b, S) {
      return 6340 * b + 8370 * S;
    }
  }
};
