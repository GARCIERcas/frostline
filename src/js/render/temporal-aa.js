var ds,
  Ka,
  sa,
  ja,
  Gu,
  Hu = 0,
  hi = 0,
  Ri = 0,
  Xt = 1,
  gs = 0,
  tp = new Xe(),
  Ll = "",
  md = !1,
  $l = 1,
  Gi = !0,
  np = -1,
  Wu = new Xe(),
  Dl = new lt(),
  Kl = new Xe(),
  ea = new Xe();
function ip(n, e) {
  let t = 0,
    i = 1;
  for (; n > 0; ) (i /= e), (t += i * (n % e)), (n = Lt(n / e));
  return t;
}
var sp = Array.from({ length: 16 }, (n, e) => [ip(e + 1, 2) - 0.5, ip(e + 1, 3) - 0.5]);
function Iy() {
  let n = Ne.getContext(),
    e = n.getExtension("WEBGL_debug_renderer_info");
  (Ll = ((e ? n.getParameter(e.UNMASKED_RENDERER_WEBGL) : n.getParameter(n.RENDERER)) || "WebGL 2")
    .replace(/^ANGLE \([^,]+, /, "")
    .replace(/ \(0x[0-9A-Fa-f]+\).*$/, "")
    .replace(/ Direct3D.*$/, "")
    .replace(/, (D3D|OpenGL).*$/, "")
    .trim()),
    (md = /GeForce|Radeon (RX|Pro)|Arc A[357]|RTX [12345]/i.test(Ll)),
    /SwiftShader|llvmpipe/.test(Ll) && (bt = 0);
}
var Ly = shader("post/temporal-aa.glsl");
function Dy(n, e) {
  (Gu = n(Ly, {
    history: te(null),
    zbuf: te(null),
    jitter: te(Dl),
    steady: te(0),
    reproject: te(new Xe()),
    clipToCar: te(new Xe()),
    carProject: te(new Xe()),
    boost: te(1),
  })),
    (sa = new zt(1, 1, { type: e, depthBuffer: !1 })),
    (ja = sa.clone()),
    Iy();
}
function Uy() {
  we.updateMatrixWorld(!0),
    fo.multiplyMatrices(we.projectionMatrix, we.matrixWorldInverse),
    Kl.copy(fo).invert(),
    Wu.copy(we.projectionMatrix);
  let [n, e] = sp[Hu % sp.length],
    t = v.stationary > 0.29 && !bs();
  (Xt === 0 || t) && (n = e = 0),
    Dl.set(n / Rn, e / un),
    (we.projectionMatrix.elements[8] += 2 * Dl.x),
    (we.projectionMatrix.elements[9] += 2 * Dl.y),
    we.projectionMatrixInverse.copy(we.projectionMatrix).invert(),
    ($.tap.value = Xt && !t ? (((Hu * 7) % 16) + 0.5) / 16 : 0.5);
}
function Ny(n, e) {
  const frame = screenBounce(n);
  we.projectionMatrix.copy(Wu), we.projectionMatrixInverse.copy(Wu).invert();
  let t = uo.uniforms,
    i = Gu.uniforms;
  ea.copy(Mn.matrixWorld).invert().multiply(Kl),
    t.clipToCar.value.copy(ea),
    t.reproject.value.copy(Ru).multiply(Kl);
  let s = frame;
  return (
    Xt &&
      (i.clipToCar.value.copy(ea),
      i.reproject.value.copy(t.reproject.value),
      i.carProject.value.copy(Ru).multiply(tp).multiply(ea),
      (i.history.value = sa.texture),
      (i.zbuf.value = Nt.depthTexture),
      (i.steady.value = +(!yt && !Gi && np === On && e < 0.111)),
      n(Gu, frame, ja, 1, 1),
      (s = ja),
      (ja = sa),
      (sa = s)),
    Hu++,
    (np = On),
    (Gi = !1),
    tp.copy(Mn.matrixWorld),
    Ru.copy(fo),
    s
  );
}
function Fy() {
  let n = v.stationary > 0.61 && !bs() && qe.id < 0 && K(qe.yawNow) + K(qe.pitNow) < 1e-5,
    e = n && Xt !== 2 && Rn * un <= 42e5,
    t =
      Xt === 2 || (n && md && bt > 0 && Xt === 1 && Rn * un <= 31e5 && Ne.capabilities.maxSamples >= 4);
  if (
    (e &&
      !ds &&
      (ds = new zt(Rn, un, {
        type: Ka.texture.type,
        depthTexture: new ci(Rn, un, En),
        samples: t ? 4 : 0,
      })),
    +t !== $.msaa.value)
  ) {
    $.msaa.value = +t;
    for (let i of pa) i.material.alphaToCoverage = t;
    em(), (Gi = !0);
  }
  (Gt.active = e), e || (Gt.ready = !1);
}
function Dp() {
  Ka && (Nt = Ka), ds && (ds.dispose(), (ds = null)), (Gt.ready = !1), (Gt.active = !1);
  let n = innerWidth,
    e = innerHeight;
  we.aspect = n / e;
  let t = We(devicePixelRatio, 2, $t(([2.35, 3.8, 5.1][bt] * 1e6) / (n * e)));
  (hi = pe(1, Ue(n * t))), (Ri = pe(1, Ue(e * t)));
  let i = (md ? [1.2, 2.52, 4.4] : [0.78, 1.29, 2.15])[bt] * 1e6,
    s = We([0.71, 1, 1][bt], $t(i / (hi * Ri)));
  $l = gs === 0 ? s * (Xt === 1 && bt < 2 ? co.scale : 1) : [0, 0.6, 0.75, 0.85, 1][gs];
  let r = t * $l;
  (n_ = r),
    Ne.setPixelRatio(1),
    (Rn = pe(1, Ue(n * r))),
    (un = pe(1, Ue(e * r))),
    (Ne.domElement.width !== hi || Ne.domElement.height !== Ri) && Ne.setSize(hi, Ri, !1);
  let a = Xt === 2 ? We(Ne.capabilities.maxSamples, 4) : 0;
  if (Nt.samples !== a || Nt.width !== Rn || Nt.height !== un) {
    let l = Nt.texture.type;
    Nt.dispose(), (Nt = new zt(Rn, un, { type: l, depthTexture: new ci(Rn, un, En), samples: a }));
  }
  (Ka = Nt), ($.msaa.value = +(a >= 2));
  for (let l of pa) l.material.alphaToCoverage = a > 1;
  em(), Nt.setSize(Rn, un), sa.setSize(hi, Ri), ja.setSize(hi, Ri);
  let o = [256, 1280, 2016][bt];
  Kn.width !== 2 * o &&
    (($.lampShadow.value = null),
    Kn.dispose(),
    (Kn = new zt(2 * o, Ue(o / 1.8), {
      minFilter: Ot,
      magFilter: Ot,
      depthTexture: new ci(2 * o, Ue(o / 1.8), En),
    }))),
    ($.shadowSize.value = o),
    ($.detail.value = bt),
    resizeLightMaps(),
    (da.z = 5e3),
    tr.setSize(Di(Rn / 4), Di(un / 4)),
    Ql.setSize(tr.width, tr.height),
    ui.setSize(Di(hi / 4), Di(Ri / 4)),
    oc.setSize(ui.width, ui.height),
    we.updateProjectionMatrix(),
    (yt = !0),
    (Gi = !0),
    he("adapter") && pm();
}
