// Per-vertex light transport, in the order of the embedded vehicle meshes.
// 96 cosine rays for contact occlusion and window visibility, 24 samples of
// the two reading lamps. The last byte identifies each upholstery/trim part.
async function readCabinLight() {
  const bytes = Qr(base64("lighting/cabin-direct.bin.gz"));
  const data = new Uint8Array(
    await new Response(
      new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))
    ).arrayBuffer()
  );
  // 64 rays per region at each vertex against the original cabin and shell.
  // RGB is visibility of the road and two verges. RG covers the two displays.
  const lowBytes = Qr(base64("lighting/cabin-low.bin.gz"));
  const low = new Uint8Array(
    await new Response(
      new Blob([lowBytes]).stream().pipeThrough(new DecompressionStream("gzip"))
    ).arrayBuffer()
  );
  if (low.length !== data.length) throw Error("Некорректные данные освещения салона");
  // 1,024 cosine-weighted rays per unique surface sample. First vector:
  // windscreen, steep sky, left and right doors. Second: rear glass, lit
  // road, left and right verges. Third: dials, navigation, rear and snow
  // bounce. Fourth: three diffuse bounces for each of the first four
  // directions. Square-root encoding preserves detail in dark surfaces.
  const transferBytes = Qr(base64("lighting/cabin-transfer.bin.gz"));
  const transfer = new Uint8Array(
    await new Response(
      new Blob([transferBytes]).stream().pipeThrough(new DecompressionStream("gzip"))
    ).arrayBuffer()
  );
  const span = (4 * data.length) / 5;
  if (transfer.length !== 4 * span) throw Error("Некорректные данные рассеянного света");
  let start = 0;
  for (const id of [0, 2, 4, 5, 6, 50, 52, 53, 54, 55, 56, 68]) {
    const mesh = ps[0].find((m) => m.id === id).geo;
    const count = mesh.attributes.position.count;
    for (const [group, name] of ["apertureRays", "groundRays", "bounceRays", "returnRays"].entries()) {
      const offset = group * span + (4 * start) / 5;
      mesh.setAttribute(name, new Pt(transfer.subarray(offset, offset + 4 * count), 4, true));
    }
    const snow = new Uint8Array(count * 3),
      leds = new Uint8Array(count * 2);
    for (let i = 0, offset = start; i < count; i++) {
      for (let j = 0; j < 3; j++) snow[i * 3 + j] = low[offset++];
      for (let j = 0; j < 2; j++) leds[i * 2 + j] = low[offset++];
    }
    mesh.setAttribute("snowRays", new Pt(snow, 3, true));
    mesh.setAttribute("ledRays", new Pt(leds, 2, true));
    const light = new Uint8Array(count * 4),
      parts = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 4; j++) light[i * 4 + j] = data[start++];
      parts[i] = data[start++];
    }
    // Half-open vertex ranges follow complete UV islands of the embedded
    // trim. Speaker grilles, control pods, locks and bezels keep their finish.
    function cover(code, ranges) {
      for (let j = 0; j < ranges.length; j += 2) parts.fill(code, ranges[j], ranges[j + 1]);
    }
    // Two contiguous 311-vertex A-pillar liners in the packed cabin mesh.
    // Assign the whole islands, including duplicated vertices at the UV seams.
    if (id === 2) {
      // Upper door caps
      cover(
        26,
        [
          157, 192, 210, 223, 226, 233, 240, 259, 262, 269, 278, 280, 282, 283, 519, 524, 526, 549, 563,
          579, 584, 591, 605, 621, 680, 702, 2251, 2299, 2414, 2434, 2902, 2950, 3065, 3085, 4141, 4156,
          4168, 4174, 4178, 4187, 4189, 4204, 4216, 4221, 4222, 4226, 4233, 4261, 4272, 4278, 4280, 4286,
          4302, 4324, 4415, 4433, 4469, 4505,
        ]
      );
      // Padded door inserts
      cover(
        27,
        [
          399, 406, 414, 419, 422, 433, 436, 498, 516, 519, 621, 632, 635, 642, 644, 651, 652, 666, 677,
          680, 2354, 2364, 2447, 2471, 2485, 2504, 3005, 3015, 3098, 3122, 3136, 3155, 3879, 3910, 3917,
          3918, 3996, 4044, 4048, 4074, 4076, 4088, 4324, 4352,
        ]
      );
      // Armrest upholstery
      cover(
        28,
        [
          341, 345, 357, 371, 387, 399, 410, 414, 433, 436, 770, 789, 791, 817, 2364, 2407, 2524, 2536,
          3015, 3058, 3175, 3187, 4044, 4048, 4106, 4141, 4371, 4398, 4400, 4415, 4602, 4606, 4612, 4626,
          4637, 4660, 4665, 4676, 4693, 4703, 4754, 4769, 6060, 6079,
        ]
      );
      // Lower door shells
      cover(
        29,
        [
          286, 299, 303, 325, 354, 355, 371, 387, 406, 410, 419, 422, 702, 752, 755, 770, 789, 791, 817,
          841, 2504, 2524, 2536, 2549, 2563, 2592, 2666, 2690, 3155, 3175, 3187, 3200, 3214, 3243, 3317,
          3341, 3831, 3860, 3910, 3917, 3918, 3996, 4074, 4076, 4204, 4208, 4398, 4400, 4509, 4535, 4596,
          4602, 4606, 4612,
        ]
      );
      parts.fill(21, 24225, 24847);
      parts.fill(23, 22495, 22503); // Satin tab on the centre bin
    }
    if (id === 5) {
      // Headliner and rear pillar upholstery, excluding lights and shelf
      cover(
        24,
        [
          2051, 2281, 2297, 2300, 2306, 2309, 2327, 2331, 2340, 2341, 2347, 2348, 2405, 2423, 2436, 2454,
          2486, 2490, 2499, 2501, 3730, 3944, 3954, 3956, 3962, 3965, 3979, 3983, 3989, 3990, 4050, 4068,
          4079, 4091, 4107, 4109, 4117, 4118,
        ]
      );
      // Centre pillar liners
      cover(25, [0, 79, 101, 103, 107, 111, 191, 262, 658, 708, 711, 776, 779, 795]);
      parts.fill(22, 4719, 5303);
      parts.fill(22, 6518, 7108);
    }
    mesh.setAttribute("cabinRays", new Pt(light, 4, true));
    mesh.setAttribute("cabinPart", new Pt(parts, 1));
  }
}
