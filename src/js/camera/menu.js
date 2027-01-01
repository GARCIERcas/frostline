function bm() {
  let n = we.aspect,
    e = n < 0.8,
    t = 0.525,
    i = e ? 8.93 : 6.26;
  we.position.set(v.x + j(t) * i, 1.332, Ze(t) * i),
    we.lookAt(v.x, 0.775, 0),
    (we.fov = e ? 56 : (2 * yo(0.622 / We(1.96, n)) * 180) / bn),
    we.setViewOffset(
      innerWidth,
      innerHeight,
      -innerWidth * (e ? 0.046 : 0.21),
      -innerHeight * (e ? 0.207 : 0.079),
      innerWidth,
      innerHeight
    ),
    we.updateProjectionMatrix();
}
