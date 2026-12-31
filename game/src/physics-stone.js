// physics-stone.js — sheet geometry and stone physics on the L-shaped sheet.
// Deliver up the vertical lane, the cambered corner (bank) turns the stone 90
// degrees, spin curls it, sweeping stretches and bends it, boards bounce it.
window.BEND = window.BEND || {};

// The L: vertical lane x 70..430, horizontal lane y 120..560, house far right.
BEND.SHEET = {
  W: 1280, H: 800,
  poly: [[70, 722], [430, 722], [430, 534], [1210, 534], [1210, 94], [70, 94]],
  hack: { x: 240, y: 674 },
  house: { x: 972, y: 314, r: 202 },
  bend: { cx: 540, cy: 604, r: 300 },   // camber arc centre / ideal radius
  hogX: 618,                            // must cross fully or the stone is pulled
  backX: 1182,                          // fully past this and the stone is pulled
  stoneR: 23,
};
BEND.TEAM = {
  you: { name: 'YOU', main: '#e8262d', dark: '#8f0f16', light: '#ff7a6e' },
  ai:  { name: 'AI',  main: '#ffc400', dark: '#9a6b00', light: '#ffe27a' },
};

BEND.makeStone = function (team, x, y) {
  return { team: team, x: x, y: y, vx: 0, vy: 0, spin: 0, dead: false,
           hitStone: false, crossedHog: x > BEND.SHEET.hogX, angle: Math.random() * 6.28 };
};
BEND.speedOf = function (s) { return Math.hypot(s.vx, s.vy); };

// Delivery: angle 0 = straight up the lane, positive = lean right. Weight 0..1.
BEND.deliveryVelocity = function (angle, weight) {
  var speed = 285 + 515 * weight;
  return { vx: Math.sin(angle) * speed, vy: -Math.cos(angle) * speed, speed: speed };
};

// One physics step for every live stone. sweep = 0..1 sweeping effort on the
// moving stone of sweepTeam. Returns list of impact events {x,y,power}.
BEND.stepStones = function (stones, rink, dt, sweep, sweepTeam) {
  var S = BEND.SHEET, impacts = [];
  var sub = 4, h = dt / sub;
  for (var k = 0; k < sub; k++) {
    for (var i = 0; i < stones.length; i++) {
      var s = stones[i];
      if (s.dead) continue;
      var sp = BEND.speedOf(s);
      if (sp < 0.01) { s.vx = 0; s.vy = 0; continue; }
      var ux = s.vx / sp, uy = s.vy / sp;
      var sweeping = sweep > 0 && s.team === sweepTeam && sp > 30;
      // Ice friction; sweeping melts a film and stretches the slide.
      var fric = 122 * rink.ice * (sweeping ? 1 - 0.52 * sweep : 1);
      // Curl: spin bends the stone sideways, harder as it slows; sweeping bends more.
      var curl = s.spin * 21 * rink.curl * (sweeping ? 1 + 1.1 * sweep : 1) * (0.55 + 160 / (sp + 160));
      var ax = -uy * curl - ux * fric;
      var ay = ux * curl - uy * fric;
      // The banked corner: camber force toward the arc centre turns the stone
      // through the 90-degree bend, plus a spring toward the ideal riding radius.
      var dx = s.x - S.bend.cx, dy = s.y - S.bend.cy;
      var dist = Math.hypot(dx, dy);
      var ang = Math.atan2(dy, dx) * 180 / Math.PI; if (ang < 0) ang += 360;
      var tx = -Math.sin(Math.atan2(dy, dx)), ty = Math.cos(Math.atan2(dy, dx));
      if (dist > 110 && dist < 500 && ang > 176 && ang < 274 && s.x < 600 && s.y > 150 &&
          ux * tx + uy * ty > 0.25) {
        var vt = s.vx * tx + s.vy * ty;
        var camber = (vt * vt / Math.max(dist, 90)) * rink.bank + (dist - S.bend.r) * 2.6;
        ax += -dx / dist * camber;
        ay += -dy / dist * camber;
      }
      s.vx += ax * h; s.vy += ay * h;
      var sp2 = BEND.speedOf(s);
      if (sp2 < 6 && fric > 40) { s.vx = 0; s.vy = 0; }
      s.x += s.vx * h; s.y += s.vy * h;
      s.angle += s.spin * h * 1.6;
      if (s.x - S.stoneR > S.hogX) s.crossedHog = true;
      BEND.bounceBoards(s, rink, impacts);
    }
    BEND.collideStones(stones, impacts);
  }
  return impacts;
};

// Boards: the six walls of the L polygon. Reflect with the rink's bounce,
// scrub tangential speed, and thud. Errors get punished, not forgiven.
BEND.bounceBoards = function (s, rink, impacts) {
  var poly = BEND.SHEET.poly, r = BEND.SHEET.stoneR;
  for (var i = 0; i < poly.length; i++) {
    var a = poly[i], b = poly[(i + 1) % poly.length];
    var ex = b[0] - a[0], ey = b[1] - a[1];
    var len2 = ex * ex + ey * ey;
    var t = Math.max(0, Math.min(1, ((s.x - a[0]) * ex + (s.y - a[1]) * ey) / len2));
    var px = a[0] + ex * t, py = a[1] + ey * t;
    var dx = s.x - px, dy = s.y - py;
    var d = Math.hypot(dx, dy);
    if (d >= r || d === 0) continue;
    // Only push back if the stone centre is still inside the sheet side.
    var nx = dx / d, ny = dy / d;
    if (!BEND.pointInSheet(px + nx * 2, py + ny * 2)) { nx = -nx; ny = -ny; }
    s.x = px + nx * r; s.y = py + ny * r;
    var vn = s.vx * nx + s.vy * ny;
    if (vn < 0) {
      var txv = s.vx - vn * nx, tyv = s.vy - vn * ny;
      s.vx = txv * 0.82 - vn * rink.bounce * nx;
      s.vy = tyv * 0.82 - vn * rink.bounce * ny;
      if (-vn > 60) impacts.push({ x: px, y: py, power: Math.min(1, -vn / 520), board: true });
    }
  }
};
BEND.pointInSheet = function (x, y) {
  var poly = BEND.SHEET.poly, inside = false;
  for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

// Stone-on-stone: equal mass, near-elastic, slight tangential scrub. This is
// where takeouts, hit-and-rolls, freezes, raises and wicks actually happen.
BEND.collideStones = function (stones, impacts) {
  var r = BEND.SHEET.stoneR, minD = r * 2;
  for (var i = 0; i < stones.length; i++) {
    for (var j = i + 1; j < stones.length; j++) {
      var a = stones[i], b = stones[j];
      if (a.dead || b.dead) continue;
      var dx = b.x - a.x, dy = b.y - a.y;
      var d = Math.hypot(dx, dy);
      if (d >= minD || d === 0) continue;
      var nx = dx / d, ny = dy / d, overlap = (minD - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      var rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rvn >= 0) continue;
      var rest = 0.94, impulse = -(1 + rest) * rvn / 2;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      a.hitStone = true; b.hitStone = true;
      b.spin = a.spin * 0.35; a.spin *= 0.55;
      impacts.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
                     power: Math.min(1, -rvn / 480), board: false });
    }
  }
};

BEND.allStopped = function (stones) {
  return stones.every(function (s) { return s.dead || BEND.speedOf(s) < 1; });
};

// Run a whole delivery on cloned stones (AI search + aim guide). Returns clones.
BEND.simulateDelivery = function (stones, rink, team, angle, weight, spin, sweep) {
  var clones = stones.filter(function (s) { return !s.dead; }).map(function (s) {
    var c = BEND.makeStone(s.team, s.x, s.y);
    c.vx = s.vx; c.vy = s.vy; c.spin = s.spin; c.crossedHog = s.crossedHog;
    return c;
  });
  var thrown = BEND.makeStone(team, BEND.SHEET.hack.x, BEND.SHEET.hack.y);
  var v = BEND.deliveryVelocity(angle, weight);
  thrown.vx = v.vx; thrown.vy = v.vy; thrown.spin = spin;
  clones.push(thrown);
  var path = [{ x: thrown.x, y: thrown.y }];
  for (var t = 0; t < 14; t += 1 / 60) {
    BEND.stepStones(clones, rink, 1 / 60, sweep || 0, team);
    if (t % 0.12 < 1 / 60) path.push({ x: thrown.x, y: thrown.y });
    if (BEND.allStopped(clones)) break;
  }
  return { stones: clones, thrown: thrown, path: path };
};
