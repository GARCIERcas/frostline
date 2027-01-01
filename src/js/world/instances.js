var Kp = [],
  jp = [],
  ed = [],
  uc = [],
  dp = new Us(),
  U_ = new Xe(),
  Nu = vt(),
  fp = vt(),
  pp = vt(),
  mp = vt(),
  gp = 0;
function N_() {
  for (let n = 2; n < oa.length; n++) {
    let e = oa[n];
    if (e) {
      for (let t of e) t.layers.set(0);
      n === 6 || n === 7
        ? (jp[n] = e.map((t) => {
            let i = Vu(t.geometry, t.material, 310);
            return i.layers.set(2), i.layers.enable(4), (i.renderOrder = 2), uc.push(i), i;
          }))
        : (Kp[n] = e.map((t) => {
            let i = Vu(t.geometry.userData.caster || t.geometry, t.material, t.instanceMatrix.count);
            return i.layers.set(1), ed.push(i), i;
          }));
    }
  }
  oo.layers.set(2);
}
function F_(n) {
  we.updateMatrixWorld(!0), we.getWorldDirection(Nu);
  let e = we.position;
  if (
    !(
      K(ur - n) > 1.65 ||
      K(up - v.x) > 1.25 ||
      hp !== bt ||
      fp.dot(Nu) < 0.9986 ||
      mp.dot($.carFwd.value) < 0.9969 ||
      pp.distanceToSquared(e) > 1.8 ||
      K(we.fov - gp) > 1.65 ||
      yt
    )
  )
    return;
  (ur = n),
    (up = v.x),
    (hp = bt),
    fp.copy(Nu),
    pp.copy(e),
    mp.copy($.carFwd.value),
    (gp = we.fov),
    dp.setFromProjectionMatrix(U_.multiplyMatrices(we.projectionMatrix, we.matrixWorldInverse));
  let i = bt;
  for (let c of [pa, ed, uc]) for (let h of c) h.count = 0;
  for (; Bs > 0 && qs[Bs - 1].t > n - 104; ) Bs--;
  for (; Bs < qs.length && qs[Bs].t < n - 105; ) Bs++;
  let s = $.carFwd.value.x,
    r = -$.carFwd.value.z,
    a = ms === 0,
    o = (a ? [51, 64, 78] : [57, 76, 78])[i] + 8,
    l = i === 2 ? 53 : 36;
  for (let c = Bs; c < qs.length; c++) {
    let h = qs[c];
    if (h.t > n + o) break;
    let { x: u, y: f, t: m, kind: g, height: x, width: d, angle: p, tilt: w, lean: b, close: S } = h,
      C = u - v.x,
      E = m - n,
      A = E * E + C * C;
    if (A > o * o || (!S && i === 0 && h.id % 3 === 0)) continue;
    let P = K(h.phase);
    if (!S && h.opening > 0.78 && P < 0.97) continue;
    g === 2 && h.grove > 0.63 && P < 0.56 && (d *= 0.82);
    let W = h.kind === 3 || h.id % 7 === 0 ? 7 : 6;
    S
      ? g === 2
        ? (g = i === 0 ? (h.id % 3 ? 17 : 4) : 14 + (h.id % 3))
        : g === 3 && i < 2 && (g = 5)
      : (g = g === 8 ? (h.id % 2 ? 7 : 6) : g + 4);
    let y = (h.kind === 8 || h.kind === 9 ? 5.33 : 3.88) * d + 1.48,
      _ = (h.kind === 2 ? 10.95 : 16.5) * x,
      D = !0;
    for (let Y of dp.planes) {
      let O = Y.normal;
      if (u * O.x + f * O.y - m * O.z + Y.constant + pe(0, O.y * _) < -y - 0.064 * $t(A)) {
        D = !1;
        break;
      }
    }
    let L = C * s + E * r,
      z = K(C * r - E * s),
      B = i > 0 && S && A < (l + y) ** 2 && L > 1 - y && z < L * 1.18 + y * 1.52,
      U = A < (i === 0 ? 36 : i === 1 ? 52 : 64) ** 2;
    (!D && !B && !U) ||
      (Ga.position.set(u, f, -m),
      Ga.rotation.set(w, p, b, "YXZ"),
      Ga.scale.set(d, x, d),
      Ga.updateMatrix(),
      D && Fu(oa[g]),
      B && Fu(Kp[g]),
      U && Fu(jp[W]));
  }
  for (let c of [pa, ed, uc])
    for (let h of c)
      (h.visible = h.count > 0),
        h.userData.cover && (h.userData.cover.count = h.count),
        h.visible &&
          (h.instanceMatrix.clearUpdateRanges(),
          h.instanceMatrix.addUpdateRange(0, h.count * 16),
          (h.instanceMatrix.needsUpdate = !0));
}
function Fu(n) {
  for (let e of n) e.count < e.instanceMatrix.count && e.setMatrixAt(e.count++, Ga.matrix);
}
var k_ = shader("world/coverage.glsl"),
  z_ = [],
  Qp = [];
function vp(n, e, t) {
  let i = n.material,
    s = new It({
      uniforms: i.uniforms,
      vertexShader: i.vertexShader,
      fragmentShader: Vi + "void main(){" + e + "}",
      side: i.side,
      colorWrite: !1,
      alphaToCoverage: i.alphaToCoverage,
    });
  s.defaultAttributeValues.ao = [1];
  let r;
  return (
    n.isInstancedMesh
      ? ((r = new za(n.geometry, s, 0)),
        (r.instanceMatrix = n.instanceMatrix),
        (r.count = n.count),
        (r.frustumCulled = !1),
        Qp.push(r))
      : (r = new en(n.geometry, s)),
    (i.depthWrite = !1),
    (i.depthFunc = Da),
    (r.renderOrder = t),
    r.layers.set(0),
    n.add(r),
    (r.matrixAutoUpdate = !1),
    z_.push(r),
    r
  );
}
function O_() {
  let n = "gl_FragColor=vec4(1.);",
    e = (i) => {
      let s = new It({
        uniforms: i.uniforms,
        vertexShader: i.vertexShader,
        fragmentShader: i.fragmentShader,
        side: i.side,
      });
      return (s.defaultAttributeValues.ao = [1]), s;
    };
  for (let i of uc) i.material = e(i.material);
  for (let i of [...io, ...Xs]) i.mesh.renderOrder = 1;
  for (let i of pa) {
    let s = i.material.uniforms.kind.value,
      r = s === 2,
      a = r ? "if(distance(P,cameraPosition)<1.46)discard;" + _d + n : k_,
      o = vp(i, a, s === 6 ? -16 : r ? -15 : s === 1 ? -14 : -17);
    i.userData.cover = o;
  }
  let t = [];
  Mn.traverse((i) => {
    if (!i.isMesh || i.material.transparent) return;
    let s = i.material.uniforms?.kind?.value;
    s === void 0 || s === 6 || s === 56 || i.geometry.index.count < 7600 || t.push(i);
  });
  for (let i of t) vp(i, n, -20);
}
function em() {
  for (let n of Qp) n.material.alphaToCoverage = n.parent.material.alphaToCoverage;
}
