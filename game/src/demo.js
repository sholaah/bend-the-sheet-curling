/* BEND THE SHEET — demo states for screenshots (?demo=cover|aim|sweep|score).
   Four distinct moments, all real game state rendered by the real
   renderer: the stone banking around the corner, the aim line bending
   to the house, a hard sweep at the apex, and a scored end counted
   in the house. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});
  var G = BTS.GEO;

  function stone(team, s, lat, angle) {
    var st = BTS.PHYS.makeStone(team, s, lat);
    st.angle = angle || 0;
    return st;
  }

  /* Give a stone the curved brush trail it would have left travelling
     from s0 to its current s, easing from lat0 to its lateral offset. */
  function withTrail(st, s0, lat0) {
    st.trail = G.pathPoints(s0, st.s, function (s) {
      var t = (s - s0) / Math.max(1, st.s - s0);
      return lat0 + (st.lat - lat0) * t * t;
    }, 11).map(function (p) { return { x: p.x, y: p.y }; });
    return st;
  }

  function houseStones() {
    return [
      stone(0, G.sHouse - 14, -34, 0.6),
      stone(1, G.sHouse + 26, 30, 2.1),
      stone(0, G.sHouse + 52, -8, 1.2),
      stone(1, G.sHouse - 58, 44, 0.2),
      stone(1, G.sHouse - 215, -26, 1.7)     // guard on the approach
    ];
  }

  function base(end, score, endScores, thrown, hammer) {
    var m = BTS.RULES.newMatch(2, 0);        // Saskia Lindqvist, Championship Glass
    m.end = end; m.score = score; m.endScores = endScores;
    m.thrown = thrown; m.hammer = hammer; m.turn = 0;
    return {
      screen: "play", match: m,
      aim: { weight: 0.59, spin: 0.4, callIdx: 0, aimLat: -18 },
      aiPlan: {
        next: { callIdx: 1, name: "Guard", weightPct: 44, spinLabel: "in-turn" },
        then: { callIdx: 0, name: "Draw", weightPct: 59, spinLabel: "in-turn" }
      },
      active: null, sweeping: false, hardSweep: false,
      banner: null, message: "", help: false, paused: false,
      selSkip: 2, selRink: 0, camera: null, demo: true,
      footerRight: "MOUSE AIM · SPACE THROW + SWEEP · 1–8 CALL · H HELP"
    };
  }

  function cover() {
    var S = base(7, [5, 4],
      [[2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [0, 1]], [6, 5], 0);
    S.match.stones = houseStones();
    /* the hero stone, right on the diagonal of the bend, banking out */
    S.active = withTrail(stone(0, G.sApex, -20, 0.9), 30, 26);
    S.active.moving = true;
    S.sweeping = true;
    S.message = "Your stone is rounding the corner — sweepers on the outside of the arc.";
    return S;
  }

  function aim() {
    var S = base(3, [2, 2], [[2, 0], [0, 2]], [3, 3], 1);
    S.match.stones = [
      stone(1, G.sHouse - 6, 18, 1.9),
      stone(0, G.sHouse + 44, -40, 0.4),
      stone(1, G.sHouse - 225, 12, 2.6)
    ];
    S.aim = { weight: 0.62, spin: 0.3, callIdx: 0, aimLat: -24 };
    S.aiPlan = {
      next: { callIdx: 2, name: "Takeout", weightPct: 87, spinLabel: "flat" },
      then: { callIdx: 1, name: "Guard", weightPct: 45, spinLabel: "in-turn" }
    };
    S.showAim = true;
    S.active = stone(0, 6, 14, 0.3);   // stone in hand at the hack
    S.message = "Aim follows the L: up the corridor, around the corner, into the house.";
    return S;
  }

  function sweep() {
    var S = base(8, [6, 6],
      [[2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [0, 1], [1, 2]], [7, 7], 0);
    S.match.stones = houseStones().concat([stone(0, G.sHouse - 96, 58, 2.9)]);
    S.active = withTrail(stone(0, G.sApex + 16, -12, 1.4), 24, 34);
    S.active.moving = true;
    S.sweeping = true;
    S.hardSweep = true;
    S.aim = { weight: 0.71, spin: 0.55, callIdx: 3, aimLat: -12 };
    S.aiPlan = {
      next: { callIdx: 2, name: "Takeout", weightPct: 90, spinLabel: "flat" },
      then: { callIdx: 4, name: "Freeze", weightPct: 56, spinLabel: "out-turn" }
    };
    S.banner = { text: "HARD SWEEP!", sub: "HOLD THE LINE AROUND THE CORNER", color: "#e33f4e" };
    S.message = "Sweeping carries the stone and straightens it through the bend.";
    return S;
  }

  function score() {
    var S = base(9, [8, 5],
      [[2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [0, 1], [0, 1], [0, 0], [3, 0]],
      [8, 8], 1);
    var hero = withTrail(stone(0, G.sHouse - 4, -6, 0.8), G.sHouse - 430, -30);
    S.match.stones = [
      hero,
      stone(0, G.sHouse + 30, 26, 2.2),
      stone(0, G.sHouse - 40, 38, 1.1),
      stone(1, G.sHouse + 64, -34, 0.3),
      stone(1, G.sHouse - 78, -52, 1.8)
    ];
    S.active = hero;
    S.countingMarks = BTS.RULES.scoreEnd(S.match).counting;
    S.aim = { weight: 0.59, spin: 0.25, callIdx: 0, aimLat: -6 };
    S.aiPlan = {
      next: { callIdx: 1, name: "Guard", weightPct: 44, spinLabel: "in-turn" },
      then: { callIdx: 0, name: "Draw", weightPct: 61, spinLabel: "in-turn" }
    };
    S.banner = { text: "YOU SCORE 3", sub: "END 9 COUNTED · YOU LEAD 8–5", color: "#1d7a4c" };
    S.message = "Three red stones count. Hammer passes to Lindqvist for the tenth.";
    /* house close-up: corridor enters from the left, rings fill the right */
    S.camera = { k: 1.5, tx: -592, ty: -100 };
    return S;
  }

  BTS.DEMO = {
    cover: cover, aim: aim, sweep: sweep, score: score,
    fromQuery: function () {
      var q = new URLSearchParams(window.location.search).get("demo");
      return q && BTS.DEMO[q] ? BTS.DEMO[q]() : null;
    }
  };
})();
