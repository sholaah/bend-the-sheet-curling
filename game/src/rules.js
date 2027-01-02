/* BEND THE SHEET — match rules.
   10 ends, 8 stones per team per end, alternating deliveries.
   Only the team with the closest stone scores, one point per stone
   closer than the opponent's best. Hammer goes to the team that did
   not score; a blank end keeps the hammer. Tied after ten: extra end. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});
  var G = BTS.GEO;

  function newMatch(skipIdx, rinkIdx) {
    return {
      skipIdx: skipIdx, rinkIdx: rinkIdx,
      end: 1, endsTotal: BTS.MATCH.ends,
      score: [0, 0], endScores: [],
      hammer: 1,                    // AI throws last in end 1
      stones: [],                   // stones in play this end
      thrown: [0, 0],
      turn: 0,                      // team to throw next
      phase: "aim",                 // aim | sliding | ai-think | end-done | match-done
      message: "", lastResult: null, extraEnd: false
    };
  }

  function stonesLeft(m, team) {
    return BTS.MATCH.stonesPerTeam - m.thrown[team];
  }

  function endComplete(m) {
    return m.thrown[0] >= BTS.MATCH.stonesPerTeam &&
           m.thrown[1] >= BTS.MATCH.stonesPerTeam;
  }

  /* Who throws next: alternate, non-hammer team opens the end. */
  function nextTurn(m) {
    if (endComplete(m)) return -1;
    var opener = 1 - m.hammer;
    var total = m.thrown[0] + m.thrown[1];
    var t = total % 2 === 0 ? opener : m.hammer;
    if (stonesLeft(m, t) <= 0) t = 1 - t;
    return t;
  }

  /* Stones counting right now: in the house (touching the rings),
     sorted by distance to the button. */
  function counting(m) {
    return m.stones
      .filter(function (st) { return !st.out; })
      .map(function (st) {
        var p = G.pointAt(st.s, st.lat);
        return { stone: st, dist: G.distToHouse(p), p: p };
      })
      .filter(function (e) { return e.dist <= G.house.r + G.stoneR; })
      .sort(function (a, b) { return a.dist - b.dist; });
  }

  /* Score the end. Returns {team, points, counting:[...]} team -1 = blank. */
  function scoreEnd(m) {
    var c = counting(m);
    if (!c.length) return { team: -1, points: 0, counting: [] };
    var team = c[0].stone.team;
    var points = 0;
    for (var i = 0; i < c.length; i++) {
      if (c[i].stone.team !== team) break;
      points++;
    }
    return { team: team, points: points, counting: c.slice(0, points) };
  }

  /* Apply the end result, set the next hammer, advance or finish. */
  function finishEnd(m) {
    var r = scoreEnd(m);
    m.endScores.push(r.team === -1 ? [0, 0]
      : r.team === 0 ? [r.points, 0] : [0, r.points]);
    if (r.team !== -1) {
      m.score[r.team] += r.points;
      m.hammer = 1 - r.team;        // non-scoring team gets hammer
    }                               // blank: hammer stays
    m.lastResult = r;

    var lastScheduled = m.end >= m.endsTotal;
    if (lastScheduled && m.score[0] !== m.score[1]) {
      m.phase = "match-done";
      return r;
    }
    if (lastScheduled) m.extraEnd = true;   // tied: one more end
    m.end += 1;
    m.stones = [];
    m.thrown = [0, 0];
    m.phase = "aim";
    m.turn = nextTurn(m);
    return r;
  }

  function winner(m) {
    if (m.score[0] === m.score[1]) return -1;
    return m.score[0] > m.score[1] ? 0 : 1;
  }

  BTS.RULES = {
    newMatch: newMatch,
    stonesLeft: stonesLeft,
    endComplete: endComplete,
    nextTurn: nextTurn,
    counting: counting,
    scoreEnd: scoreEnd,
    finishEnd: finishEnd,
    winner: winner
  };
})();
