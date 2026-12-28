// The AI skip: reads the house, announces a NEXT / THEN plan, then searches real
// simulated deliveries for the shot it called. Personality numbers bend both the call
// and the execution error, so Marta Voss and Old Tom Beckett play different games.
import { SHEET, simulateDelivery, weightToPower, distToHouse } from './physics.js';
import { countingStones, shotStone, stonesLeft, SKIP, YOU } from './match.js';
import { rngRange } from './rng.js';

// Decide the call from the position. Returns {call, target:{x,y}, next, then}.
export function planAiShot(m, rng) {
  const skip = m.skip;
  const shot = shotStone(m.stones);
  const mine = countingStones(m.stones).filter(s => s.team === SKIP);
  const theirs = countingStones(m.stones).filter(s => s.team === YOU);
  const late = stonesLeft(m, SKIP) <= 2;
  const guardUp = m.stones.some(s => !s.out && s.team === SKIP && s.x > 820 && s.x < 1060 && Math.abs(s.y - SHEET.house.y) < 90);
  let plan;
  if (shot && shot.team === YOU && rng() < skip.aggression + (late ? 0.25 : 0)) {
    plan = { call: 'takeout', target: { x: shot.x, y: shot.y },
      next: 'TAKEOUT YOUR SHOT STONE', then: guardUp ? 'DRAW BEHIND THE GUARD' : 'GUARD THE FOUR-FOOT' };
  } else if (shot && shot.team === SKIP && !guardUp && stonesLeft(m, SKIP) > 1 && rng() < 0.75) {
    plan = { call: 'guard', target: { x: 950, y: SHEET.house.y - 10 },
      next: 'GUARD THE FOUR-FOOT', then: 'FREEZE ON YOUR ANSWER' };
  } else if (theirs.length >= 2 && mine.length === 0 && rng() < skip.aggression) {
    plan = { call: 'takeout', target: { x: theirs[0].x, y: theirs[0].y },
      next: 'CLEAR THE HOUSE', then: 'DRAW FOR THE HAMMER END' };
  } else {
    const offset = rngRange(rng, -46, 46);
    plan = { call: 'draw', target: { x: SHEET.house.x + rngRange(rng, -30, 30), y: SHEET.house.y + offset },
      next: late ? 'DRAW FOR THE POINT' : 'DRAW TO THE BUTTON', then: 'GUARD WHAT WE HAVE' };
  }
  m.intent = { next: plan.next, then: plan.then };
  return plan;
}

// Search angle/weight/spin by simulating deliveries; keep the one whose outcome best
// matches the call, then add personality-scaled execution error.
export function chooseAiDelivery(m, plan, rng) {
  const skip = m.skip;
  let best = null;
  for (const spin of [1, 2, 3]) {
    for (let angle = -7; angle <= 7; angle += 1.75) {
      for (let weight = 46; weight <= 92; weight += 4) {
        const sim = simulateDelivery(m.stones, SKIP, angle, weightToPower(weight), spin, skip.sweepDiscipline * 0.55, m.rink);
        const cost = outcomeCost(m, plan, sim);
        if (!best || cost < best.cost) best = { angle, weight, spin, cost };
      }
    }
  }
  const aimErr = plan.call === 'takeout' ? (1.02 - skip.takeoutAim) : (1.02 - skip.drawWeight);
  return {
    angleDeg: best.angle + rngRange(rng, -1, 1) * 3.4 * aimErr * 4,
    weight: best.weight + rngRange(rng, -1, 1) * 5.5 * aimErr * 4,
    spin: best.spin,
    sweep: Math.min(1, skip.sweepDiscipline + rngRange(rng, -0.12, 0.12)),
  };
}

function outcomeCost(m, plan, sim) {
  const shot = sim.shot;
  if (plan.call === 'takeout') {
    // Reward: their stone gone or far, ours alive. Punish a whiff.
    const targetAfter = sim.stones
      .filter(s => s.team === YOU)
      .reduce((bestS, s) => {
        const d = Math.hypot(s.x - plan.target.x, s.y - plan.target.y);
        return !bestS || d < bestS.d ? { s, d } : bestS;
      }, null);
    const removed = !targetAfter || targetAfter.s.out || distToHouse(targetAfter.s) > SHEET.rings[0] + 30;
    const whiff = sim.clacks === 0 ? 900 : 0;
    return whiff + (removed ? 0 : 420) + (shot.out ? 60 : distToHouse(shot) * 0.35);
  }
  if (shot.out) return 1200;
  return Math.hypot(shot.x - plan.target.x, shot.y - plan.target.y) + sim.clacks * 26;
}
