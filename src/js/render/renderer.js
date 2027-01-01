var vc, rc, ac, $n, Kn, Nt, ui, oc, Hp, $u, uo;
var os,
  Ol,
  ra = 0,
  op = -20,
  Eu = -20,
  Rn = 0,
  un = 0,
  da = vt(0, 0, 5e3),
  lp = 0,
  fo = new Xe(),
  Ru = new Xe(),
  yt = !0;
var n_ = 1;
function i_() {
  let n = Pn(
    new yl(218, 48, 32),
    pi(shader("world/sky.glsl"), { depthWrite: !1, side: tn }, "P+=cameraPosition;")
  );
  n.layers.enable(2), (n.frustumCulled = !1), (n.renderOrder = 10);
}
var s_ = "varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}",
  r_ = shader("post/shared.glsl"),
  a_ = shader("post/sharpen.glsl") + Yy + shader("post/composite.glsl");
function o_() {
  (Ne = new xl({
    canvas: he("world"),
    antialias: !1,
    powerPreference: "high-performance",
    alpha: !1,
    stencil: !1,
  })),
    (Ne.autoClear = !0),
    (Ne.info.autoReset = !1);
  let e = Ne.extensions.has("EXT_color_buffer_float") ? Os : Yn;
  (ac = new Ns()),
    (vc = new ka(-1, 1, 1, -1, 0, 1)),
    (rc = Pn(new li(2, 2), null, ac)),
    (rc.frustumCulled = !1);
  let t = (i, s = {}) =>
    new It({
      vertexShader: s_,
      fragmentShader: r_ + i,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { src: te(null), delta: te(new lt()), ...s },
    });
  Dy(t, e),
    h_(t),
    wy(),
    zy(t, e),
    prepareBounce(t),
    prepareIndirect(t, e),
    prepareMeter(t, e),
    prepareCabinGI(t, e),
    (Hp = t(shader("post/bright.glsl"))),
    ($u = t(shader("post/blur.glsl"))),
    (uo = t(a_, {
      environmentMode: $.weatherMode,
      cabinLamp: $.cabinLamp,
      windowField: $.windowField,
      autoExposure: te(0),
      evHistory: te(null),
      slushMap: te(null),
      paneFilm: te(snowSheet.map),
      cabinMist: ls,
      mistGrain: $.cloud,
      lampTint: $.white,
      skyLightTint: $.skylight,
      stroke: zn,
      wipeWet,
      snowGain: Ln,
      driver: $.cameraMode,
      frontLight: $.lit,
      climate: $.weatherMode,
      showroom: $.uMenu,
      sharpen: te(0.2),
      useMist: te(0),
      atmosphere: te(null),
      tick: $.tm,
      exposure: te(1),
      strength: te(0),
      clipToCar: te(new Xe()),
      reproject: te(new Xe()),
      zbuf: te(null),
      lightmap: te(null),
      menu: $.uMenu,
      moving: te(0),
    })),
    (Nt = new zt(1, 1, { type: e, depthTexture: new ci(1, 1, En) })),
    (ui = new zt(1, 1, { type: e, depthBuffer: !1 })),
    (oc = ui.clone()),
    (Kn = new zt(1, 1, { minFilter: Ot, magFilter: Ot, depthTexture: new ci(1, 1, En) })),
    ($n = new Yt(68, 1.8, 0.26, 108)),
    $n.layers.set(1),
    setupProbes(e);
}
function l_() {
  if ((($.shadowsOn.value = bt === 0 || !Bi ? 0 : 1), !bt || !Bi)) return;
  let n = $.pos.value,
    e = $.dir.value,
    t = da.distanceToSquared(n);
  if (
    (!yt && t < 676e-6 && K($.turn.value - lp) < 0.024 && (v.stationary > 0.61 || dt - Eu < 0.23)) ||
    (bt === 1 && !yt && t < 0.039 && dt - Eu < 0.033)
  )
    return;
  $.lampShadow.value = null;
  let i = [];
  for (let o of rn.children)
    if (o.layers.test($n.layers) && o.visible && o.material) {
      if (!o.userData.shadow) {
        let l = o.material,
          c = l.userData.alpha || "";
        o.material.uniforms.kind?.value === 2 && o.geometry.index.count < 2400 && (c = "");
        const albedo = o.userData.strip?.road
          ? ".78"
          : { 2: ".75", 1: ".30", 6: ".33" }[l.uniforms.kind?.value] || ".14";
        (o.userData.shadow = new It({
          uniforms: l.uniforms,
          vertexShader: l.vertexShader,
          fragmentShader:
            Vi + _o + "void main(){" + c + "gl_FragColor=vec4(normalize(N)*.5+.5," + albedo + ");}",
          colorWrite: true,
          side: ln,
          polygonOffset: !0,
          polygonOffsetUnits: 1.75,
          polygonOffsetFactor: 1.15,
        })),
          (o.userData.shadow.defaultAttributeValues.ao = [1]);
      }
      i.push(o, o.material), (o.material = o.userData.shadow);
    }
  let s = Kn.width / 2,
    r = Kn.height;
  ($n.aspect = s / r), $n.updateProjectionMatrix(), Ne.setRenderTarget(Kn);
  let a = Ne.autoClear;
  (Ne.autoClear = !1), Ne.clear(true, true, false);
  for (let o = 0; o < 2; o++) {
    let l = o ? 1 : -1,
      c = 0.622 * l,
      h = n.x + e.x * 2.215 - e.y * c,
      u = n.y + 0.646 + 2.215 * $.phead.value + c * $.beamRoll.value,
      f = n.z + e.y * 2.215 + e.x * c;
    $n.position.set(h, u, f),
      $n.lookAt(
        h + e.x - 0.32 * $.turn.value * e.y,
        u + $.phead.value - 0.113,
        f + e.y + 0.32 * $.turn.value * e.x
      ),
      $n.updateMatrixWorld(!0),
      (o ? $.shadowRight.value : $.shadowVP.value).multiplyMatrices(
        $n.projectionMatrix,
        $n.matrixWorldInverse
      ),
      Kn.viewport.set(o * s, 0, s, r),
      Ne.setRenderTarget(Kn),
      Ne.render(rn, $n);
  }
  Kn.viewport.set(0, 0, s * 2, r), (Ne.autoClear = a);
  for (let o = 0; o < i.length; o += 2) i[o].material = i[o + 1];
  Ne.setRenderTarget(null),
    ($.lampShadow.value = Kn.depthTexture),
    da.copy(n),
    (lp = $.turn.value),
    (Eu = dt);
}
