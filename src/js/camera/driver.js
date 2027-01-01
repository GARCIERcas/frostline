// The driver rides on the same 240 Hz clock as the suspension. Each spring
// stores two consecutive samples so the eyes and car share one render time.
class SeatSpring {
  constructor(value = 0) {
    this.last = this.p = value;
    this.speed = 0;
  }
  step(target, omega, damping, h) {
    this.last = this.p;
    this.speed += ((target - this.p) * omega * omega - 2 * damping * omega * this.speed) * h;
    this.p += this.speed * h;
  }
  read(alpha) {
    return Ke(this.last, this.p, alpha);
  }
}
function driverMount(car) {
  return {
    surge: new SeatSpring(),
    sway: new SeatSpring(),
    isolation: new SeatSpring(),
    pitch: new SeatSpring(car.pitch),
    roll: new SeatSpring(car.roll),
    pitchRoad: new SeatSpring(yo(xc(car.s) * Ze(car.yaw) + sn(hr, car.s) * j(car.yaw))),
    lead: new SeatSpring(),
    yaw: new SeatSpring(car.yaw),
    yawRate: new SeatSpring(),
    vertical: new SeatSpring(),
    rock: new SeatSpring(),
    twist: new SeatSpring(),
    nod: new SeatSpring(),
    gear: car.ratio,
    up: 0,
    turn: car.w,
    forward: car.u,
    side: car.v,
    idle: false,
  };
}
function advanceDriver(car, h) {
  const m = car.mount;
  if (m.idle && car.stationary > 1.65) return;
  if (car.stationary > 1.65) {
    // Let the stationary scene cache converge to a single, perfectly still pose.
    car.mount = driverMount(car);
    car.mount.idle = true;
    return;
  }
  m.idle = false;
  const u = car.u,
    side = car.v,
    rate = car.w;
  const speed = Gn(u, side),
    pace = Le((speed - 0.35) / 5.5);
  const lane = zi(car.x, car.s),
    heading = po(car.s),
    along = Ze(heading - car.yaw);
  const roadUse = Le((along - 0.66) / 0.32) * (1 - Le((K(lane) - 2.65) / 2.45)) * Le((u - 1.1) / 7.6);
  // Sample the trajectory in metres, keeping the driver's lane on the bend.
  // Heading error is periodic, even after a complete spin.
  const span = H(6.6 + u * 1.04, 7, 36) * Ze(heading),
    ahead = car.s + span;
  const distance = Qn(ahead) - Qn(car.s) + lane * (1 / sn(pr, ahead) - 1 / sn(pr, car.s));
  const tangent = yo(distance / span);
  const bend = H(tangent - heading, -0.154, 0.154);
  const relative = xo(j(heading - car.yaw), along);
  const crossfall = sn(hr, car.s);
  const slope = xc(car.s) * Ze(car.yaw) + crossfall * j(car.yaw);
  const grade = yo((nr(ahead) - nr(car.s) + lane * (sn(hr, ahead) - crossfall)) / Gn(span, distance));
  const angle = xo(side, pe(1.6, u));
  // Use a second, more distant tangent to see the exit. A shallow bend
  // or an isolated steering correction should hardly move the eyes.
  const exit = po(car.s + H(15 + 1.55 * u, 15, 47) * Ze(heading)) - heading;
  const arc = Le((K(exit) - 0.024) / 0.32);
  const preview = Ke(bend, exit, 0.13 + 0.58 * arc) * Le((K(exit) + K(bend) - 0.018) / 0.124);
  const turn = H(rate, -0.82, 0.82);
  const lock = Ke(0.207, 0.086, Le((speed - 4) / 20));
  const steering = Rt(car.steer) * Le((K(car.steer) - 0.016) / lock);
  const carving = Rt(turn) * Le((K(turn) - 0.049) / 0.52);
  // A committed turn overrides the road guide, particularly when the
  // driver changes direction on a straight or steers across a snowbank.
  const commitment = pe(K(steering), K(carving));
  const oppose = Le(-preview * (steering + carving) * 12);
  const line =
    roadUse *
    (0.61 * preview * (1 - 0.85 * oppose) + H(relative, -0.3, 0.3) * (0.33 - 0.19 * commitment));
  const intent = 0.078 * steering + 0.076 * carving + turn * Ke(0.055, 0.122, Le(K(turn) / 0.25));
  const grip = H(line + intent * (1 - 0.65 * car.hand) + 0.17 * angle, -0.295, 0.295);
  // During a slide keep the actual path in sight through countersteer.
  // Fade by total speed, not just forward velocity, as the car rotates.
  const drift = Le((K(angle) - 0.055) / 0.29) * Le((speed - 0.8) / 4.3);
  const slide = H(0.49 * angle + 0.035 * turn + 0.22 * line, -0.415, 0.415);
  const moving = Le((speed - 0.5) / 4.1) * Le((u / pe(speed, 1) + 0.57) / 0.99);
  const aim = Ke(grip * Le((u - 0.2) / 3.55), slide * moving, drift);
  const tracking = Le((K(aim) - 0.018) / 0.19);
  const response = Ke(8.6, 11.6, tracking);
  const reach = H(aim - m.lead.p, -0.17, 0.17);
  m.lead.step(m.lead.p + reach, response, 0.99, h);
  m.yaw.step(car.yaw, 19, 0.95, h);
  m.yawRate.step(rate, 12, 0.92, h);
  m.pitchRoad.step(Ke(yo(slope), grade, 0.44 * roadUse), 12, 0.94, h);
  m.pitch.step(car.pitch, 19, 0.91, h);
  m.roll.step(car.roll, 16, 0.91, h);

  // Seat rail is left of the roll axis and aft of the centre of mass.
  // The sprung body's velocity changes are applied once, not as a camera
  // oscillation. The belt constrains braking and the seat back constrains thrust.
  const accel = H((car.ax - 0.000247 * u * K(u)) / ir, -0.97, 0.78);
  const lateral = H(car.ay / ir, -0.89, 0.89);
  const up = car.heave - 0.23 * car.pitchV - 0.4055 * car.rollV;
  const rise = H(up - m.up, -0.68, 0.68),
    yawStep = H(rate - m.turn, -0.17, 0.17);
  const shockForward = u - m.forward - side * rate * h;
  const shockSide = side - m.side + u * rate * h;
  if (K(shockForward) > 0.16) m.surge.speed += H(shockForward * 0.086, -0.72, 0.54);
  if (K(shockSide) > 0.16) m.sway.speed -= H(shockSide * 0.08, -0.57, 0.57);
  m.surge.speed += 0.14 * yawStep;
  m.sway.speed += 0.097 * yawStep;
  m.isolation.speed -= rise;
  m.up = up;
  m.turn = rate;
  m.forward = u;
  m.side = side;
  m.surge.step(accel * (accel < 0 ? 0.081 : 0.059), 10.8, 0.81, h);
  m.sway.step(-lateral * 0.073, 10.1, 0.83, h);
  m.isolation.step(0, 15.4, 0.86, h);
  if (m.gear !== car.ratio) {
    const shift = pace * (car.shiftSide > 0 ? -0.048 * car.gas : 0.024);
    m.surge.speed += shift;
    m.nod.speed += shift * 0.66;
    m.gear = car.ratio;
  }
  m.nod.step(accel * 0.022, 13.2, 0.79, h);

  // Signed damper velocities preserve the order of the four contacts. Keep
  // only short travel here. Long grades and body movement are handled above.
  const w = car.wheels;
  const fl = w[0].vel - car.heave - w[0].l * car.pitchV - w[0].x * car.rollV;
  const fr = w[1].vel - car.heave - w[1].l * car.pitchV - w[1].x * car.rollV;
  const rl = w[2].vel - car.heave - w[2].l * car.pitchV - w[2].x * car.rollV;
  const rr = w[3].vel - car.heave - w[3].l * car.pitchV - w[3].x * car.rollV;
  const front = 0.69 * fl + 0.31 * fr,
    rear = 0.69 * rl + 0.31 * rr;
  const lift = (0.46 * front + 0.54 * rear) * 0.007 + rise * 0.049;
  m.vertical.step(H(lift, -0.022, 0.022), 43, 0.76, h);
  m.rock.step(H((front - rear) * 0.0037 + rise * 0.021, -0.015, 0.015), 37, 0.76, h);
  m.twist.step(H((fr - fl + rr - rl) * 0.00265, -0.013, 0.013), 33, 0.78, h);
}

// Give the last few centimetres of headroom a soft stop at the seat
// back, side glass and visor. The ordinary driving pose stays linear.
function seatLimit(value, stop, pad) {
  const start = stop - pad;
  return value <= start ? value : start + pad * Math.tanh((value - start) / pad);
}
let stickYaw = 0,
  stickPitch = 0;
function updateDriverLook(step) {
  const oldYaw = qe.yawNow,
    oldTilt = qe.pitNow;
  const keyLook = +jr("KeyX") - jr("KeyZ");
  const analog = mi !== "seat" && qe.id < 0 && (keyLook || stickYaw || stickPitch);
  if (analog) {
    qe.returning = false;
    if (keyLook) {
      // The mirror centres are in local metres. A custom seat or lens should
      // not change which piece of glass we look at.
      const dx = keyLook * 0.936 + 0.4055 - seatPose.right * 0.01;
      const dz = 0.706 - seatPose.forward * 0.01;
      qe.yaw = xo(dx, dz) - (seatPose.yaw * bn) / 180;
      qe.pit =
        xo(-0.145 - seatPose.height * 0.01, Gn(dx, dz) - 0.086) -
        ((seatPose.pitch * bn) / 180 - 0.12) * Ze(qe.yaw);
    } else {
      qe.yaw = stickYaw * 1.52;
      qe.pit = stickPitch * 0.64;
    }
    if (!qe.analog) {
      xb("glanceYaw", oldYaw, 21, 0, true);
      xb("glancePitch", oldTilt, 21, 0, true);
      xb("glanceOverride", qe.override, 21, 0, true);
    }
    qe.until = dt;
    qe.zoom = 1;
  }
  qe.analog = !!analog;
  if (qe.id < 0 && !analog && dt > qe.until) {
    if (!qe.returning) {
      qe.returning = true;
      qe.returnStart = dt;
      qe.returnYaw = oldYaw;
      qe.returnPitch = oldTilt;
      qe.returnZoom = qe.zoomNow;
      qe.returnOverride = qe.override;
      qe.returnTime = 0.25 + 0.245 * H(Gn(oldYaw, oldTilt) / 1.44) + 0.12 * H(qe.zoomNow - 1);
    }
    // Zero velocity and acceleration at both ends of a glance.
    const t = H((dt - qe.returnStart) / qe.returnTime);
    const weight = 1 - t * t * t * (10 + t * (6 * t - 15));
    qe.yawNow = qe.yaw = qe.returnYaw * weight;
    qe.pitNow = qe.pit = qe.returnPitch * weight;
    qe.zoomNow = qe.zoom = 1 + (qe.returnZoom - 1) * weight;
    qe.override = qe.returnOverride * weight;
  } else {
    qe.returning = false;
    qe.yawNow = analog ? xb("glanceYaw", qe.yaw, 21, step) : xt(oldYaw, qe.yaw, step * 24);
    qe.pitNow = analog ? xb("glancePitch", qe.pit, 21, step) : xt(oldTilt, qe.pit, step * 24);
    qe.zoomNow = xt(qe.zoomNow, qe.zoom, step * 11);
    // Blend by the manual input, not by the changing steering angle. A
    // mirror key can always take over smoothly, even in a countersteer.
    const blend = keyLook ? 1 : H(Gn(stickYaw, stickPitch));
    qe.override = analog
      ? xb("glanceOverride", blend, 21, step)
      : xt(qe.override, H(Gn(qe.yawNow / 1.49, qe.pitNow / 0.72)), step * 22);
  }
  return Gn(qe.yawNow - oldYaw, qe.pitNow - oldTilt) / pe(0.001, step);
}
function driverView(step, spring, speed) {
  Mn.updateWorldMatrix(true, false);
  const glanceRate = updateDriverLook(step);
  const scan = qe.yawNow,
    tilt = qe.pitNow;
  const m = v.mount,
    t = v === um ? H(er / hs) : 1;
  const stability = seatPose.stability * 0.01;
  const zoom = 1 / qe.zoomNow;
  const inertia = seatPose.inertia * 0.0135;
  const vibration = seatPose.vibration * 0.01 * zoom;
  const aimPower = seatPose.turnLook * 0.015;
  const aspect = we.aspect,
    portrait = Le((1.5 - aspect) / 0.84);
  const narrow = Ke(1, 0.54, portrait);
  roadFocus = (1 - Le(K(scan) / 0.64)) * (1 - Le(K(tilt) / 0.43));
  const focus = (1 - qe.override) * zoom;
  const yawCorrection = H(m.yaw.read(t) - v.yaw + 0.078 * m.yawRate.read(t), -0.047, 0.047);
  const aim = H(m.lead.read(t) * aimPower, -0.595, 0.595);
  const turning = focus * Le((K(aim) - 0.07) / 0.49);
  const bias = 0.052 * H(aspect / 1.45, 0.42, 1) * (1 - 0.68 * turning);
  const gaze =
    scan + (seatPose.yaw * bn) / 180 + focus * (bias + narrow * aim + yawCorrection * stability);

  // The neck pivots behind the eyes. Seat offsets, G loads and mirror
  // checks all live in car coordinates, including when the car is banked.
  const surge = H(m.surge.read(t) * inertia, -0.069, 0.048);
  const sway = H(m.sway.read(t) * inertia, -0.05, 0.05);
  const heave = H(m.isolation.read(t) * stability, -0.022, 0.022);
  const bump = m.vertical.read(t) * vibration;
  const reach = (0.086 + 0.021 * turning) * Ze(tilt);

  // Reject high-frequency pitch and roll, but let the driver see long
  // slopes. Rotate on the vehicle axes first and on the neck axes last.
  const settled = stability * (2 - stability);
  const supportedPitch = Ke(
    Ke(v.pitch, m.pitch.read(t), settled),
    m.pitchRoad.read(t),
    0.67 * stability
  );
  const supportedRoll = Ke(v.roll, m.roll.read(t), settled) * (1 - 0.73 * stability);
  const pitch =
    v.pitch +
    H(supportedPitch - v.pitch, -0.116, 0.116) +
    m.nod.read(t) * inertia * zoom +
    m.rock.read(t) * vibration;
  const bank =
    v.roll +
    H(supportedRoll - v.roll, -0.154, 0.154) +
    sway * 0.235 * zoom +
    m.twist.read(t) * vibration;
  const lookPitch = ((seatPose.pitch * bn) / 180 - 0.12) * Ze(scan) + tilt + 0.024 * turning;
  we.quaternion.setFromRotationMatrix(hn.matrixWorld);
  we.rotateZ(bank);
  we.rotateX(pitch);
  we.rotateY(-gaze);
  we.rotateX(lookPitch);
  we.rotateZ(-0.041 * aim * focus * narrow * inertia);

  // A fixed focal length at speed keeps distances predictable. Zoom in
  // tangent space, as a change of focal length, rather than scaling degrees.
  const fov = seatPose.driverField + 9 * portrait - 9 * Le((aspect - 1.94) / 0.84);
  const halfHeight = ar((fov * bn) / 360) * zoom;
  we.fov = (360 / bn) * yo(halfHeight);

  // Leave room for the corners of the near plane as well as the eye.
  // In particular, duck below the visor at the top forward seat setting.
  const ceiling = we.near * (j(lookPitch) + halfHeight * Ze(lookPitch));
  const width = halfHeight * aspect;
  const depth = Ze(lookPitch) + K(j(lookPitch)) * halfHeight;
  const headY = seatLimit(
    1.132 +
      seatPose.height / 100 +
      heave +
      bump -
      0.19 * K(surge) -
      0.09 * K(sway) +
      0.055 * j(tilt) -
      0.015 * (1 - Ze(tilt)),
    We(1.245, 1.284 - ceiling),
    0.022
  );
  const top = headY + ceiling;
  const left = we.near * (width * K(Ze(gaze)) + depth * pe(0, -j(gaze)));
  const pillar = H(0.804 - 0.53 * (top - 0.92) - left, 0.465, 0.615);
  const headX = -seatLimit(0.4055 - seatPose.right / 100 - sway - reach * j(gaze), pillar, 0.027);
  const front = we.near * (width * K(j(gaze)) + depth * pe(0, Ze(gaze)));
  const visor = Ke(0.15, 0.089 - We(0.174, front), Le((top - 1.182) / 0.044));
  const back = 0.202 - 0.062 * Le((K(gaze) - 0.55) / 1.07);
  const headZ = seatLimit(
    -seatLimit(-(0.076 - seatPose.forward / 100 + surge + 0.086 - reach * Ze(gaze)), visor, 0.022),
    back,
    0.026
  );
  we.position.set(headX, headY, headZ).applyMatrix4(Mn.matrixWorld);
  const motion = H(0.68 * Le((speed - 1) / 31) + 0.33 * H(K(v.w) / 0.64) + 0.55 * H(glanceRate / 2.1));
  focusMotion = spring("eyeMotion", 15, motion);
}
