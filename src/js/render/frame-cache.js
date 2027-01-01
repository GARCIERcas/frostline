var Gt = { copy: null, ready: !1, active: !1, view: new Xe(), fingerprint: "", time: -1 };
function h_(n) {
  (Gt.copy = n(shader("post/copy-depth.glsl"), { frozenDepth: te(null) })),
    (Gt.copy.depthTest = !0),
    (Gt.copy.depthWrite = !0),
    (Gt.copy.depthFunc = La);
}
function u_() {
  for (let n of [us, js, Ni, ...$s]) n.layers.set(3);
  we.layers.enable(3);
}
function Xp() {
  return [
    it,
    ut,
    bt,
    Xt,
    ms,
    ki,
    On,
    lr,
    Bi,
    +Dn,
    Ue($.cabinLamp.value * 1024),
    v.reverse,
    v.ratio,
    dn,
    Ue($.braking.value * 256),
    Ue(v.steer * 1840),
    Ue($.phead.value * 1e4),
    Ue($.beamRoll.value * 1e4),
    Ue($.turn.value * 1e4),
    Ue($.storm.value * 24),
    Ue($.lightPower.value * 220),
    Ue(v.mileage * 0.01),
    Ue(v.ride * 5e3),
    Ue(v.pitch * 5e3),
    Ue(v.roll * 5e3),
    Ue(v.yaw * 5e3),
    Ue(v.x * 1e3),
    Ue(v.s * 1e3),
  ].join("|");
}
function d_() {
  let n = Xp(),
    e = Gt.view.elements,
    t = fo.elements,
    i = !Gt.ready || Gt.fingerprint !== n || yt || Gi;
  for (let o = 0; o < 16 && !i; o++) K(e[o] - t[o]) > 1e-6 && (i = !0);
  let s = we.layers.mask;
  i &&
    ((Gt.fingerprint = n),
    Gt.view.copy(fo),
    (Gt.time = dt),
    we.layers.set(0),
    Ne.setRenderTarget(ds),
    Ne.render(rn, we),
    (Gt.ready = !0));
  let r = Gt.copy;
  (r.uniforms.src.value = ds.texture),
    (r.uniforms.frozenDepth.value = ds.depthTexture),
    (rc.material = r),
    Ne.setRenderTarget(Ka),
    Ne.render(ac, vc);
  let a = Ne.autoClear;
  we.layers.set(3), (Ne.autoClear = !1), Ne.render(rn, we), (we.layers.mask = s), (Ne.autoClear = a);
}
