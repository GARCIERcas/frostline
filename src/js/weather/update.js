var db = vt(),
  Hs = 0,
  Ws = 0;
function fb(n) {
  let e = it === "drive",
    t = e && ut === 4 && !Dn;
  e ? ((Hs += n), (t || zn.value >= 0 || Hs >= 0.064 || yt) && (Hy(Hs), (Hs = 0))) : (Hs = 0),
    (Ws += n),
    (t || !e || bs() || (Ws >= 0.063 && (Hs > 0.001 || Ws >= 0.104)) || yt) &&
      (jy(Ws), Jy(Ws), (Ws = 0));
}
function lm(n) {
  hb(n), fb(n);
  let e = db
    .copy(we.position)
    .sub(Ep)
    .multiplyScalar(1 / pe(0.005, n));
  (yt || e.length() > 120) && e.set(0, 0, 0),
    cd.lerp(e, H(n * 18)),
    Ep.copy(we.position),
    us.material.uniforms.velocity.value.copy(cd),
    om(n),
    cb(n);
}
