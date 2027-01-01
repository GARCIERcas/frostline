var co = { elapsed: 0, frames: 0, valid: 0, slow: 0, fast: 0, scale: 1, hold: 0, fps: 0 };
function Py(n) {
  let e = co;
  if (it !== "drive" || document.hidden || n > 0.121 || yt || v.stationary > 0.18 || Gn(v.u, v.v) < 1.9)
    return;
  (e.elapsed += n), e.frames++, (e.hold = pe(0, e.hold - n));
  let t = e.frames >= 10 && e.elapsed >= 0.69 && e.frames < e.elapsed * 34;
  if (!t && e.elapsed < 1.12) return;
  let i = e.frames / e.elapsed;
  if (((e.fps = Ue(i)), (e.elapsed = e.frames = 0), gs !== 0 || Xt !== 1 || bt === 2 || e.hold > 0))
    return;
  (e.slow = i < 49 ? e.slow + 1 : 0), (e.fast = i > 66 ? e.fast + 1 : 0);
  let s = e.scale;
  if (
    ((t || e.slow >= 2) && e.scale > 0.68
      ? (s = e.scale > 0.91 ? 0.84 : e.scale > 0.78 ? 0.74 : 0.68)
      : e.fast >= 4 && e.scale < 1 && (s = e.scale < 0.8 ? 0.84 : 1),
    s === e.scale)
  )
    return;
  (e.hold = s < e.scale ? 1.45 : 3.25), (e.scale = s), (e.slow = e.fast = 0);
  let r = !Gi && !yt;
  Dp(), r && ((yt = !1), (Gi = !1));
}
function Su() {
  Object.assign(co, { scale: 1, hold: 0, elapsed: 0, frames: 0, fast: 0, slow: 0 }), Ku();
}
