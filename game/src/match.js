// Match state and traditional curling scoring: 10 ends, 8 stones per team per end,
// hammer (last stone) to the team that did not score, blank end keeps the hammer,
// only the team with the closest stone scores, extra end if tied.
import { SHEET, distToHouse } from './physics.js';
import { MATCH } from './data-shots.js';

export const YOU = 0, SKIP = 1;

export function newMatch(skip, rink, seed) {
  return {
    skip, rink, seed,
    end: 1, hammer: YOU, score: [0, 0],
    endScores: [], stones: [], thrown: [0, 0],
    phase: 'aim',           // aim | sliding | ai-thinking | end-recap | match-over
    callId: 'draw', aimDeg: 0, weight: 52, spin: 1,
    delivered: null, sweep: 0, message: '', lastEnd: null, winner: null,
    intent: { next: 'DRAW TO THE BUTTON', then: 'GUARD THE FOUR-FOOT' },
  };
}

// Whose stone is next: the non-hammer team leads off, then they alternate, so the
// hammer team always throws the last stone of the end.
export function teamToThrow(m) {
  const total = m.thrown[0] + m.thrown[1];
  if (total >= MATCH.stonesPerTeam * 2) return null;
  const lead = 1 - m.hammer;
  return total % 2 === 0 ? lead : m.hammer;
}
export function stonesLeft(m, team) { return MATCH.stonesPerTeam - m.thrown[team]; }
export function endComplete(m) { return m.thrown[0] + m.thrown[1] >= MATCH.stonesPerTeam * 2; }

// Stones counting right now: in the house (touching the rings), closest first.
export function countingStones(stones) {
  return stones
    .filter(s => !s.out && distToHouse(s) <= SHEET.rings[0] + SHEET.stoneR)
    .sort((a, b) => distToHouse(a) - distToHouse(b));
}
// Traditional score for a finished end: {team, points} or a blank {team:-1, points:0}.
export function scoreEnd(stones) {
  const counting = countingStones(stones);
  if (counting.length === 0) return { team: -1, points: 0, counting };
  const team = counting[0].team;
  let points = 0;
  for (const s of counting) { if (s.team === team) points++; else break; }
  return { team, points, counting };
}
// Who is sitting shot stone right now, and by how much.
export function shotStone(stones) {
  const c = countingStones(stones);
  return c.length ? c[0] : null;
}

// Close an end: bank the points, pass or keep the hammer, decide extra end / winner.
export function closeEnd(m) {
  const result = scoreEnd(m.stones);
  if (result.team >= 0) {
    m.score[result.team] += result.points;
    m.hammer = 1 - result.team;         // scored? the other team gets last stone
  } // blank end: hammer stays where it is
  m.endScores.push({ end: m.end, team: result.team, points: result.points });
  m.lastEnd = result;
  const regulationDone = m.end >= MATCH.ends;
  if (regulationDone && m.score[0] !== m.score[1]) {
    m.winner = m.score[0] > m.score[1] ? YOU : SKIP;
    m.phase = 'match-over';
  } else {
    m.phase = 'end-recap';               // includes the extra end when tied
  }
  return result;
}
export function startNextEnd(m) {
  m.end += 1;
  m.stones = []; m.thrown = [0, 0]; m.delivered = null; m.sweep = 0;
  m.phase = 'aim';
  m.message = m.end > MATCH.ends ? 'EXTRA END — winner takes the match.' : '';
}
