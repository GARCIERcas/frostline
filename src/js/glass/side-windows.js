var cs,
  sc,
  na = te(0),
  vd = te(0),
  xd = te(0);
function jy(n) {
  let e = it === "drive" ? v.u : 0,
    t = Le((K(e) - 1.35) / 5.1) * H(e / 22, -1.28, 1.34);
  (vd.value = t), (xd.value += n * t * (0.037 + 0.103 * K(t)));
  let i = [0, 0.29, 0.55, 0.81, 1][an] * H(Ln.value / 0.63, 0, 1.42);
  it === "menu" || (!i && Ln.value < 0.001)
    ? (na.value = i)
    : (na.value = xt(na.value, i, n * (i > na.value ? 0.66 : 0.119)));
}
var Qy = shader("glass/side.glsl");
function e_() {
  zp(),
    (cs = new Ns()),
    (cs.matrixAutoUpdate = !1),
    (sc = new It({
      uniforms: {
        environmentMode: $.weatherMode,
        windowField: $.windowField,
        evHistory: uo.uniforms.evHistory,
        autoExposure: uo.uniforms.autoExposure,
        cabinLamp: $.cabinLamp,
        hdr: te(null),
        glowTex: te(null),
        zbuf: te(null),
        viewport: te(new lt()),
        water: na,
        snowGain: Ln,
        drift: xd,
        airSpeed: vd,
        sealTex: te(Kr),
        mistGrain: $.cloud,
        cabinMist: ls,
        eyeCar: te(vt()),
        navReflection: te(tm.texture),
        dialReflection: te(ao.texture),
        eyeX: te(0),
        inside: te(1),
        lit: $.lit,
        sky: $.weatherMode,
        clockTime: $.tm,
        lampTint: $.white,
        skyLightTint: $.skylight,
        ev: te(1),
      },
      vertexShader:
        "varying vec3 carPoint,paneNormal;void main(){carPoint=position;paneNormal=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: Qy,
      transparent: !0,
      side: ln,
      depthTest: !1,
      depthWrite: !1,
      forceSinglePass: !0,
    }));
  for (let { id: n, geo: e } of ps[0]) (n === 15 || n === 16) && Pn(e, sc, cs);
}
function t_(n) {
  if (!_n.visible && ((na.value < 0.009 && ls.value < 0.009 && !Bn) || (it !== "menu" && !bs()))) return;
  cs || e_(), Ky();
  let e = sc.uniforms;
  (e.hdr.value = n.texture),
    (e.glowTex.value = ui.texture),
    (e.zbuf.value = Nt.depthTexture),
    e.viewport.value.set(hi, Ri),
    (e.inside.value = +_n.visible),
    (e.ev.value = or),
    e.eyeCar.value.setFromMatrixColumn(ea, 2).multiplyScalar(1 / ea.elements[11]),
    (e.eyeX.value = e.eyeCar.value.x),
    cs.matrix.copy(Mn.matrixWorld),
    (cs.matrixWorldNeedsUpdate = !0),
    (Ne.autoClear = !1),
    Ne.render(cs, we),
    (Ne.autoClear = !0);
}
