// ai-skip-plan.js — the opposing skip thinks out loud (NEXT / THEN) and searches
// simulated deliveries with the real physics before throwing. Personality stats
// from data-skips.js bias which shots it loves and how much error it makes.
window.BEND = window.BEND || {};

// Value a settled position from the AI's side: shot rock is king, counting
// stones pay, guards in front of the house pay a little, enemy shot hurts.
BEND.evaluatePosition = function (stones, team) {
  var foe = BEND.otherTeam(team);
  var result = BEND.scoreEnd(stones);
  var value = 0;
  if (result.team === team) value += 3 + result.points * 2.2;
  if (result.team === foe) value -= 3 + result.points * 2.2;
  var shot = BEND.shotRock(stones);
  if (shot) value += (shot.stone.team === team ? 1 : -1) * Math.max(0, 1.6 - shot.d / 160);
  stones.forEach(function (s) {
    if (s.dead) return;
    var guardZone = s.x > 600 && s.x < 800 && Math.abs(s.y - BEND.SHEET.house.y) < 150;
    if (guardZone) value += s.team === team ? 0.45 : -0.45;
    var inHouse = Math.hypot(s.x - BEND.SHEET.house.x, s.y - BEND.SHEET.house.y) < BEND.SHEET.house.r;
    if (inHouse) value += s.team === team ? 0.35 : -0.35;
  });
  return value;
};

// Read the house and announce a two-stone plan, like a real skip at the far end.
BEND.planNextThen = function (m, skip) {
  var shot = BEND.shotRock(m.stones);
  var aiStonesLeft = BEND.STONES_PER_END - m.thrown.ai;
  var hammerNote = m.hammer === 'ai' ? 'hammer in hand' : 'steal the end';
  if (!shot) return { next: 'DRAW to the button', then: 'guard the bend exit · ' + hammerNote };
  if (shot.stone.team === 'you') {
    if (skip.aggression > 72) return { next: 'TAKEOUT your shot rock', then: 'roll to the wing · ' + hammerNote };
    if (skip.draw > 84) return { next: 'FREEZE onto your shot rock', then: 'draw around the guard' };
    return { next: 'HIT + ROLL off your stone', then: 'sit shot, force the draw' };
  }
  if (aiStonesLeft <= 1) return { next: 'DRAW for a second counter', then: 'sweep it home · ' + hammerNote };
  if (skip.aggression > 80) return { next: 'PEEL your guard', then: 'draw to the button' };
  return { next: 'GUARD our shot rock', then: 'draw behind it · ' + hammerNote };
};

// Search angle/weight/spin candidates by simulating each delivery for real,
// keep the best position value, then add personality-sized execution error.
BEND.chooseAiDelivery = function (m, rink, skip) {
  var best = null;
  var angles = [-0.16, -0.11, -0.07, -0.04, -0.01, 0.03, 0.07];
  var weights = [0.20, 0.27, 0.33, 0.37, 0.42, 0.50, 0.60, 0.72, 0.84];
  var spins = [-0.45, 0.05, 0.35, 0.65];
  var sweep = skip.sweep / 100 * 0.8;
  for (var a = 0; a < angles.length; a++) {
    for (var w = 0; w < weights.length; w++) {
      for (var sp = 0; sp < spins.length; sp++) {
        var sim = BEND.simulateDelivery(m.stones, rink, 'ai', angles[a], weights[w], spins[sp], sweep);
        BEND.applyLineRemovals(sim.stones);
        var value = BEND.evaluatePosition(sim.stones, 'ai');
        // Personality taste: hitters love heavy weight, draw artists love touch.
        value += (weights[w] - 0.45) * (skip.aggression - 55) / 220;
        value += (0.45 - Math.abs(weights[w] - 0.36)) * (skip.draw - 70) / 300;
        if (!best || value > best.value) {
          best = { angle: angles[a], weight: weights[w], spin: spins[sp], value: value };
        }
      }
    }
  }
  // Execution error shrinks with the relevant skill for the chosen weight.
  var skill = best.weight > 0.55 ? skip.takeout : skip.draw;
  var err = (100 - skill) / 100;
  best.angle += (Math.random() * 2 - 1) * 0.028 * err + (Math.random() * 2 - 1) * 0.006;
  best.weight += (Math.random() * 2 - 1) * 0.045 * err;
  best.spin += (Math.random() * 2 - 1) * 0.12 * err;
  best.sweep = sweep;
  return best;
};
