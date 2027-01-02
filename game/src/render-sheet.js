/* BEND THE SHEET — rendering the arena and the L-shaped ice.
   Composition rule: bright ice, dark void. The L silhouette must read
   at thumbnail size with every label masked, so the inner void is
   stands and shadow, never ice-coloured. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});
  var G = BTS.GEO;

  /* deterministic speckle so the ice does not shimmer between frames */
  function seeded(seed) {
    var s = seed;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function sheetPath(ctx) {
    ctx.beginPath();
    G.sheet.forEach(function (p, i) {
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    });
    ctx.closePath();
  }

  function drawArena(ctx) {
    var bg = ctx.createRadialGradient(640, 330, 120, 640, 360, 900);
    bg.addColorStop(0, "#141d33");
    bg.addColorStop(0.55, "#0a0f1e");
    bg.addColorStop(1, "#04060c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, G.W, G.H);

    /* stands in the inner void: tiered rows of crowd dots */
    var rnd = seeded(1234567);
    ctx.save();
    ctx.beginPath();
    ctx.rect(345, 345, G.W - 345, G.H - 345);
    ctx.clip();
    for (var row = 0; row < 16; row++) {
      var y = 356 + row * 23;
      ctx.fillStyle = row % 2 ? "rgba(28,38,64,0.55)" : "rgba(18,26,46,0.55)";
      ctx.fillRect(345, y - 10, G.W - 345, 20);
      for (var x = 356; x < G.W - 8; x += 15) {
        var jx = x + (rnd() - 0.5) * 6, jy = y + (rnd() - 0.5) * 5;
        var hue = 210 + rnd() * 140;
        ctx.fillStyle = "hsla(" + hue + ",45%," + (34 + rnd() * 30) + "%,0.85)";
        ctx.beginPath(); ctx.arc(jx, jy, 3.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    var shade = ctx.createLinearGradient(345, 345, 345, G.H);
    shade.addColorStop(0, "rgba(2,4,10,0.25)");
    shade.addColorStop(1, "rgba(2,4,10,0.72)");
    ctx.fillStyle = shade;
    ctx.fillRect(345, 345, G.W - 345, G.H - 345);
    ctx.restore();
  }

  function drawIce(ctx, rink) {
    /* drop shadow so the bright L lifts off the dark arena */
    ctx.save();
    ctx.translate(10, 14);
    sheetPath(ctx);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fill();
    ctx.restore();

    sheetPath(ctx);
    var ice = ctx.createLinearGradient(90, 665, 1200, 90);
    ice.addColorStop(0, "#b9d9ef");
    ice.addColorStop(0.35, rink.tint);
    ice.addColorStop(0.7, "#eaf6fe");
    ice.addColorStop(1, "#c4e2f5");
    ctx.fillStyle = ice;
    ctx.fill();

    ctx.save();
    sheetPath(ctx);
    ctx.clip();

    /* mowing stripes along each corridor */
    ctx.fillStyle = "rgba(120,175,220,0.16)";
    for (var i = 0; i < 8; i++) {
      if (i % 2) continue;
      ctx.fillRect(90 + i * 30, 90, 30, 575);          // vertical leg
      ctx.fillRect(90, 90 + i * 30, 1110, 30);         // horizontal leg
    }
    /* centre lines following the bend */
    ctx.strokeStyle = "rgba(70,130,190,0.5)";
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 12]);
    ctx.beginPath();
    G.pathPoints(0, G.lenTotal, null, 10).forEach(function (p, j) {
      if (j === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    /* pebble speckle */
    var rnd = seeded(987654);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    for (var k = 0; k < 900; k++) {
      var x = 95 + rnd() * 1100, y = 95 + rnd() * 565;
      if (!G.onIce(x, y, 4)) continue;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = "rgba(90,140,190,0.28)";
    for (var m = 0; m < 500; m++) {
      var x2 = 95 + rnd() * 1100, y2 = 95 + rnd() * 565;
      if (!G.onIce(x2, y2, 4)) continue;
      ctx.fillRect(x2, y2, 2.4, 2.4);
    }

    /* hog lines across each corridor */
    ctx.strokeStyle = "rgba(210,60,70,0.75)";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(96, 512); ctx.lineTo(324, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(806, 96); ctx.lineTo(806, 324); ctx.stroke();

    drawHouse(ctx);
    drawHack(ctx);

    /* corner sheen: light pooling on the bend */
    var apex = G.pointAt(G.sApex, 0);
    var sheen = ctx.createRadialGradient(apex.x, apex.y, 10, apex.x, apex.y, 210);
    sheen.addColorStop(0, "rgba(255,255,255,0.34)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(60, 60, 560, 560);
    ctx.restore();

    drawBoards(ctx);
  }

  function drawHouse(ctx) {
    var h = G.house;
    var rings = [
      [h.r, "#2e6fd8"], [h.r * 0.68, "#f4f9ff"],
      [h.r * 0.40, "#d63a47"], [h.r * 0.16, "#f4f9ff"]
    ];
    rings.forEach(function (ring) {
      ctx.beginPath();
      ctx.arc(h.x, h.y, ring[0], 0, Math.PI * 2);
      ctx.fillStyle = ring[1];
      ctx.fill();
      ctx.strokeStyle = "rgba(20,40,80,0.35)";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    /* tee + centre lines through the house */
    ctx.strokeStyle = "rgba(30,60,110,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(h.x - h.r - 26, h.y); ctx.lineTo(h.x + h.r + 26, h.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(h.x, h.y - h.r - 18); ctx.lineTo(h.x, h.y + h.r + 18); ctx.stroke();
    ctx.beginPath(); ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#16305c"; ctx.fill();
  }

  function drawHack(ctx) {
    ctx.save();
    ctx.translate(G.hack.x, G.hack.y + 26);
    ctx.fillStyle = "#22314f";
    ctx.beginPath(); ctx.roundRect(-52, -10, 104, 20, 6); ctx.fill();
    ctx.fillStyle = "#d63a47";
    ctx.beginPath(); ctx.roundRect(-40, -6, 30, 12, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(10, -6, 30, 12, 4); ctx.fill();
    ctx.restore();
  }

  /* Thick boards on BOTH edges of the L — outer wall and the inner
     corner wall that faces the void. This is what sells the bend. */
  function drawBoards(ctx) {
    sheetPath(ctx);
    ctx.strokeStyle = "#2a1a0e";
    ctx.lineWidth = 22;
    ctx.lineJoin = "miter";
    ctx.stroke();
    sheetPath(ctx);
    ctx.strokeStyle = "#7a4b22";
    ctx.lineWidth = 13;
    ctx.stroke();
    sheetPath(ctx);
    ctx.strokeStyle = "#c98d4b";
    ctx.lineWidth = 4;
    ctx.stroke();
    /* board posts */
    ctx.fillStyle = "#3c2712";
    G.sheet.forEach(function (p) {
      ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#e8b06a"; ctx.fill();
      ctx.fillStyle = "#3c2712";
    });
  }

  /* Dashed aim line: follows the L from the hack, around the corner,
     to the house. It is never drawn straight. */
  function drawAimLine(ctx, aimLat, spin, callIdx) {
    var call = BTS.CALLS[callIdx];
    var endS = call.target === "guard" ? G.sHouse - 235 : G.sHouse + 12;
    var pts = G.pathPoints(6, endS, function (s) {
      var t = s / G.lenTotal;
      return aimLat * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62) +
        spin * 34 * t * t;
    }, 12);
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineWidth = 5;
    ctx.setLineDash([15, 11]);
    ctx.shadowColor = "rgba(20,60,120,0.8)";
    ctx.shadowBlur = 5;
    ctx.beginPath();
    pts.forEach(function (p, i) {
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    var end = pts[pts.length - 1];
    ctx.beginPath(); ctx.arc(end.x, end.y, 13, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffd23c"; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(end.x, end.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd23c"; ctx.fill();
    ctx.restore();
  }

  BTS.RENDER_SHEET = {
    drawArena: drawArena,
    drawIce: drawIce,
    drawAimLine: drawAimLine,
    sheetPath: sheetPath
  };
})();
