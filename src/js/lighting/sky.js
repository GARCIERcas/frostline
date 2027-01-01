async function Cy(n) {
  let e = await new Response(
      new Blob([Qr(n)]).stream().pipeThrough(new DecompressionStream("gzip"))
    ).arrayBuffer(),
    t = new Uint8Array(e),
    i = 126,
    s = 288,
    r = 7424,
    a = r / 2,
    o = new Uint8Array(s * 2 * (a + 2) * 4);
  if (t.length !== r * (4 * i + 1)) throw Error("Ошибка данных освещения");
  for (let c = 0; c < r; c++) {
    let h = +(c >= a),
      u = c * (1 + 4 * i),
      f = t[u],
      m = ((c - h * a + 1) * 2 + h) * s * 4;
    for (let g = 0; g < 4; g++) {
      let x = 0;
      for (let d = 0; d < i; d++)
        (x = (x + t[u + 1 + i * g + d]) & 255),
          (o[m + 4 * (f + d) + g] = g === 3 ? x : Ue((255 * x) / 63));
    }
    for (let g = 0; g < f; g++) for (let x = 0; x < 4; x++) o[m + 4 * g + x] = o[m + 4 * f + x];
    for (let g = f + i; g < s; g++)
      for (let x = 0; x < 4; x++) o[m + 4 * g + x] = o[m + 4 * (f + i - 1) + x];
  }
  for (let [c, h] of [
    [0, 2],
    [1, 2 * a],
    [2 * (a + 1), 3],
    [2 * a + 3, 2 * a + 1],
  ])
    o.copyWithin(4 * c * s, 4 * h * s, 4 * (h + 1) * s);
  let l = new is(o, s * 2, a + 2, vn);
  (l.minFilter = l.magFilter = Zt), (l.needsUpdate = !0), ($.skyVolume.value = l);
}
var ms = 0,
  ki = 0.25;
function Jl(n) {
  ms = n;
  let e = [
      [0.0065, 0.011, 0.021],
      [0.033, 0.058, 0.103],
      [0.117, 0.181, 0.283],
    ][n],
    t = n === 0 ? 4 * ki * ki : Math.pow(2, 2 * (ki - 0.25));
  $.skylight.value.set(...e).multiplyScalar(t),
    ($.weatherMode.value = n),
    $.skyKey.value
      .set(
        ...[
          [0.062, 0.085, 0.131],
          [0.124, 0.155, 0.191],
          [0.096, 0.125, 0.158],
        ][n]
      )
      .multiplyScalar(t),
    $.fog.value
      .set(
        ...[
          [0.000073, 0.000116, 0.00021],
          [0.025, 0.046, 0.088],
          [0.095, 0.162, 0.277],
        ][n]
      )
      .multiplyScalar(t),
    ($.fogDensity.value = [1, 1.08, 2.38][n]),
    ($.lightPower.value = [1, 0.72, 0.56][n]),
    (Gi = !0),
    (ur = -999),
    (ra = 0),
    (da.z = 5e3);
}
