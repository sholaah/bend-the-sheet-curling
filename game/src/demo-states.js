// demo-states.js — deterministic rich states for screenshots (?demo=cover|aim|
// sweep|score). Each shows the whole game: L sheet, giant house, both teams,
// brush trail, end/hammer/score. Paused mid-action, real render code only.
window.BEND = window.BEND || {};

BEND.demoTrail = function (endX, endY) {
  var S = BEND.SHEET, trail = [];
  for (var a = 196; a <= 268; a += 4) {
    var rad = a * Math.PI / 180;
    trail.push({ x: S.bend.cx + Math.cos(rad) * S.bend.r, y: S.bend.cy + Math.sin(rad) * S.bend.r });
  }
  var last = trail[trail.length - 1];
  for (var t = 0.15; t <= 1.001; t += 0.15) {
    trail.push({ x: last.x + (endX - last.x) * t, y: last.y + (endY - last.y) * t });
  }
  return trail;
};
BEND.demoStone = function (team, x, y, vx, vy, spin) {
  var s = BEND.makeStone(team, x, y);
  s.vx = vx || 0; s.vy = vy || 0; s.spin = spin || 0;
  s.crossedHog = x > BEND.SHEET.hogX;
  s.hitStone = true;
  return s;
};

BEND.setupDemo = function (G, name) {
  G.demo = name;
  G.skipIdx = 0; G.skip = BEND.SKIPS[0];       // Mara Voss
  G.rinkIdx = 0; G.rink = BEND.RINKS[0];      // Camberdome, Lillehammer
  G.background = BEND.renderBackground(G.rink);
  var m = G.match;
  m.end = 7; m.score = { you: 5, ai: 4 }; m.hammer = 'you';
  m.thrown = { you: 3, ai: 4 };
  G.plan = { next: 'TAKEOUT your shot rock', then: 'roll to the wing · steal the end' };
  G.shotIdx = 0; G.weight = 0.36; G.spin = 0.30; G.sweepPower = 0;
  G.banner = null; G.particles = [];
  var houseStones = [
    BEND.demoStone('you', 946, 290),           // shot rock, near the button
    BEND.demoStone('ai', 1046, 380),
    BEND.demoStone('you', 918, 366),
    BEND.demoStone('ai', 1058, 256),
    BEND.demoStone('ai', 766, 228),            // guard at the bend exit
    BEND.demoStone('you', 806, 426),
  ];
  if (name === 'cover') {
    var slider = BEND.demoStone('you', 648, 282, 330, 38, 0.3);
    m.stones = houseStones.concat([slider]);
    G.movingStone = slider;
    G.trail = BEND.demoTrail(648, 282);
    G.guidePath = [{ x: 648, y: 282 }, { x: 750, y: 294 }, { x: 850, y: 302 }, { x: 938, y: 308 }];
    G.sweepPower = 0.85; G.mode = 'slide';
  } else if (name === 'aim') {
    m.stones = houseStones;
    G.mode = 'aim'; G.aimAngle = -0.045;
  } else if (name === 'sweep') {
    var hard = BEND.demoStone('you', 796, 340, 300, 12, 0.35);
    m.stones = houseStones.concat([hard]);
    G.movingStone = hard;
    G.trail = BEND.demoTrail(796, 340);
    G.guidePath = [{ x: 796, y: 340 }, { x: 880, y: 330 }, { x: 946, y: 318 }];
    G.sweepPower = 1; G.mode = 'slide';
    G.banner = 'HARD! HARD! SWEEP!';
    G.bannerColor = '#3ee08a';
    var rnd = BEND.seeded(99);
    for (var i = 0; i < 70; i++) {
      G.particles.push({ x: 730 + rnd() * 130, y: 284 + rnd() * 110,
                         vx: 0, vy: 0, r: 1.5 + rnd() * 3, life: 0.35 + rnd() * 0.6 });
    }
  } else if (name === 'score') {
    m.thrown = { you: 8, ai: 8 };
    m.score = { you: 7, ai: 4 }; m.hammer = 'ai';
    m.stones = [
      BEND.demoStone('you', 946, 290),
      BEND.demoStone('you', 918, 366),
      BEND.demoStone('ai', 1046, 380),
      BEND.demoStone('ai', 1058, 256),
      BEND.demoStone('you', 806, 426),
      BEND.demoStone('ai', 766, 228),
    ];
    G.counting = [m.stones[0], m.stones[1]];
    G.banner = 'END 7: YOU SCORE 2';
    G.bannerColor = '#ffd94d';
    G.mode = 'endScore';
    G.plan = { next: 'DRAW to the button', then: 'guard the bend exit · hammer in hand' };
  }
};
