/* BEND THE SHEET — the AI skip.
   The skip plans two shots ahead (NEXT, then THEN) and shows both on
   the arena scoreboard. Candidate deliveries are simulated with the
   real physics against the real stones; personality parameters bias
   which kind of shot wins. Precision sets delivery error. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});
  var G = BTS.GEO;

  /* Board value from the AI's seat: counting stones are gold,
     guards in front of the house are silver, opponent counters hurt. */
  function boardValue(stones) {
    var inHouse = stones.filter(function (st) { return !st.out; })
      .map(function (st) {
        return { team: st.team, dist: G.distToHouse(G.pointAt(st.s, st.lat)), s: st.s };
      });
    var value = 0;
    var counters = inHouse.filter(function (e) { return e.dist <= G.house.r + G.stoneR; })
      .sort(function (a, b) { return a.dist - b.dist; });
    if (counters.length) {
      var lead = counters[0].team;
      var n = 0;
      while (n < counters.length && counters[n].team === lead) n++;
      value += (lead === 1 ? 1 : -1) * (140 + n * 90);
      counters.forEach(function (e) {
        value += (e.team === 1 ? 1 : -1) * Math.max(0, 60 - e.dist * 0.45);
      });
    }
    inHouse.forEach(function (e) {
      var guardZone = e.s > G.sHouse - 330 && e.s < G.sHouse - 130;
      if (guardZone) value += e.team === 1 ? 26 : -20;
    });
    return value;
  }

  /* Candidate deliveries for a call, biased by personality. */
  function candidates(m, skip) {
    var list = [];
    var opp = m.stones.filter(function (st) { return !st.out && st.team === 0; });
    var own = m.stones.filter(function (st) { return !st.out && st.team === 1; });
    BTS.CALLS.forEach(function (call, ci) {
      var taste = 0;
      if (call.target === "hit") taste = skip.agg * 46;
      if (call.target === "guard" || call.target === "freeze") taste = skip.pat * 40;
      if (call.target === "house") taste = 22 + skip.pat * 14;
      if (call.target === "wick") taste = skip.flair * 34;
      if (call.target === "raise" && !own.length) taste = -200;
      if (call.target === "hit" && !opp.length) taste = -200;
      if (call.target === "freeze" && !opp.length) taste = -200;
      if (call.target === "wick" && !opp.length && !own.length) taste = -200;
      [call.wLo, (call.wLo + call.wHi) / 2, call.wHi].forEach(function (w) {
        [-0.35, 0, 0.35].forEach(function (spinOff) {
          [-46, 0, 46].forEach(function (aim) {
            list.push({
              callIdx: ci, weight: w,
              spin: clamp(call.spin + spinOff * (0.5 + skip.flair), -1, 1),
              aimLat: aim, taste: taste
            });
          });
        });
      });
    });
    return list;
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* Plan: simulate every candidate, keep the best as NEXT and the best
     follow-up idea as THEN (a different call, for honest intent). */
  function plan(m) {
    var skip = BTS.SKIPS[m.skipIdx];
    var rink = BTS.RINKS[m.rinkIdx];
    var scored = candidates(m, skip).map(function (c) {
      var sim = BTS.PHYS.simulate(c.weight, c.spin, c.aimLat, rink, m.stones);
      var all = sim.ghosts.concat([sim.stone]);
      sim.stone.team = 1;
      var value = boardValue(all) + c.taste + Math.random() * 6;
      if (sim.stone.out) value -= 160;
      return { cand: c, value: value };
    }).sort(function (a, b) { return b.value - a.value; });

    var next = scored[0];
    var then = scored.find(function (e) {
      return e.cand.callIdx !== next.cand.callIdx;
    }) || scored[1] || next;
    return {
      next: describe(next.cand), then: describe(then.cand),
      delivery: next.cand, line: skip.line
    };
  }

  function describe(c) {
    var call = BTS.CALLS[c.callIdx];
    return {
      callIdx: c.callIdx, name: call.name,
      weightPct: Math.round(c.weight * 100),
      spinLabel: c.spin > 0.18 ? "in-turn" : c.spin < -0.18 ? "out-turn" : "flat"
    };
  }

  /* Turn a plan into an actual delivery, with precision error. */
  function deliveryFor(m, planned) {
    var skip = BTS.SKIPS[m.skipIdx];
    var err = (1 - skip.prec) * 0.09;
    return {
      weight: clamp(planned.weight + (Math.random() * 2 - 1) * err, 0.05, 1),
      spin: clamp(planned.spin + (Math.random() * 2 - 1) * err * 2.2, -1, 1),
      aimLat: planned.aimLat + (Math.random() * 2 - 1) * err * 260
    };
  }

  BTS.AI = { plan: plan, deliveryFor: deliveryFor, boardValue: boardValue };
})();
