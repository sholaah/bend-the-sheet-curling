// BEND THE SHEET — game loop and state machine. Title/select, aiming with a simulated
// guide line, delivery, sweeping, AI turns, end scoring and match result.
import { SKIPS } from './data-skips.js';
import { RINKS } from './data-rinks.js';
import { SHOT_CALLS } from './data-shots.js';
import { SHEET, makeStone, stepStones, judgeRestingStones, simulateDelivery, weightToPower, stoneSpeed } from './physics.js';
import { newMatch, teamToThrow, endComplete, closeEnd, startNextEnd, shotStone, countingStones, YOU, SKIP } from './match.js';
import { planAiShot, chooseAiDelivery } from './ai-skip.js';
import { drawArena, drawSheet, drawStone, drawBrushTrail, drawSweepers, drawAimPath, TEAM_COLOURS } from './render-sheet.js';
import { drawBanner, drawFooter, drawScorePanel, drawShotControls } from './render-hud.js';
import { drawTitle, drawEndRecap, drawMatchResult, drawHelp, drawPaused } from './render-screens.js';
import { demoState } from './demo-states.js';
import { makeRng } from './rng.js';
import { initAudio, setSlideAudio, clack, boardThud, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const demoName = params.get('demo');

let screen = 'title';               // title | match
let sel = { skip: 0, rink: 0 };
let m = demoState('cover');         // backdrop / demo / live match
let rng = makeRng(20261228);
let help = false, paused = false;
let aiTimer = 0, aiDelivery = null;
let keys = new Set(), mouse = { x: 360, y: 400, down: false, wiggle: 0, lastX: 0, lastY: 0 };
let previewCache = { key: '', path: [], ghost: null };
let time = 0, lastTs = 0;

if (demoName) {
  document.body.classList.add('demo');
  const demo = demoState(demoName);
  if (demo) { m = demo; screen = 'match'; }
}

function startMatch() {
  m = newMatch(SKIPS[sel.skip], RINKS[sel.rink], 20261228 + sel.skip * 131 + sel.rink * 17);
  rng = makeRng(m.seed);
  screen = 'match';
  m.message = `First end: ${m.skip.name} leads off, you hold the hammer.`;
  beginTurn();
}

// Where the current shot call wants the stone to finish (aim-assist target).
function callTarget(callId) {
  const opp = countingStones(m.stones).filter(s => s.team === SKIP);
  const ownGuard = m.stones.filter(s => !s.out && s.team === YOU && s.x > 780 && s.x < 1080)
    .sort((a, b) => b.x - a.x)[0];
  switch (callId) {
    case 'guard': return { x: 950, y: SHEET.house.y - 6 };
    case 'takeout': case 'hitroll': return opp[0] ? { x: opp[0].x, y: opp[0].y } : { ...SHEET.house };
    case 'freeze': return opp[0] ? { x: opp[0].x - 52, y: opp[0].y } : { ...SHEET.house };
    case 'raise': return ownGuard ? { x: ownGuard.x, y: ownGuard.y } : { ...SHEET.house };
    default: return { ...SHEET.house };
  }
}
// Picking a call sets suggested weight/spin and searches for the aim line that the
// simulation says finishes nearest the call's target. The player can override all of it.
function applyCall(callId) {
  const call = SHOT_CALLS.find(c => c.id === callId);
  m.callId = callId; m.weight = call.weight; m.spin = call.spin;
  const target = callTarget(callId);
  let best = null;
  for (let angle = -9; angle <= 9; angle += 1.5) {
    const sim = simulateDelivery(m.stones, YOU, angle, weightToPower(m.weight), m.spin, 0.35, m.rink);
    const cost = sim.shot.out ? 1500 : Math.hypot(sim.shot.x - target.x, sim.shot.y - target.y);
    if (!best || cost < best.cost) best = { angle, cost };
  }
  m.aimDeg = best.angle;
  previewCache.key = '';
}

function beginTurn() {
  previewCache.key = '';
  if (endComplete(m)) { closeEnd(m); setSlideAudio(0, 0); return; }
  const team = teamToThrow(m);
  if (team === SKIP) {
    m.phase = 'ai-thinking'; aiTimer = 1.15; aiDelivery = null;
    m.message = `${m.skip.name} is reading the bend…`;
  } else {
    m.phase = 'aim';
    if (!m.aiPlan) planAiShot(m, rng);
    applyCall(m.callId);
    m.message = m.thrown[YOU] === 7 && m.hammer === YOU
      ? 'Last stone of the end — the hammer is yours. Make it count.'
      : 'Your stone: aim, weight, spin — then ride the bend.';
  }
}

function throwStone(team, angleDeg, weight, spin) {
  const stone = makeStone(team, SHEET.hack.x, SHEET.hack.y);
  const rad = angleDeg * Math.PI / 180;
  const power = weightToPower(weight);
  stone.vx = Math.sin(rad) * power;
  stone.vy = -Math.cos(rad) * power;
  stone.spin = spin; stone.moving = true; stone.handleAngle = 0.6;
  m.stones.push(stone);
  m.delivered = stone;
  m.thrown[team] += 1;
  m.phase = 'sliding';
  m.sweep = 0;
}

function finishStone() {
  judgeRestingStones(m.stones, m.delivered);
  setSlideAudio(0, 0);
  const shot = shotStone(m.stones);
  const counting = countingStones(m.stones);
  if (m.delivered.out) m.message = 'That one comes off — hog line / back line.';
  else if (shot) {
    const who = shot.team === YOU ? 'You sit shot stone' : `${m.skip.name.split(' ')[0]} sits shot stone`;
    m.message = `${who} (${counting.length} counting).`;
  } else m.message = 'Nothing counting yet — the house is open.';
  m.delivered = null; m.sweep = 0; m.aiPlan = null;
  beginTurn();
}

function update(dt) {
  time += dt;
  if (demoName || paused || help || screen !== 'match') return;
  if (m.phase === 'ai-thinking') {
    aiTimer -= dt;
    if (aiTimer <= 0 && !aiDelivery) {
      const plan = m.aiPlan || planAiShot(m, rng);
      aiDelivery = chooseAiDelivery(m, plan, rng);
      m.aiPlan = null;
      throwStone(SKIP, aiDelivery.angleDeg, aiDelivery.weight, aiDelivery.spin);
      m.message = `${m.skip.name}: ${plan.next.toLowerCase()}.`;
    }
    return;
  }
  if (m.phase !== 'sliding') { setSlideAudio(0, 0); return; }
  // Sweeping: hold SPACE / mouse, or wiggle the mouse. AI sweeps at its discipline.
  if (m.delivered && m.delivered.team === SKIP && aiDelivery) {
    m.sweep = aiDelivery.sweep;
  } else {
    const held = keys.has(' ') || mouse.down;
    mouse.wiggle = Math.max(0, mouse.wiggle - dt * 2.6);
    m.sweep = Math.min(1, (held ? 0.85 : 0) + mouse.wiggle);
  }
  const events = stepStones(m.stones, m.delivered, m.sweep, m.rink, dt);
  for (const e of events) {
    if (e.type === 'clack') clack(e.strength);
    else boardThud(e.strength);
  }
  if (m.delivered) {
    m.delivered.handleAngle = (m.delivered.handleAngle ?? 0) + m.delivered.spin * dt * 1.7;
    if (m.sweep > 0.25 && m.delivered.moving) {
      const trail = m.delivered.trail;
      const last = trail[trail.length - 1];
      if (!last || Math.hypot(m.delivered.x - last.x, m.delivered.y - last.y) > 20) {
        trail.push({ x: m.delivered.x, y: m.delivered.y });
        if (trail.length > 90) trail.shift();
      }
    }
    setSlideAudio(Math.min(1, stoneSpeed(m.delivered) / 520), m.sweep * (m.delivered.moving ? 1 : 0));
  }
  if (!m.stones.some(s => s.moving)) finishStone();
}

function aimPreview() {
  const key = [m.aimDeg.toFixed(2), m.weight, m.spin, m.stones.length, m.thrown[0], m.thrown[1]].join('|');
  if (previewCache.key !== key) {
    const sim = simulateDelivery(m.stones, YOU, m.aimDeg, weightToPower(m.weight), m.spin, 0.35, m.rink);
    previewCache = { key, path: sim.path, ghost: sim.shot.out ? null : sim.shot };
  }
  return previewCache;
}

function draw() {
  const rink = screen === 'title' ? RINKS[sel.rink] : m.rink;
  drawArena(ctx, rink, 1600, 1000);
  drawSheet(ctx, rink);
  // Brush trail under the stones, then stones, then sweepers.
  if (m.delivered && m.delivered.trail.length > 1) {
    drawBrushTrail(ctx, m.delivered.trail, TEAM_COLOURS[m.delivered.team].light);
  }
  const shot = shotStone(m.stones);
  for (const s of m.stones) {
    if (s.out) continue;
    drawStone(ctx, s, s === shot && screen === 'match' ? { ring: '#ffffff' } : {});
  }
  if (screen === 'match' && m.phase === 'aim') {
    const preview = aimPreview();
    drawAimPath(ctx, preview.path, TEAM_COLOURS[YOU].stone);
    if (preview.ghost) drawStone(ctx, { ...preview.ghost, team: YOU }, { ghost: true, ring: TEAM_COLOURS[YOU].stone });
    drawStone(ctx, { team: YOU, x: SHEET.hack.x, y: SHEET.hack.y, handleAngle: 0.6 }, { ring: TEAM_COLOURS[YOU].light });
  }
  if (m.delivered && m.delivered.moving) {
    drawSweepers(ctx, m.delivered, m.delivered.team, Math.max(m.sweep, demoName ? 1 : 0), demoName ? 1.3 : time);
  }
  drawBanner(ctx, rink);
  if (screen === 'match') {
    drawShotControls(ctx, m);
    drawScorePanel(ctx, m);
    if (m.phase === 'end-recap') drawEndRecap(ctx, m);
    if (m.phase === 'match-over') drawMatchResult(ctx, m);
  } else {
    drawTitle(ctx, sel, rink, time);
  }
  drawFooter(ctx, rink);
  if (help) drawHelp(ctx, rink);
  if (paused) drawPaused(ctx, rink);
}

function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- input ----
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 1600 / r.width, y: (e.clientY - r.top) * 1000 / r.height };
}
canvas.addEventListener('mousemove', e => {
  const p = canvasPos(e);
  mouse.wiggle = Math.min(0.7, mouse.wiggle + Math.hypot(p.x - mouse.lastX, p.y - mouse.lastY) / 260);
  mouse.lastX = p.x; mouse.lastY = p.y; mouse.x = p.x; mouse.y = p.y;
  if (screen === 'match' && m.phase === 'aim' && p.x > 200 && p.x < 780 && p.y < 880) {
    const deg = Math.atan2(p.x - SHEET.hack.x, SHEET.hack.y - p.y) * 180 / Math.PI;
    m.aimDeg = Math.max(-14, Math.min(14, deg));
  }
});
canvas.addEventListener('mousedown', e => {
  initAudio();
  const p = canvasPos(e);
  mouse.down = true;
  if (screen === 'title') { startMatch(); return; }
  if (m.phase === 'end-recap' || m.phase === 'match-over') { advance(); return; }
  if (m.phase !== 'aim') return;
  if (p.x < 200 && p.y > 200 && p.y < 530) {          // shot-call hotbar
    const i = Math.floor((p.y - 208) / 52);
    if (SHOT_CALLS[i]) applyCall(SHOT_CALLS[i].id);
    return;
  }
  if (p.x > 540 && p.y > 560) return;                  // score panel: not a throw
  throwStone(YOU, m.aimDeg, m.weight, m.spin);
});
window.addEventListener('mouseup', () => { mouse.down = false; });

function advance() {
  if (m.phase === 'end-recap') { startNextEnd(m); beginTurn(); }
  else if (m.phase === 'match-over') { screen = 'title'; m = demoState('cover'); }
}

window.addEventListener('keydown', e => {
  const key = e.key;
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) e.preventDefault();
  initAudio();
  if (key === 'h' || key === 'H' || key === 'Escape') { help = key === 'Escape' ? false : !help; return; }
  if (key === 'm' || key === 'M') { toggleMute(); return; }
  if (key === 'p' || key === 'P') { paused = !paused; return; }
  if (screen === 'title') {
    if (key === 'ArrowUp') sel.skip = (sel.skip + SKIPS.length - 1) % SKIPS.length;
    if (key === 'ArrowDown') sel.skip = (sel.skip + 1) % SKIPS.length;
    if (key === 'ArrowLeft') sel.rink = (sel.rink + RINKS.length - 1) % RINKS.length;
    if (key === 'ArrowRight') sel.rink = (sel.rink + 1) % RINKS.length;
    if (key === 'Enter' || key === ' ') startMatch();
    return;
  }
  if (key === 'r' || key === 'R') { startMatch(); return; }
  if (key === 'Enter' && (m.phase === 'end-recap' || m.phase === 'match-over')) { advance(); return; }
  if (m.phase === 'aim') {
    const call = SHOT_CALLS.find(c => c.key === key);
    if (call) { applyCall(call.id); return; }
    if (key === 'w' || key === 'W' || key === 'ArrowUp') m.weight = Math.min(100, m.weight + 1);
    if (key === 's' || key === 'S' || key === 'ArrowDown') m.weight = Math.max(20, m.weight - 1);
    if (key === 'a' || key === 'A' || key === 'ArrowLeft') m.spin = Math.max(-3, m.spin - 1);
    if (key === 'd' || key === 'D' || key === 'ArrowRight') m.spin = Math.min(3, m.spin + 1);
    if (key === ' ' && !keys.has(' ')) throwStone(YOU, m.aimDeg, m.weight, m.spin);
  }
  keys.add(key);
});
window.addEventListener('keyup', e => keys.delete(e.key));
