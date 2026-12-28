// Deterministic demo states for screenshots (?demo=cover|aim|sweep|score). Each is a
// rich mid-match position rendered immediately, built from the same match structures the
// real game uses — no special-case drawing.
import { SKIPS } from './data-skips.js';
import { RINKS } from './data-rinks.js';
import { SHEET, makeStone } from './physics.js';
import { newMatch, YOU, SKIP } from './match.js';

function placed(team, x, y, handleAngle) {
  const s = makeStone(team, x, y);
  s.handleAngle = handleAngle;
  s.touched = true;
  return s;
}
function baseMatch() {
  const m = newMatch(SKIPS[0], RINKS[0], 20261228);
  m.end = 7; m.score = [5, 4]; m.hammer = YOU;
  m.endScores = [
    { end: 1, team: YOU, points: 2 }, { end: 2, team: SKIP, points: 1 },
    { end: 3, team: YOU, points: 1 }, { end: 4, team: SKIP, points: 3 },
    { end: 5, team: -1, points: 0 }, { end: 6, team: YOU, points: 2 },
  ];
  m.intent = { next: 'TAKEOUT YOUR SHOT STONE', then: 'GUARD THE FOUR-FOOT' };
  return m;
}
function houseStones(m) {
  m.stones = [
    placed(SKIP, 1226, 384, 0.4),   // yellow sitting shot, on the button's shoulder
    placed(YOU, 1172, 338, 1.9),    // red counting second
    placed(YOU, 1272, 438, 2.8),    // red counting third
    placed(SKIP, 1128, 292, 1.1),   // yellow on the twelve-foot
    placed(SKIP, 952, 336, 0.2),    // yellow guard in front of the house
    placed(YOU, 884, 474, 2.2),     // red guard, lower lane
    placed(YOU, 1338, 318, 1.4),    // red back of the house
  ];
  return m;
}
// Brush trail along the delivery lane and around the bend arc to the moving stone.
function bendTrail(endAngleDeg) {
  const trail = [];
  for (let y = 860; y >= 660; y -= 34) trail.push({ x: SHEET.hack.x, y });
  for (let deg = 182; deg <= endAngleDeg; deg += 5) {
    const a = deg * Math.PI / 180;
    trail.push({ x: SHEET.bendCentre.x + Math.cos(a) * SHEET.bendRadius,
                 y: SHEET.bendCentre.y + Math.sin(a) * SHEET.bendRadius });
  }
  return trail;
}

export function demoState(name) {
  if (name === 'cover') {
    const m = houseStones(baseMatch());
    m.thrown = [5, 6]; m.phase = 'sliding'; m.callId = 'takeout';
    m.weight = 74; m.spin = 1; m.sweep = 1;
    m.message = 'Riding the bend at takeout weight — sweep to bend the line!';
    const a = 228 * Math.PI / 180;
    const stone = placed(YOU,
      SHEET.bendCentre.x + Math.cos(a) * SHEET.bendRadius,
      SHEET.bendCentre.y + Math.sin(a) * SHEET.bendRadius, 0.9);
    stone.vx = 268; stone.vy = -268; stone.spin = 1; stone.moving = true;
    stone.trail = bendTrail(228);
    m.stones.push(stone); m.delivered = stone;
    return m;
  }
  if (name === 'aim') {
    const m = houseStones(baseMatch());
    m.end = 3; m.score = [2, 2]; m.thrown = [3, 4]; m.phase = 'aim';
    m.endScores = m.endScores.slice(0, 2);
    m.callId = 'draw'; m.weight = 52; m.spin = 1; m.aimDeg = 0;
    m.message = 'Draw called: guide line rides the bend into the house.';
    return m;
  }
  if (name === 'sweep') {
    const m = houseStones(baseMatch());
    m.end = 8; m.score = [6, 5]; m.hammer = SKIP; m.thrown = [6, 5];
    m.phase = 'sliding'; m.callId = 'takeout'; m.weight = 76; m.spin = 2; m.sweep = 1;
    m.message = 'Sweeping bends the line onto her shot stone!';
    const stone = placed(YOU, 1058, 352, 0.7);
    stone.vx = 330; stone.vy = 26; stone.spin = 3; stone.moving = true;
    stone.trail = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      stone.trail.push({ x: 700 + t * 358, y: 300 + Math.sin(t * 2.4) * 26 + t * 52 });
    }
    m.stones.push(stone); m.delivered = stone;
    return m;
  }
  if (name === 'score') {
    const m = houseStones(baseMatch());
    m.thrown = [8, 8]; m.phase = 'end-recap'; m.sweep = 0;
    m.score = [7, 4]; m.hammer = SKIP;
    m.endScores = [...m.endScores, { end: 7, team: YOU, points: 2 }];
    m.lastEnd = { team: YOU, points: 2, counting: [] };
    return m;
  }
  return null;
}
