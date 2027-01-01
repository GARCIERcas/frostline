function ab() {
  let n = new Ut(),
    e = 106e3,
    t = new Float32Array(e * 3),
    i = gi(842140);
  for (let r = 0; r < t.length; r++) t[r] = i();
  n.setAttribute("position", new Pt(t, 3));
  let s = new It({
    uniforms: { ...$, scale: te(1), amount: te(1), velocity: te(vt()) },
    ...rm,
    vertexShader: snowfallVertexGLSL + shader("snow/fall.vert.glsl"),
    fragmentShader: shader("snow/fall.frag.glsl"),
  });
  (us = new Fs(n, s)), (us.frustumCulled = !1), (us.renderOrder = 10), rn.add(us);
}
