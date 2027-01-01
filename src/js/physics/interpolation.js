var cm = [
    "x",
    "s",
    "yaw",
    "ride",
    "pitch",
    "roll",
    "u",
    "v",
    "w",
    "steer",
    "ax",
    "ay",
    "hand",
    "brake",
    "gas",
    "rev",
    "springKick",
    "deep",
    "shake",
  ],
  hm = ["h", "rx", "rs", "turn", "omega", "compression"],
  Qs = null,
  dd = null,
  um = null;
function _b() {
  dd !== v &&
    ((dd = v),
    (Qs = { wheels: v.wheels.map((n) => ({ ...n })) }),
    (um = { wheels: v.wheels.map((n) => ({ ...n })) }));
  for (let n of cm) Qs[n] = v[n];
  for (let n = 0; n < 4; n++) {
    let e = v.wheels[n];
    for (let t of hm) Qs.wheels[n][t] = e[t];
    Qs.wheels[n].angle = e.angle;
  }
}
function bb() {
  if (!Qs || v !== dd || yt || er >= hs) return v;
  let n = um,
    e = n.wheels;
  Object.assign(n, v), (n.wheels = e);
  let t = H(er / hs);
  for (let i of cm) n[i] = Ke(Qs[i], v[i], t);
  for (let i = 0; i < 4; i++) {
    let s = v.wheels[i],
      r = n.wheels[i],
      a = Qs.wheels[i];
    Object.assign(r, s);
    for (let o of hm) r[o] = Ke(a[o], s[o], t);
    {
      let o = s.angle - a.angle;
      r.angle = a.angle + t * (o > bn ? o - Wt : o < -bn ? o + Wt : o);
    }
  }
  return n;
}
