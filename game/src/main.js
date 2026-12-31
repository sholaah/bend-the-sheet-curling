// main.js — game state, input and the match loop: title pickers, aim with the
// mouse, W/S weight, A/D spin, SPACE throw then hold/wiggle to sweep, the AI
// skip announcing NEXT/THEN before it throws, ends, hammer and extra ends.
window.BEND = window.BEND || {};

var G = {
  mode: 'title', demo: null, time: 0, paused: false, help: false,
  match: BEND.newMatch(), skipIdx: 0, rinkIdx: 0,
  skip: BEND.SKIPS[0], rink: BEND.RINKS[0], background: null,
  shotIdx: 0, weight: 0.36, spin: 0.30, aimAngle: -0.045,
  sweepPower: 0, movingStone: null, trail: [], guidePath: null,
  plan: null, banner: null, bannerColor: null, counting: [],
  particles: [], keys: {}, mouse: { x: 640, y: 300, wiggle: 0 },
  aiTimer: 0, aiDelivery: null, settleTimer: 0, endTimer: 0,
  guideCache: '', bannerTimer: 0,
};

function setBanner(text, color, seconds) {
  G.banner = text; G.bannerColor = color || '#ffd94d';
  G.bannerTimer = seconds || 2.4;
}
function applyShotPreset(i) {
  G.shotIdx = i;
  G.weight = BEND.SHOTS[i].weight;
  G.spin = BEND.SHOTS[i].spin;
}
function refreshRink() {
  G.rink = BEND.RINKS[G.rinkIdx];
  G.background = BEND.renderBackground(G.rink);
}
function startMatch() {
  G.match = BEND.newMatch();
  G.counting = []; G.trail = []; G.movingStone = null;
  applyShotPreset(0);
  setBanner(BEND.endLabel(G.match) + ' — ' + (G.match.hammer === 'you' ? 'YOU HAVE HAMMER' : G.skip.name.toUpperCase() + ' HAS HAMMER'), '#ffd94d', 2.2);
  beginTurn();
}
function beginTurn() {
  var m = G.match;
  G.trail = []; G.movingStone = null; G.sweepPower = 0; G.counting = [];
  if (BEND.endComplete(m)) { beginEndScore(); return; }
  G.plan = BEND.planNextThen(m, G.skip);
  if (BEND.turnTeam(m) === 'ai') {
    G.mode = 'aiThink';
    G.aiTimer = 1.15;
    G.aiDelivery = BEND.chooseAiDelivery(m, G.rink, G.skip);
  } else {
    G.mode = 'aim';
    G.guideCache = '';
  }
}
function beginEndScore() {
  var result = BEND.scoreEnd(G.match.stones);
  G.counting = result.counting;
  G.mode = 'endScore';
  G.endTimer = 2.8;
  if (!result.team) setBanner(BEND.endLabel(G.match) + ': BLANK END — HAMMER STAYS', '#8fd0ff', 2.8);
  else if (result.team === 'you') { setBanner(BEND.endLabel(G.match) + ': YOU SCORE ' + result.points, '#3ee08a', 2.8); BEND.Audio.crowd(result.points >= 3); }
  else { setBanner(BEND.endLabel(G.match) + ': ' + G.skip.name.toUpperCase() + ' SCORES ' + result.points, '#ff5a4d', 2.8); BEND.Audio.crowd(false); }
}
function throwStone(team, angle, weight, spin) {
  var stone = BEND.makeStone(team, BEND.SHEET.hack.x, BEND.SHEET.hack.y);
  var v = BEND.deliveryVelocity(angle, weight);
  stone.vx = v.vx; stone.vy = v.vy; stone.spin = spin;
  G.match.stones.push(stone);
  G.match.thrown[team] += 1;
  G.movingStone = stone;
  G.trail = [{ x: stone.x, y: stone.y }];
  G.guidePath = null;
  G.mode = 'slide';
  BEND.Audio.ensure(); BEND.Audio.release();
}
function settleDelivery() {
  var removed = BEND.applyLineRemovals(G.match.stones);
  if (removed.length) {
    var back = removed.some(function (s) { return s.x > BEND.SHEET.backX; });
    setBanner(back ? 'PAST THE BACK LINE — PULLED' : 'SHORT OF THE HOG LINE — PULLED', '#ff9d2e', 1.8);
  }
  G.movingStone = null;
  G.sweepPower = 0;
  BEND.Audio.setRumble(0); BEND.Audio.setBrush(0);
  G.mode = 'settle';
  G.settleTimer = 0.75;
}
function spawnSpray(x, y, n, spread) {
  for (var i = 0; i < n; i++) {
    var a = Math.random() * 6.28, sp = 30 + Math.random() * spread;
    G.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
                       r: 1.4 + Math.random() * 2.6, life: 0.5 + Math.random() * 0.5 });
  }
}

function update(dt) {
  G.time += dt;
  if (G.bannerTimer > 0) { G.bannerTimer -= dt; if (G.bannerTimer <= 0 && !G.demo) G.banner = null; }
  G.particles = G.particles.filter(function (p) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.4;
    return p.life > 0;
  });
  if (G.demo || G.paused || G.help) return;
  if (G.mode === 'aim') {
    if (G.keys['w']) G.weight = Math.min(1, G.weight + dt * 0.45);
    if (G.keys['s']) G.weight = Math.max(0.05, G.weight - dt * 0.45);
    if (G.keys['a']) G.spin = Math.max(-1, G.spin - dt * 1.6);
    if (G.keys['d']) G.spin = Math.min(1, G.spin + dt * 1.6);
  } else if (G.mode === 'aiThink') {
    G.aiTimer -= dt;
    if (G.aiTimer <= 0) {
      var d = G.aiDelivery;
      G.sweepPower = d.sweep;
      throwStone('ai', d.angle, d.weight, d.spin);
    }
  } else if (G.mode === 'slide') {
    var moving = G.movingStone;
    if (moving && moving.team === 'you') {
      var target = (G.keys[' '] ? 0.75 : 0) + Math.min(0.45, G.mouse.wiggle);
      G.sweepPower += (Math.min(1, target) - G.sweepPower) * Math.min(1, dt * 7);
    }
    G.mouse.wiggle = Math.max(0, G.mouse.wiggle - dt * 1.8);
    var sweepTeam = moving ? moving.team : 'you';
    var impacts = BEND.stepStones(G.match.stones, G.rink, dt, G.sweepPower, sweepTeam);
    impacts.forEach(function (im) {
      if (im.board) BEND.Audio.thud(im.power); else BEND.Audio.clack(im.power);
      spawnSpray(im.x, im.y, Math.round(4 + im.power * 14), 90);
    });
    if (moving && BEND.speedOf(moving) > 25) {
      var last = G.trail[G.trail.length - 1];
      if (!last || Math.hypot(moving.x - last.x, moving.y - last.y) > 7) {
        G.trail.push({ x: moving.x, y: moving.y });
      }
      if (G.sweepPower > 0.3) spawnSpray(moving.x, moving.y, 2, 60);
      BEND.Audio.setRumble(BEND.speedOf(moving) / 2600);
      BEND.Audio.setBrush(G.sweepPower * 0.13);
    }
    if (BEND.allStopped(G.match.stones)) settleDelivery();
  } else if (G.mode === 'settle') {
    G.settleTimer -= dt;
    if (G.settleTimer <= 0) beginTurn();
  } else if (G.mode === 'endScore') {
    G.endTimer -= dt;
    if (G.endTimer <= 0) {
      BEND.finishEnd(G.match);
      if (G.match.over) { G.mode = 'over'; BEND.Audio.crowd(G.match.winner === 'you'); }
      else {
        setBanner(BEND.endLabel(G.match) + ' — HAMMER: ' +
          (G.match.hammer === 'you' ? 'YOU' : G.skip.name.toUpperCase()), '#ffd94d', 2.0);
        beginTurn();
      }
    }
  }
}

function aimGuidePath() {
  var key = [G.aimAngle, G.weight, G.spin].map(function (v) { return v.toFixed(3); }).join('/');
  if (key !== G.guideCache) {
    G.guideCache = key;
    G.guidePath = BEND.simulateDelivery(G.match.stones, G.rink, 'you',
      G.aimAngle, G.weight, G.spin, 0).path;
  }
  return G.guidePath;
}

function render(ctx) {
  BEND.uiRects = [];
  ctx.drawImage(G.background, 0, 0);
  var m = G.match;
  if (G.mode !== 'title') {
    BEND.drawBrushTrail(ctx, G.trail);
    if (G.mode === 'aim') BEND.drawGuide(ctx, aimGuidePath(), 'you', G.time);
    else if (G.guidePath) BEND.drawGuide(ctx, G.guidePath, 'you', G.time);
    var shot = BEND.shotRock(m.stones);
    m.stones.forEach(function (s) {
      if (s.dead) return;
      BEND.drawStone(ctx, s, {
        shot: shot && shot.stone === s && G.mode !== 'slide',
        counting: G.counting.indexOf(s) >= 0,
        time: G.time,
      });
    });
    if (G.mode === 'aim') {
      var ready = BEND.makeStone('you', BEND.SHEET.hack.x, BEND.SHEET.hack.y);
      ready.spin = G.spin;
      BEND.drawStone(ctx, ready, { time: G.time });
    }
    if (G.movingStone && !G.movingStone.dead && BEND.speedOf(G.movingStone) > 18) {
      BEND.drawSweepPair(ctx, G.movingStone, G.time, Math.max(0.25, G.sweepPower));
    }
    BEND.drawSpray(ctx, G.particles);
    BEND.drawPlanPill(ctx, G);
    BEND.drawTopBar(ctx, G);
    BEND.drawBottomBar(ctx, G);
    BEND.drawBanner(ctx, G);
    if (G.mode === 'over') BEND.drawMatchOver(ctx, G);
  } else {
    // Title: house and stones stay visible beside the panel.
    m.stones.forEach(function (s) { BEND.drawStone(ctx, s, { time: G.time }); });
    BEND.drawTitle(ctx, G);
  }
  if (G.help) BEND.drawHelp(ctx);
  if (G.paused) BEND.drawPaused(ctx);
}

function handleUiClick(id) {
  BEND.Audio.ensure();
  if (id === 'skipPrev') { G.skipIdx = (G.skipIdx + BEND.SKIPS.length - 1) % BEND.SKIPS.length; G.skip = BEND.SKIPS[G.skipIdx]; }
  else if (id === 'skipNext') { G.skipIdx = (G.skipIdx + 1) % BEND.SKIPS.length; G.skip = BEND.SKIPS[G.skipIdx]; }
  else if (id === 'rinkPrev') { G.rinkIdx = (G.rinkIdx + BEND.RINKS.length - 1) % BEND.RINKS.length; refreshRink(); }
  else if (id === 'rinkNext') { G.rinkIdx = (G.rinkIdx + 1) % BEND.RINKS.length; refreshRink(); }
  else if (id === 'start' || id === 'again') startMatch();
  else if (id.indexOf('shot') === 0) applyShotPreset(Number(id.slice(4)));
}

function initGame() {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  refreshRink();
  // Decorative house stones behind the title panel.
  G.match.stones = [
    BEND.demoStone('you', 946, 290), BEND.demoStone('ai', 1046, 380),
    BEND.demoStone('you', 918, 366), BEND.demoStone('ai', 766, 228),
  ];
  var demo = new URLSearchParams(window.location.search).get('demo');
  if (demo) BEND.setupDemo(G, demo);

  function toGame(e) {
    var rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * 1280 / rect.width,
             y: (e.clientY - rect.top) * 800 / rect.height };
  }
  canvas.addEventListener('mousemove', function (e) {
    var p = toGame(e);
    G.mouse.wiggle = Math.min(0.6, G.mouse.wiggle + Math.abs(p.x - G.mouse.x) / 900);
    G.mouse.x = p.x; G.mouse.y = p.y;
    if (G.mode === 'aim' && !G.demo) {
      var hack = BEND.SHEET.hack;
      G.aimAngle = Math.max(-0.35, Math.min(0.35, Math.atan2(p.x - hack.x, hack.y - p.y)));
    }
  });
  canvas.addEventListener('mousedown', function (e) {
    var p = toGame(e);
    BEND.Audio.ensure();
    for (var i = 0; i < BEND.uiRects.length; i++) {
      var r = BEND.uiRects[i];
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        handleUiClick(r.id); return;
      }
    }
    if (G.mode === 'aim' && !G.demo && p.y < 714) {
      throwStone('you', G.aimAngle, G.weight, G.spin);
    }
  });
  window.addEventListener('keydown', function (e) {
    var key = e.key.toLowerCase();
    G.keys[key] = true;
    if (key === ' ') e.preventDefault();
    BEND.Audio.ensure();
    if (key === 'h') G.help = !G.help;
    else if (key === 'p') G.paused = !G.paused;
    else if (key === 'm') BEND.Audio.toggleMute();
    else if (key >= '1' && key <= '8' && G.mode === 'aim') applyShotPreset(Number(key) - 1);
    else if (key === 'enter' && G.mode === 'title') startMatch();
    else if (key === ' ' && G.mode === 'aim' && !G.demo && !e.repeat) {
      throwStone('you', G.aimAngle, G.weight, G.spin);
    }
  });
  window.addEventListener('keyup', function (e) { G.keys[e.key.toLowerCase()] = false; });

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render(ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // Debug/playtest hook: lets a headless driver throw and inspect the match.
  window.__bend = {
    G: G, BEND: BEND,
    throwNow: function (angle, weight, spin) {
      if (G.mode === 'title') startMatch();
      G.mode = 'aim';
      throwStone('you', angle == null ? G.aimAngle : angle,
        weight == null ? G.weight : weight, spin == null ? G.spin : spin);
    },
    counts: function () {
      return { ends: BEND.TOTAL_ENDS, skips: BEND.SKIPS.length,
               rinks: BEND.RINKS.length, shots: BEND.SHOTS.length };
    },
  };
}
document.addEventListener('DOMContentLoaded', initGame);
