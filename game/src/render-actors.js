/* BEND THE SHEET — stones, brush trail, sweepers.
   The trail is drawn through the stone's remembered positions, so on
   the corner it is visibly curved. Sweepers work the outside of the
   arc, brooms down, leaning into the sweep. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});
  var G = BTS.GEO;

  function drawTrail(ctx, stone, hard) {
    if (!stone.trail || stone.trail.length < 2) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    var passes = hard
      ? [[38, "rgba(120,190,240,0.28)"], [24, "rgba(255,255,255,0.42)"], [10, "rgba(255,255,255,0.65)"]]
      : [[30, "rgba(120,190,240,0.22)"], [17, "rgba(255,255,255,0.40)"], [6, "rgba(255,255,255,0.60)"]];
    passes.forEach(function (pass) {
      ctx.strokeStyle = pass[1];
      ctx.lineWidth = pass[0];
      ctx.beginPath();
      stone.trail.forEach(function (p, i) {
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    });
    /* brush cross-hatching across the trail */
    ctx.strokeStyle = "rgba(190,225,250,0.5)";
    ctx.lineWidth = 2.5;
    for (var i = 2; i < stone.trail.length; i += 2) {
      var a = stone.trail[i - 1], b = stone.trail[i];
      var dx = b.x - a.x, dy = b.y - a.y;
      var d = Math.hypot(dx, dy) || 1;
      var nx = -dy / d, ny = dx / d, w = hard ? 15 : 10;
      ctx.beginPath();
      ctx.moveTo(b.x - nx * w, b.y - ny * w);
      ctx.lineTo(b.x + nx * w, b.y + ny * w);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStone(ctx, stone, opts) {
    opts = opts || {};
    var p = G.pointAt(stone.s, stone.lat);
    var team = BTS.MATCH.teams[stone.team];
    var r = G.stoneR * (opts.scale || 1);
    ctx.save();
    /* shadow */
    ctx.beginPath();
    ctx.ellipse(p.x + 5, p.y + 7, r * 1.02, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,30,60,0.38)";
    ctx.fill();
    if (opts.glow) {
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 13, 0, Math.PI * 2);
      ctx.fillStyle = team.glow; ctx.fill();
    }
    /* granite body */
    var body = ctx.createRadialGradient(p.x - r * 0.4, p.y - r * 0.45, r * 0.2, p.x, p.y, r);
    body.addColorStop(0, "#fdfdff");
    body.addColorStop(0.55, "#cfd8e2");
    body.addColorStop(1, "#7e8b9c");
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = "rgba(40,55,80,0.65)"; ctx.lineWidth = 2; ctx.stroke();
    /* speckle, rotating with the stone */
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(stone.angle || 0);
    ctx.fillStyle = "rgba(70,85,105,0.55)";
    [[-8, -4], [6, -9], [10, 5], [-5, 9], [0, 0], [-11, 3], [4, 11]].forEach(function (s) {
      ctx.beginPath();
      ctx.arc(s[0] * r / 17, s[1] * r / 17, 1.7, 0, Math.PI * 2);
      ctx.fill();
    });
    /* handle: team colour bar across the top */
    ctx.fillStyle = team.dark;
    ctx.beginPath(); ctx.roundRect(-r * 0.78, -r * 0.30, r * 1.56, r * 0.60, r * 0.28); ctx.fill();
    ctx.fillStyle = team.color;
    ctx.beginPath(); ctx.roundRect(-r * 0.78, -r * 0.30, r * 1.56, r * 0.34, r * 0.17); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
    return p;
  }

  /* One sweeper figure at path position (s, lat), broom reaching toward
     the stone's line. phase animates the brush stroke. */
  function drawSweeper(ctx, s, lat, team, phase, reach) {
    var p = G.pointAt(s, lat);
    var col = BTS.MATCH.teams[team].color;
    var dark = BTS.MATCH.teams[team].dark;
    /* upright figure leaning into the direction of travel */
    var hx = p.x + p.tx * 11, hy = p.y - 24;
    ctx.save();
    /* shadow */
    ctx.beginPath();
    ctx.ellipse(p.x + 4, p.y + 18, 18, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,30,60,0.35)"; ctx.fill();
    /* legs in a lunge */
    ctx.strokeStyle = "#1c2740"; ctx.lineWidth = 8.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - 15 - p.tx * 6, p.y + 17);
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 16 + p.tx * 6, p.y + 15);
    ctx.stroke();
    /* torso */
    ctx.strokeStyle = col; ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + 1);
    ctx.lineTo(hx, hy + 9);
    ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y);
    ctx.lineTo(hx - 6, hy + 4);
    ctx.stroke();
    /* head + cap */
    ctx.beginPath(); ctx.arc(hx, hy, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#f0c297"; ctx.fill();
    ctx.beginPath(); ctx.arc(hx, hy - 3, 10, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fillStyle = dark; ctx.fill();
    /* arms + broom, sweeping across the stone's line */
    var swing = Math.sin(phase) * 13;
    var bx = p.x + p.tx * (34 + reach) + p.nx * swing;
    var by = p.y + p.ty * (34 + reach) + p.ny * swing;
    ctx.strokeStyle = "#f0c297"; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(hx, hy + 9);
    ctx.lineTo((hx + bx) / 2, (hy + by) / 2);
    ctx.stroke();
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(hx, hy + 6); ctx.lineTo(bx, by); ctx.stroke();
    /* brush head */
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.atan2(p.ty, p.tx) + Math.PI / 2);
    ctx.fillStyle = "#ffd23c";
    ctx.beginPath(); ctx.roundRect(-15, -4.5, 30, 9, 4); ctx.fill();
    ctx.fillStyle = "#c79a12";
    ctx.fillRect(-15, 2.5, 30, 3);
    ctx.restore();
    ctx.restore();
    return p;
  }

  /* Both sweepers on the OUTSIDE of the arc (negative lat), flanking
     the stone along the path — one ahead, one at its shoulder. */
  function drawSweepers(ctx, stone, phase, hard) {
    var outer = -66;
    drawSweeper(ctx, stone.s + 36, outer, stone.team, phase, hard ? 14 : 5);
    drawSweeper(ctx, stone.s - 34, outer - 6, stone.team, phase + Math.PI, hard ? 10 : 3);
  }

  /* Thrower crouched at the hack, stone in hand, while aiming. */
  function drawThrower(ctx, team) {
    var p = { x: G.hack.x - 44, y: G.hack.y + 6 };
    var col = BTS.MATCH.teams[team].color;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + 16, 18, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,30,60,0.35)"; ctx.fill();
    ctx.strokeStyle = "#1c2740"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 14, p.y + 15);
    ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 20, p.y + 12);
    ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 13, p.y - 17); ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x + 19, p.y - 26, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = "#f0c297"; ctx.fill();
    ctx.strokeStyle = "#f0c297"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(p.x + 13, p.y - 15); ctx.lineTo(G.hack.x - 14, G.hack.y - 4); ctx.stroke();
    ctx.restore();
  }

  /* Speed streaks behind a hard-swept stone, following the bend. */
  function drawStreaks(ctx, stone) {
    ctx.save();
    ctx.lineCap = "round";
    [-30, -16, 16, 30].forEach(function (off, i) {
      ctx.strokeStyle = "rgba(255,255,255," + (0.55 - i * 0.08) + ")";
      ctx.lineWidth = 4.5 - i * 0.6;
      var pts = G.pathPoints(Math.max(0, stone.s - 150), stone.s - 26,
        function () { return stone.lat + off; }, 12);
      ctx.beginPath();
      pts.forEach(function (p, j) {
        if (j === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    });
    ctx.restore();
  }

  /* Gold rings + rank numbers on the stones that count. */
  function drawCountingMarks(ctx, counting) {
    ctx.save();
    counting.forEach(function (e, i) {
      ctx.beginPath(); ctx.arc(e.p.x, e.p.y, G.stoneR + 9, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffd23c"; ctx.lineWidth = 4;
      ctx.shadowColor = "rgba(255,210,60,0.8)"; ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(e.p.x + 24, e.p.y - 24, 13, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd23c"; ctx.fill();
      ctx.fillStyle = "#231a02";
      ctx.font = "900 16px 'Segoe UI', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), e.p.x + 24, e.p.y - 23);
    });
    ctx.restore();
  }

  BTS.RENDER_ACTORS = {
    drawTrail: drawTrail,
    drawStone: drawStone,
    drawSweepers: drawSweepers,
    drawThrower: drawThrower,
    drawStreaks: drawStreaks,
    drawCountingMarks: drawCountingMarks
  };
})();
