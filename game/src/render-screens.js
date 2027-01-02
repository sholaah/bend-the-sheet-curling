/* BEND THE SHEET — title / help / pause / result screens.
   Even on the title screen the L sheet stays visible on the left and
   top; panels live in the dark void, not over the ice. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});
  var HUD = BTS.RENDER_HUD;

  var LAYOUT = {
    skipList: { x: 396, y: 452, w: 400, rowH: 26, rows: 7 },
    rinkList: { x: 824, y: 452, w: 412, rowH: 26, rows: 7 },
    startBtn: { x: 824, y: 640 - 34, w: 412, h: 40 }
  };

  function windowOf(list, sel, rows) {
    var start = Math.max(0, Math.min(sel - 3, list.length - rows));
    return { start: start, items: list.slice(start, start + rows) };
  }

  function drawList(ctx, rect, items, sel, start, label) {
    HUD.text(ctx, label, rect.x, rect.y - 16, 13, "#7d94b8", "left", 900);
    items.forEach(function (item, i) {
      var idx = start + i;
      var y = rect.y + i * rect.rowH;
      var active = idx === sel;
      ctx.beginPath(); ctx.roundRect(rect.x, y, rect.w, rect.rowH - 3, 6);
      ctx.fillStyle = active ? "#ffd23c" : "rgba(24,36,60,0.85)";
      ctx.fill();
      HUD.text(ctx, item, rect.x + 12, y + rect.rowH / 2 - 1, 15,
        active ? "#231a02" : "#dbe9fa", "left", active ? 900 : 700);
    });
  }

  function drawTitle(ctx, S) {
    HUD.panel(ctx, 372, 360, 884, 302, 14);
    HUD.text(ctx, "PICK YOUR SKIP, PICK YOUR ICE", 396, 392, 27, "#ffffff", "left", 900);
    HUD.text(ctx, "10 ends on a sheet bent 90°. Deliver up the left corridor, bank the corner,",
      396, 420, 15, "#c6d8ef", "left", 600);
    HUD.text(ctx, "then run it into the house. Greedy weight meets the boards.",
      396, 440 - 2, 15, "#c6d8ef", "left", 600);

    var skips = windowOf(BTS.SKIPS, S.selSkip, LAYOUT.skipList.rows);
    drawList(ctx, LAYOUT.skipList, skips.items.map(function (s) {
      return s.name + " · " + s.home;
    }), S.selSkip, skips.start,
      "AI SKIP  " + (S.selSkip + 1) + "/" + BTS.SKIPS.length + "  (↑/↓)");

    var rinks = windowOf(BTS.RINKS, S.selRink, LAYOUT.rinkList.rows);
    drawList(ctx, LAYOUT.rinkList, rinks.items.map(function (r) {
      return r.name + " · " + r.town;
    }), S.selRink, rinks.start,
      "RINK  " + (S.selRink + 1) + "/" + BTS.RINKS.length + "  (←/→)");

    var b = LAYOUT.startBtn;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10);
    ctx.fillStyle = "#e33f4e"; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2; ctx.stroke();
    HUD.text(ctx, "START MATCH  (ENTER)", b.x + b.w / 2, b.y + b.h / 2, 19, "#ffffff", "center", 900);
    HUD.text(ctx, "Mouse aim · W/S weight · A/D spin · SPACE throw, hold + wiggle to sweep",
      396, b.y + 20, 13.5, "#9fc3e8", "left", 700);
  }

  function drawHelp(ctx) {
    HUD.panel(ctx, 452, 120, 760, 520, 16);
    HUD.text(ctx, "HOW TO PLAY", 492, 162, 32, "#ffffff", "left", 900);
    var lines = [
      ["THE SHEET", "An L. Hack at the bottom of the left corridor, house at the"],
      ["", "far right. Every stone must round the 90° corner."],
      ["MOUSE", "Aim. The dashed line follows the bend to the house."],
      ["W / S", "Weight up / down. Green band = the call's recommended weight."],
      ["A / D", "Spin. Spin curls the stone; too much finds the inner boards."],
      ["1–8", "Shot call: Draw, Guard, Takeout, Hit + Roll, Freeze,"],
      ["", "Raise, Peel, Wick In."],
      ["SPACE", "Throw. Then hold SPACE and wiggle the mouse to sweep:"],
      ["", "sweeping carries the stone and holds its line."],
      ["SCORING", "Only the closest stone's team scores. Hammer to the team"],
      ["", "that did not score; a blank end keeps the hammer."],
      ["H / P / M", "Help · pause · mute."],
      ["", ""],
      ["", "Press H to close."]
    ];
    lines.forEach(function (ln, i) {
      var y = 204 + i * 30;
      HUD.text(ctx, ln[0], 492, y, 16, "#ffd23c", "left", 900);
      HUD.text(ctx, ln[1], 640, y, 16, "#dbe9fa", "left", 600);
    });
  }

  function drawPause(ctx) {
    ctx.fillStyle = "rgba(4,6,12,0.62)";
    ctx.fillRect(0, 0, BTS.GEO.W, BTS.GEO.H);
    HUD.text(ctx, "PAUSED", 640, 340, 56, "#ffffff", "center", 900);
    HUD.text(ctx, "Press P to resume", 640, 386, 18, "#9fc3e8", "center", 700);
  }

  function drawMatchDone(ctx, S) {
    var m = S.match;
    var w = BTS.RULES.winner(m);
    HUD.panel(ctx, 452, 400, 760, 220, 16);
    HUD.text(ctx, w === 0 ? "YOU WIN THE MATCH" : BTS.SKIPS[m.skipIdx].name.toUpperCase() + " WINS",
      832, 456, 38, "#ffffff", "center", 900);
    HUD.text(ctx, m.score[0] + " — " + m.score[1] + "  over " + m.endScores.length + " ends",
      832, 502, 24, "#ffd23c", "center", 900);
    HUD.text(ctx, "Press ENTER for a rematch · T for title", 832, 552, 17, "#9fc3e8", "center", 700);
  }

  BTS.RENDER_SCREENS = {
    LAYOUT: LAYOUT,
    drawTitle: drawTitle,
    drawHelp: drawHelp,
    drawPause: drawPause,
    drawMatchDone: drawMatchDone
  };
})();
