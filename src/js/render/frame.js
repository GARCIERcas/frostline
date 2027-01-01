var edgeSoftness = 0.55,
  focusMotion = 0,
  roadFocus = 1,
  eyeImage,
  eyePass;
// Blur the completed view (including the water and snow) before drawing the
// interface. The full-resolution centre is sampled once, with no resampling
// of the road or the point the driver has turned towards.
function prepareEyeView() {
  if (!_n.visible || edgeSoftness < 0.001) return null;
  if (!eyeImage) {
    eyeImage = new zt(1, 1, { depthBuffer: false, stencilBuffer: false });
    eyePass = new It({
      uniforms: {
        src: te(eyeImage.texture),
        delta: te(new lt()),
        motion: te(0),
        radius: te(0),
        gaze: te(0),
      },
      depthTest: false,
      depthWrite: false,
      vertexShader: s_,
      fragmentShader: shader("post/eye.glsl"),
    });
  }
  eyeImage.setSize(hi, Ri);
  let u = eyePass.uniforms;
  u.motion.value = focusMotion;
  u.gaze.value = roadFocus;
  u.radius.value = edgeSoftness * (3.52 + 3.89 * focusMotion) * H(We(hi, Ri) / 915, 0.77, 1.98);
  return eyeImage;
}
function Wp(n) {
  Ne.info.reset();
  updateCabinLamp(n);
  updateVehicleLight();
  F_(v.s), Fy(), $.eyePos.value.copy(we.position);
  let e = it === "menu" || Dn || bs() || ut < 2;
  for (let r of pd) r.w.visible = e;
  (hn.visible = e || ut !== 3),
    Ay(),
    updateCanopy(),
    l_(),
    updateBounce(),
    c_(),
    updateWindowProbe(),
    updateCabinGI(),
    $_(),
    (uo.uniforms.slushMap.value = qy()),
    Uy(),
    Gt.active ? d_() : (Ne.setRenderTarget(Nt), Ne.render(rn, we));
  function t(r, a, o, l = 0, c = 0) {
    (rc.material = r),
      (r.uniforms.src.value = a.texture),
      r.uniforms.delta.value.set(l / a.width, c / a.height),
      Ne.setRenderTarget(o),
      Ne.render(ac, vc);
  }
  let i = Ny(t, n);
  adaptEyes(t, i, n);
  Oy(t), t(Hp, i, ui, 1, 1), t($u, ui, oc, 1.4, 0), t($u, oc, ui, 0, 1.4);
  let s = uo.uniforms;
  (s.zbuf.value = Nt.depthTexture),
    (s.lightmap.value = ui.texture),
    (s.strength.value =
      it !== "drive" || yt || bt === 0 ? 0 : We(0.47, 0.0056 / pe(0.007, n)) * (_n.visible ? 0.29 : 1)),
    (s.moving.value = K(v.u) > 4 ? 1 : 0),
    (s.exposure.value = or),
    (s.sharpen.value = Xt === 0 ? 0 : H(0.19 + (1 - $l) * 0.65, 0.17, 0.48)),
    (yt = !1);
  let eyeTarget = prepareEyeView();
  t(uo, i, eyeTarget, 1, 1);
  t_(i);
  if (eyeTarget) t(eyePass, eyeTarget, null, 1, 1);
}
