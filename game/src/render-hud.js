/* BEND THE SHEET — HUD. No title box over the ice: the title lives in
   the top strip, the scoreboard lives in the dark inner void, the
   shot-call hotbar sits under it, meters run down the left margin,
   and real counts run along the footer. Big numbers throughout. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});
  var G = BTS.GEO;

  function panel(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r || 12);
    ctx.fillStyle = "rgba(8,13,26,0.88)";
    ctx.fill();
    ctx.strokeStyle = "rgba(110,150,210,0.45)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  function text(ctx, str, x, y, size, color, align, weight) {
    ctx.font = (weight || 700) + " " + size + "px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = color;
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.fillText(str, x, y);
  }

  function drawHammer(ctx, x, y, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.6);
    ctx.fillStyle = "#c98d4b";
    ctx.fillRect(-3, -4, 6, 26);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(-14, -16, 28, 13, 4); ctx.fill();
    ctx.restore();
  }

  function drawTopStrip(ctx, S) {
    var m = S.match;
    ctx.fillStyle = "rgba(6,10,20,0.94)";
    ctx.fillRect(0, 0, G.W, 78);
    ctx.fillStyle = "#ffd23c";
    ctx.fillRect(0, 78, G.W, 3);

    text(ctx, "BEND THE SHEET", 22, 30, 34, "#ffffff", "left", 900);
    text(ctx, "CURLING AROUND A 90° CORNER", 24, 60, 14, "#9fc3e8", "left", 700);

    /* end + hammer, centre */
    var endLabel = "END " + Math.min(m.end, m.endsTotal) + "/" + m.endsTotal +
      (m.extraEnd && m.end > m.endsTotal ? " +EXTRA" : "");
    text(ctx, endLabel, 560, 28, 32, "#ffd23c", "center", 900);
    var hammerTeam = BTS.MATCH.teams[m.hammer];
    drawHammer(ctx, 492, 56, hammerTeam.color);
    text(ctx, "HAMMER: " + (m.hammer === 0 ? "YOU" : BTS.SKIPS[m.skipIdx].name.split(" ")[0].toUpperCase()),
      512, 58, 16, "#dbe9fa", "left", 800);

    /* score, right, big */
    var skip = BTS.SKIPS[m.skipIdx];
    text(ctx, "YOU", 880, 24, 15, "#ff8b96", "center", 800);
    text(ctx, skip.name.split(" ").slice(-1)[0].toUpperCase(), 1130, 24, 15, "#ffd98a", "center", 800);
    text(ctx, String(m.score[0]), 880, 50, 36, "#ffffff", "center", 900);
    text(ctx, "—", 1005, 50, 28, "#7d94b8", "center", 700);
    text(ctx, String(m.score[1]), 1130, 50, 36, "#ffffff", "center", 900);
    /* stones remaining pips under each score */
    [0, 1].forEach(function (team) {
      var cx = team === 0 ? 880 : 1130;
      for (var i = 0; i < BTS.MATCH.stonesPerTeam; i++) {
        ctx.beginPath();
        ctx.arc(cx - 42 + i * 12, 72, 4, 0, Math.PI * 2);
        ctx.fillStyle = i < BTS.RULES.stonesLeft(m, team)
          ? BTS.MATCH.teams[team].color : "rgba(120,140,170,0.35)";
        ctx.fill();
      }
    });
  }

  /* The void scoreboard: opponent NEXT / THEN intent, skip identity,
     rink conditions. This is the decision chain, always visible. */
  function drawScoreboard(ctx, S) {
    var m = S.match;
    var skip = BTS.SKIPS[m.skipIdx];
    var rink = BTS.RINKS[m.rinkIdx];
    panel(ctx, 372, 360, 884, 198, 14);

    text(ctx, "ARENA SCOREBOARD", 396, 384, 14, "#7d94b8", "left", 800);
    text(ctx, skip.name.toUpperCase() + "  ·  " + skip.home.toUpperCase(),
      396, 412, 25, "#ffd98a", "left", 900);
    text(ctx, "“" + skip.line + "”", 396, 440, 15, "#c6d8ef", "left", 600);
    text(ctx, "RINK: " + rink.name.toUpperCase() + " (" + rink.town.toUpperCase() + ")" +
      "   FRICTION " + rink.friction.toFixed(3) + "   CURL " + rink.curl +
      "   BANK " + rink.bank.toFixed(2), 396, 468, 14, "#9fc3e8", "left", 700);

    /* end-by-end strip */
    var ex = 396;
    text(ctx, "ENDS", ex, 500, 12, "#7d94b8", "left", 800);
    for (var e = 0; e < m.endsTotal; e++) {
      var bx = ex + 52 + e * 44;
      ctx.beginPath(); ctx.roundRect(bx, 484, 38, 32, 6);
      ctx.fillStyle = e === m.end - 1 ? "rgba(255,210,60,0.22)" : "rgba(30,44,72,0.8)";
      ctx.fill();
      ctx.strokeStyle = e === m.end - 1 ? "#ffd23c" : "rgba(110,150,210,0.4)";
      ctx.lineWidth = 1.4; ctx.stroke();
      var sc = m.endScores[e];
      text(ctx, sc ? sc[0] + "–" + sc[1] : String(e + 1), bx + 19, 501, 15,
        sc ? "#ffffff" : "#7d94b8", "center", 800);
    }

    /* NEXT / THEN intent, right side */
    var plan = S.aiPlan;
    ctx.fillStyle = "rgba(255,210,60,0.10)";
    ctx.beginPath(); ctx.roundRect(920, 376, 316, 166, 10); ctx.fill();
    ctx.strokeStyle = "rgba(255,210,60,0.55)"; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, "OPPONENT INTENT", 938, 394, 13, "#ffd23c", "left", 900);
    if (plan) {
      text(ctx, "NEXT  " + plan.next.name.toUpperCase(), 938, 424, 24, "#ffffff", "left", 900);
      text(ctx, "weight " + plan.next.weightPct + "% · " + plan.next.spinLabel,
        938, 450, 15, "#c6d8ef", "left", 700);
      text(ctx, "THEN  " + plan.then.name.toUpperCase(), 938, 484, 20, "#ffd98a", "left", 900);
      text(ctx, "weight " + plan.then.weightPct + "% · " + plan.then.spinLabel,
        938, 508, 14, "#9fc3e8", "left", 700);
    } else {
      text(ctx, "NEXT  —", 938, 424, 24, "#ffffff", "left", 900);
      text(ctx, "skip is reading the ice", 938, 450, 15, "#c6d8ef", "left", 700);
    }
  }

  /* 8 shot calls along the bottom of the void. */
  function drawHotbar(ctx, S) {
    var m = S.match;
    text(ctx, "SHOT CALL", 372, 578, 13, "#7d94b8", "left", 900);
    BTS.CALLS.forEach(function (call, i) {
      var x = 372 + i * 111.5, y = 590, w = 104, h = 62;
      var active = S.aim.callIdx === i;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 9);
      ctx.fillStyle = active ? "#ffd23c" : "rgba(10,17,32,0.92)";
      ctx.fill();
      ctx.strokeStyle = active ? "#fff3c4" : "rgba(110,150,210,0.5)";
      ctx.lineWidth = active ? 3 : 1.5;
      ctx.stroke();
      text(ctx, call.key, x + 12, y + 16, 14, active ? "#231a02" : "#7d94b8", "left", 900);
      text(ctx, call.short, x + w / 2, y + 30, call.short.length > 7 ? 15 : 17,
        active ? "#231a02" : "#ffffff", "center", 900);
      text(ctx, Math.round(call.wLo * 100) + "–" + Math.round(call.wHi * 100) + "%",
        x + w / 2, y + 50, 13, active ? "#5c4a08" : "#9fc3e8", "center", 800);
    });
    void m;
  }

  /* Weight + spin meters down the dark left margin. */
  function drawMeters(ctx, S) {
    var call = BTS.CALLS[S.aim.callIdx];
    var x = 16, y0 = 128, h = 330;
    panel(ctx, 8, 104, 66, 556, 12);
    text(ctx, "WEIGHT", 41, 122, 12, "#9fc3e8", "center", 900);
    /* recommended band for the selected call: side ticks + outline */
    var bandTop = y0 + h * (1 - call.wHi), bandH = h * (call.wHi - call.wLo);
    ctx.strokeStyle = "rgba(140,180,225,0.6)"; ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 8, y0, 34, h);
    var fillH = h * S.aim.weight;
    var grad = ctx.createLinearGradient(0, y0 + h, 0, y0);
    grad.addColorStop(0, "#2e9e6b"); grad.addColorStop(0.65, "#ffd23c"); grad.addColorStop(1, "#e33f4e");
    ctx.fillStyle = grad;
    ctx.fillRect(x + 10, y0 + h - fillH, 30, fillH);
    ctx.strokeStyle = "rgba(80,220,150,0.95)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 5, bandTop, 40, bandH);
    text(ctx, Math.round(S.aim.weight * 100) + "%", 41, y0 + h + 20, 19, "#ffffff", "center", 900);
    text(ctx, "W/S", 41, y0 + h + 42, 12, "#7d94b8", "center", 800);

    /* spin dial */
    var cy = 592;
    text(ctx, "SPIN", 41, 548, 12, "#9fc3e8", "center", 900);
    ctx.beginPath(); ctx.arc(41, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(30,44,72,0.9)"; ctx.fill();
    ctx.strokeStyle = "rgba(140,180,225,0.6)"; ctx.stroke();
    var a = -Math.PI / 2 + S.aim.spin * 2.2;
    ctx.strokeStyle = "#ffd23c"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(41, cy);
    ctx.lineTo(41 + Math.cos(a) * 19, cy + Math.sin(a) * 19); ctx.stroke();
    text(ctx, (S.aim.spin >= 0 ? "+" : "") + S.aim.spin.toFixed(1), 41, cy + 40, 15, "#ffffff", "center", 900);
    text(ctx, "A/D", 41, cy + 58, 12, "#7d94b8", "center", 800);
  }

  function drawFooter(ctx, S) {
    ctx.fillStyle = "rgba(6,10,20,0.94)";
    ctx.fillRect(0, 682, G.W, 38);
    ctx.fillStyle = "#22304d";
    ctx.fillRect(0, 682, G.W, 2);
    text(ctx, BTS.countsLine(), 22, 702, 16, "#ffd23c", "left", 900);
    text(ctx, S.footerRight || "MOUSE AIM · SPACE THROW + SWEEP · 1–8 CALL · H HELP · P PAUSE · M MUTE",
      G.W - 22, 702, 14, "#9fc3e8", "right", 700);
  }

  /* Big moment banner (HARD SWEEP / end result) — a ribbon over the
     void edge, never a box over the ice. */
  function drawBanner(ctx, banner) {
    if (!banner) return;
    ctx.save();
    ctx.translate(814, 338);
    ctx.rotate(-0.022);
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.roundRect(-330, -34, 660, 68, 12);
    ctx.fillStyle = banner.color || "#e33f4e";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, banner.text, 0, banner.sub ? -11 : 0, 38, "#ffffff", "center", 900);
    if (banner.sub) text(ctx, banner.sub, 0, 19, 16, "rgba(255,255,255,0.92)", "center", 800);
    ctx.restore();
  }

  function drawMessage(ctx, S) {
    if (!S.message) return;
    text(ctx, S.message, 814, 670, 17, "#ffffff", "center", 800);
  }

  BTS.RENDER_HUD = {
    panel: panel, text: text,
    drawTopStrip: drawTopStrip,
    drawScoreboard: drawScoreboard,
    drawHotbar: drawHotbar,
    drawMeters: drawMeters,
    drawFooter: drawFooter,
    drawBanner: drawBanner,
    drawMessage: drawMessage
  };
})();
