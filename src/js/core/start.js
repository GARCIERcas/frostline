async function Fb() {
  o_(),
    Jl(0),
    Lb(),
    _a(),
    (v = yc()),
    await Promise.all([Ry(), document.fonts.load("102px O", "\u041C 006 \u041C\u041C")]),
    i_(),
    S_(),
    I_(),
    makeCabinGrain(),
    W_(),
    Y_(),
    buildCarGlass(),
    buildVehicleCasters(),
    N_(),
    O_(),
    mb(),
    u_(),
    Ku(),
    addEventListener("resize", Ku),
    pc(0.016),
    bm(),
    lm(0.016),
    Wp(0.016),
    (he("load").hidden = !0),
    (window.ready = !0),
    window.snapshot || requestAnimationFrame(dm);
}
Fb().catch((n) => {
  console.error(n.stack),
    (he("status").innerText =
      `\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438. \u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0438\u0433\u0440\u0443 \u0432 Chrome \u0438\u043B\u0438 Edge \u0441 WebGL 2.
` + n.message);
});
