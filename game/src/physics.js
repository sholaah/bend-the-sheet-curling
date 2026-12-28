// Sheet geometry and stone physics for the L-shaped sheet.
//
// The sheet is a union of two lanes: a vertical delivery lane (hack at the bottom) and a
// horizontal arm (house around the corner). The corner ice is cambered like a bobsled
// bank: inside the bend zone a stone carves around the bend centre, and how hard it carves
// depends on its spin and on sweeping. Too little spin and it sails into the outer boards;
// too much and it dives at the inner corner. That is the whole game.
export const SHEET = {
  laneLeft: 210, laneRight: 510, laneBottom: 940, // vertical lane
  armTop: 240, armBottom: 540, armRight: 1500,    // horizontal arm
  hack: { x: 360, y: 892 },
  house: { x: 1220, y: 390 },
  rings: [148, 98, 58, 26],
  bendCentre: { x: 620, y: 650 }, bendRadius: 260,
  hogY: 700,              // delivery hog line across the vertical lane
  backX: 1420,            // back line behind the house
  stoneR: 24,
};
const BASE_FRICTION = 80;      // px/s^2 of deceleration on neutral ice
const CURL_ACCEL = 6.2;        // px/s^2 per unit of spin at low speed
const REST_SPEED = 7;          // below this a stone is at rest

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, moving: false, out: false, touched: false, trail: [] };
}
export function stoneSpeed(s) { return Math.hypot(s.vx, s.vy); }
export function distToHouse(s) { return Math.hypot(s.x - SHEET.house.x, s.y - SHEET.house.y); }

// Is the stone inside the cambered bend zone (the quarter annulus around the bend centre)?
function inBend(s) {
  const dx = s.x - SHEET.bendCentre.x, dy = s.y - SHEET.bendCentre.y;
  const d = Math.hypot(dx, dy);
  return d > 130 && d < 420 && dx < 34 && dy < 34;
}

// Advance every stone by dt seconds. `sweep` is 0..1 sweeping intensity applied to the
// delivered stone. Returns events: {type:'clack'|'board', strength} for sound and juice.
export function stepStones(stones, delivered, sweep, rink, dt) {
  const events = [];
  const sub = Math.max(1, Math.round(dt / (1 / 240)));
  const h = dt / sub;
  for (let i = 0; i < sub; i++) {
    for (const s of stones) {
      if (s.out || !s.moving) continue;
      const speed = stoneSpeed(s);
      if (speed < REST_SPEED) { s.vx = 0; s.vy = 0; s.moving = false; continue; }
      const hx = s.vx / speed, hy = s.vy / speed;
      const sweeping = s === delivered ? sweep : 0;
      // Friction: sweeping melts a film and stretches the slide.
      const friction = BASE_FRICTION * rink.ice * (1 - 0.26 * sweeping);
      let ax = -hx * friction, ay = -hy * friction;
      // Curl: lateral acceleration to the right of travel for positive spin, growing as
      // the stone slows (that late bend is real curling), stronger while sweeping.
      const late = Math.min(1.15, Math.max(0.22, 1.25 - speed / 620));
      const curl = s.spin * CURL_ACCEL * rink.curl * late * (1 + 0.9 * sweeping);
      ax += -hy * curl; ay += hx * curl;
      // The bank: centripetal carve toward the bend centre. Spin and sweeping decide
      // whether the stone rides the bend, clips the inner corner, or hits the boards.
      if (inBend(s)) {
        const dx = SHEET.bendCentre.x - s.x, dy = SHEET.bendCentre.y - s.y;
        const d = Math.max(60, Math.hypot(dx, dy));
        const carve = 0.68 + 0.13 * s.spin + 0.10 * sweeping;
        const a = (speed * speed / SHEET.bendRadius) * carve * rink.bank;
        ax += (dx / d) * a; ay += (dy / d) * a;
      }
      s.vx += ax * h; s.vy += ay * h;
      s.x += s.vx * h; s.y += s.vy * h;
      collideBoards(s, rink, events);
    }
    collideStones(stones, events);
  }
  return events;
}

// Boards are the boundary of the L: outer walls plus the two inner-corner walls.
function collideBoards(s, rink, events) {
  const r = SHEET.stoneR, b = rink.board;
  const hit = (nx, ny) => {
    const vn = s.vx * nx + s.vy * ny;
    if (vn < 0) {
      s.vx -= (1 + b) * vn * nx; s.vy -= (1 + b) * vn * ny;
      s.vx *= 0.86; s.vy *= 0.86; s.spin *= 0.6;
      events.push({ type: 'board', strength: Math.min(1, -vn / 420), x: s.x, y: s.y });
    }
  };
  if (s.x < SHEET.laneLeft + r) { s.x = SHEET.laneLeft + r; hit(1, 0); }
  if (s.y < SHEET.armTop + r) { s.y = SHEET.armTop + r; hit(0, 1); }
  if (s.y > SHEET.laneBottom - r && s.x < SHEET.laneRight) { s.y = SHEET.laneBottom - r; hit(0, -1); }
  if (s.x > SHEET.armRight - r && s.y < SHEET.armBottom) { s.x = SHEET.armRight - r; hit(-1, 0); }
  // Inner corner: right wall of the delivery lane below the arm, floor of the arm.
  if (s.y > SHEET.armBottom - r && s.x > SHEET.laneRight - r && s.x < SHEET.laneRight + 90 && s.vy > 0 && s.y < SHEET.armBottom + 60) {
    // Only when approaching from inside the lane/arm, not sliding along the floor.
    if (s.x < SHEET.laneRight + r && s.y > SHEET.armBottom) { s.x = SHEET.laneRight - r; hit(-1, 0); }
  }
  if (s.x > SHEET.laneRight && s.y > SHEET.armBottom - r && s.y < SHEET.armBottom + 90) {
    s.y = SHEET.armBottom - r; hit(0, -1);
  }
}

// Equal-mass elastic collisions: takeouts, hit-and-rolls and freezes all fall out of this.
function collideStones(stones, events) {
  const minD = SHEET.stoneR * 2;
  for (let i = 0; i < stones.length; i++) {
    const a = stones[i]; if (a.out) continue;
    for (let j = i + 1; j < stones.length; j++) {
      const c = stones[j]; if (c.out) continue;
      const dx = c.x - a.x, dy = c.y - a.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= minD * minD || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
      const overlap = (minD - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      c.x += nx * overlap; c.y += ny * overlap;
      const rel = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
      if (rel <= 0) continue;
      const rest = 0.94;
      const impulse = rel * (1 + rest) / 2;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      c.vx += impulse * nx; c.vy += impulse * ny;
      a.moving = stoneSpeed(a) >= REST_SPEED; c.moving = stoneSpeed(c) >= REST_SPEED;
      a.touched = c.touched = true;
      // A struck stone inherits a whisper of the striker's spin.
      c.spin = Math.max(-3, Math.min(3, c.spin + a.spin * 0.18));
      events.push({ type: 'clack', strength: Math.min(1, rel / 380), x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 });
    }
  }
}

// Hog-line and back-line judgement once everything rests: a delivered stone that never
// crossed the hog line untouched, or finished beyond the back line, leaves play. Stones
// knocked out past the back line or into the boards' dead zone also leave.
export function judgeRestingStones(stones, delivered) {
  for (const s of stones) {
    if (s.out || s.moving) continue;
    const shortOfHog = s.x < SHEET.laneRight && s.y > SHEET.hogY;
    const beyondBack = s.x > SHEET.backX + SHEET.stoneR;
    if (beyondBack) s.out = true;
    else if (s === delivered && shortOfHog && !s.touched) s.out = true;
    else if (s !== delivered && shortOfHog && s.y > SHEET.hogY + 90) s.out = true;
  }
}

// Simulate one delivery from the hack without touching live state. Used for the player's
// aim guide, the AI's shot search, and headless tests. Returns the path and final stones.
export function simulateDelivery(stones, team, angleDeg, power, spin, sweepPlan, rink) {
  const sim = stones.filter(s => !s.out).map(s => ({ ...s, trail: [] }));
  const rad = angleDeg * Math.PI / 180;
  const shot = makeStone(team, SHEET.hack.x, SHEET.hack.y);
  shot.vx = Math.sin(rad) * power; shot.vy = -Math.cos(rad) * power;
  shot.spin = spin; shot.moving = true;
  sim.push(shot);
  const path = [{ x: shot.x, y: shot.y }];
  let t = 0, clacks = 0;
  while (t < 14 && sim.some(s => s.moving)) {
    const sweep = typeof sweepPlan === 'function' ? sweepPlan(t, shot) : (sweepPlan || 0);
    const ev = stepStones(sim, shot, sweep, rink, 1 / 60);
    clacks += ev.filter(e => e.type === 'clack').length;
    t += 1 / 60;
    if (path.length === 0 || Math.hypot(shot.x - path[path.length - 1].x, shot.y - path[path.length - 1].y) > 26) {
      path.push({ x: shot.x, y: shot.y });
    }
  }
  judgeRestingStones(sim, shot);
  return { path, stones: sim, shot, seconds: t, clacks };
}

// Weight 0..100 on the meter maps to launch speed. 62 is a draw to the button on
// neutral ice; 80 is takeout weight; 100 is a wrecking ball.
export function weightToPower(weight) { return 200 + weight * 4.0; }
