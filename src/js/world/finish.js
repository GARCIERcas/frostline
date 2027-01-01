function pb() {
  let n = document.createElement("canvas");
  (n.width = 1024), (n.height = 192);
  let e = n.getContext("2d");
  (e.fillStyle = "#192025"),
    e.fillRect(0, 0, 1024, 192),
    (e.fillStyle = "#e2e1d8"),
    (e.font = "114px O"),
    (e.textAlign = "center"),
    e.fillText("ФИНИШ", 512, 139);
  for (let i = 0; i < 5; i++)
    for (let s = 0; s < 4; s++)
      (i + s) % 2 === 0 &&
        (e.fillRect(i * 48, s * 48, 48, 48), e.fillRect(1024 - (i + 1) * 48, s * 48, 48, 48));
  let t = new xn();
  rn.add(t),
    t.position.set(Qn(jn), nr(jn), -jn),
    (t.rotation.y = -po(jn)),
    (Pn(
      new Ei(9.78, 1.45, 0.065),
      pi(
        "gl_FragColor=vec4(mist(texture2D(albedo,v).rgb*(snowFill(P)+skylight+lit*.072+headlights(P)*8.)),1.);",
        {},
        "",
        { albedo: te(new qr(n)) }
      ),
      t
    ).position.y = 4.75);
  for (let i of [-1, 1])
    Pn(
      new Ei(0.115, 5.25, 0.115),
      pi("gl_FragColor=vec4(mist(snowFill(P)+skylight*.39+headlights(P)*.59),1.);"),
      t
    ).position.set(i * 4.83, 2.61, 0);
  hd = t;
}
