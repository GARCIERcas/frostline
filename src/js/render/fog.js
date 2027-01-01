var jl,
  tr,
  Ql,
  Xu,
  rp = -500,
  Ha = new Float32Array(69 * 4);
function ky() {
  let n = 2 * Lt(v.s / 2) - 68;
  if (n !== rp) {
    rp = n;
    for (let e = 0; e < 69; e++) {
      let t = n + 2 * e + 160;
      (Ha[4 * e] = ei[t]), (Ha[4 * e + 1] = aa[t]), (Ha[4 * e + 2] = pr[t]), (Ha[4 * e + 3] = hr[t]);
    }
    jl.uniforms.offsetS.value = n;
  }
}
function zy(n, e) {
  (tr = new zt(1, 1, { type: e, depthBuffer: !1 })),
    (Ql = tr.clone()),
    (Xu = n(shader("post/depth.glsl"), { zbuf: te(null) }));
  let t = Vi.replaceAll("varying ", "") + _o + shader("post/fog.glsl");
  jl = n(t, { ...$, inverseView: te(Kl), corridor: te(Ha), offsetS: te(-68), zbuf: te(null) });
}
function Oy(n) {
  let e = uo.uniforms;
  (e.useMist.value = +(bt > 0 && (Bi || ms > 0))),
    e.useMist.value &&
      (ky(),
      (jl.uniforms.zbuf.value = Nt.depthTexture),
      n(jl, Nt, tr, 1, 1),
      (Xu.uniforms.zbuf.value = Nt.depthTexture),
      n(Xu, tr, Ql, 1, 1),
      (e.atmosphere.value = Ql.texture));
}
