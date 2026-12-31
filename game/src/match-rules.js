// match-rules.js — real curling scoring on the bent sheet: 10 ends, 8 stones a
// team each end alternating, hammer to the team that did not score, a blank end
// keeps the hammer, only the closest team scores, hog/back-line removals, and
// an extra end when the match is tied after ten.
window.BEND = window.BEND || {};

BEND.newMatch = function () {
  return {
    end: 1, score: { you: 0, ai: 0 }, hammer: 'you',
    thrown: { you: 0, ai: 0 }, stones: [], over: false, winner: null,
    endHistory: [],
  };
};
BEND.otherTeam = function (t) { return t === 'you' ? 'ai' : 'you'; };
// Non-hammer throws first; teams alternate; hammer throws the last stone.
BEND.turnTeam = function (m) {
  var total = m.thrown.you + m.thrown.ai;
  var first = BEND.otherTeam(m.hammer);
  return total % 2 === 0 ? first : m.hammer;
};
BEND.endComplete = function (m) {
  return m.thrown.you >= BEND.STONES_PER_END && m.thrown.ai >= BEND.STONES_PER_END;
};

// After a delivery settles: a stone that never crossed the hog line (and hit
// nothing) is pulled; a stone fully past the back line is pulled too.
BEND.applyLineRemovals = function (stones) {
  var S = BEND.SHEET, removed = [];
  stones.forEach(function (s) {
    if (s.dead) return;
    if (!s.crossedHog && !s.hitStone && s.x < S.hogX) { s.dead = true; removed.push(s); }
    else if (s.x - S.stoneR > S.backX) { s.dead = true; removed.push(s); }
  });
  return removed;
};

// Stones in the house, closest first, with distance to the button.
BEND.houseStones = function (stones) {
  var H = BEND.SHEET.house;
  return stones.filter(function (s) { return !s.dead; })
    .map(function (s) { return { stone: s, d: Math.hypot(s.x - H.x, s.y - H.y) }; })
    .filter(function (e) { return e.d <= H.r + BEND.SHEET.stoneR; })
    .sort(function (a, b) { return a.d - b.d; });
};
// Only the team with the closest stone scores: one point per stone of theirs
// that sits closer than the opponent's best. Nobody in the house = blank end.
BEND.scoreEnd = function (stones) {
  var inHouse = BEND.houseStones(stones);
  if (!inHouse.length) return { team: null, points: 0, counting: [] };
  var team = inHouse[0].stone.team, counting = [];
  for (var i = 0; i < inHouse.length; i++) {
    if (inHouse[i].stone.team !== team) break;
    counting.push(inHouse[i].stone);
  }
  return { team: team, points: counting.length, counting: counting };
};
// Who is shot rock right now (for the NEXT/THEN plan and the HUD).
BEND.shotRock = function (stones) {
  var inHouse = BEND.houseStones(stones);
  return inHouse.length ? inHouse[0] : null;
};
// Close the end: award points, move the hammer to the non-scorer (blank keeps
// it), clear the sheet, and decide whether the match ends or goes to an extra end.
BEND.finishEnd = function (m) {
  var result = BEND.scoreEnd(m.stones);
  if (result.team) {
    m.score[result.team] += result.points;
    m.hammer = BEND.otherTeam(result.team);
  }
  m.endHistory.push({ end: m.end, team: result.team, points: result.points });
  var tied = m.score.you === m.score.ai;
  if (m.end >= BEND.TOTAL_ENDS && !tied) {
    m.over = true;
    m.winner = m.score.you > m.score.ai ? 'you' : 'ai';
  } else {
    m.end += 1;
    m.thrown = { you: 0, ai: 0 };
    m.stones = [];
  }
  return result;
};
BEND.endLabel = function (m) {
  return m.end > BEND.TOTAL_ENDS ? 'EXTRA END' : 'END ' + m.end + ' / ' + BEND.TOTAL_ENDS;
};
