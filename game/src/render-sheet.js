// render-sheet.js — painterly arena + L sheet, pre-rendered once per rink:
// crowd bokeh and floodlights in the dark surround, wood boards, scratched
// pebbled ice, the giant house, hog/back lines and the cambered bend shading.
window.BEND = window.BEND || {};

// Deterministic pseudo-random so every render of a rink looks the same.
BEND.seeded = function (seed) {
  var s = seed >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
};
BEND.sheetPath = function (ctx, inset) {
  var poly = BEND.SHEET.poly;
  ctx.beginPath();
  poly.forEach(function (p, i) {
    var x = p[0], y = p[1];
    if (inset) { // shrink toward sheet centroid-ish for board inner edge
      x += (x < 300 ? inset : x > 1000 ? -inset : 0);
      y += (y < 300 ? inset : y > 600 ? -inset : (y === 534 ? -inset : 0));
    }
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath();
};

BEND.renderBackground = function (rink) {
  var S = BEND.SHEET;
  var c = document.createElement('canvas');
  c.width = S.W; c.height = S.H;
  var ctx = c.getContext('2d');
  var rnd = BEND.seeded(1234 + rink.hue * 77);
  // Arena darkness with a deep blue-violet wash.
  var arena = ctx.createLinearGradient(0, 0, 0, S.H);
  arena.addColorStop(0, '#0a1026'); arena.addColorStop(0.55, '#101a3d');
  arena.addColorStop(1, '#070b1c');
  ctx.fillStyle = arena; ctx.fillRect(0, 0, S.W, S.H);
  // Crowd bokeh: thousands of soft heads in the surround, denser up top and
  // in the notch quadrant the L leaves behind.
  for (var i = 0; i < 2600; i++) {
    var x = rnd() * S.W, y = rnd() * S.H;
    if (BEND.pointInSheet(x, y)) continue;
    var warm = rnd();
    ctx.fillStyle = warm > 0.6 ? 'rgba(255,196,130,' + (0.10 + rnd() * 0.30) + ')'
      : warm > 0.3 ? 'rgba(150,180,255,' + (0.08 + rnd() * 0.26) + ')'
      : 'rgba(255,120,150,' + (0.06 + rnd() * 0.20) + ')';
    ctx.beginPath(); ctx.arc(x, y, 1.6 + rnd() * 3.4, 0, 6.29); ctx.fill();
  }
  // Floodlight glows.
  [[180, 60], [640, 40], [1120, 60], [820, 700]].forEach(function (p) {
    var g = ctx.createRadialGradient(p[0], p[1], 4, p[0], p[1], 300);
    g.addColorStop(0, 'rgba(255,246,214,0.50)');
    g.addColorStop(0.25, 'rgba(190,214,255,0.16)');
    g.addColorStop(1, 'rgba(190,214,255,0)');
    ctx.fillStyle = g; ctx.fillRect(p[0] - 300, p[1] - 300, 600, 600);
  });
  // Arena sign in the notch: the twist, named like a sponsor board.
  ctx.save();
  ctx.translate(830, 664); ctx.rotate(-0.012);
  ctx.fillStyle = 'rgba(8,14,38,0.88)';
  ctx.strokeStyle = 'rgba(120,190,255,0.65)'; ctx.lineWidth = 2;
  BEND.roundRect(ctx, -320, -42, 640, 84, 14); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText('BEND THE SHEET', 0, -8);
  ctx.fillStyle = '#8fd0ff'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('THE 90° CURLING SHEET · ' + rink.name.toUpperCase() + ', ' + rink.city.toUpperCase(), 0, 24);
  ctx.restore();
  // Wood boards around the sheet.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
  BEND.sheetPath(ctx, -16);
  var wood = ctx.createLinearGradient(0, 100, 0, 770);
  wood.addColorStop(0, '#8a5a2b'); wood.addColorStop(0.5, '#6e451f'); wood.addColorStop(1, '#54331a');
  ctx.fillStyle = wood; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,214,150,0.35)'; ctx.lineWidth = 3;
  BEND.sheetPath(ctx, -16); ctx.stroke();
  // Ice: bright blue-white gradient, lighter toward the house.
  BEND.sheetPath(ctx, 0);
  var ice = ctx.createLinearGradient(70, 722, 1210, 94);
  ice.addColorStop(0, '#8fc0e6'); ice.addColorStop(0.45, '#c2e0f6');
  ice.addColorStop(0.8, '#e8f4fe'); ice.addColorStop(1, '#d2e9fa');
  ctx.fillStyle = ice; ctx.fill();
  ctx.save(); BEND.sheetPath(ctx, 0); ctx.clip();
  // Cambered bend shading: concentric arc bands + chevrons riding the corner.
  for (var band = 0; band < 7; band++) {
    ctx.beginPath();
    ctx.arc(S.bend.cx, S.bend.cy, 168 + band * 42, Math.PI, Math.PI * 1.5);
    ctx.strokeStyle = band % 2 ? 'rgba(40,110,205,0.20)' : 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 40; ctx.stroke();
  }
  ctx.fillStyle = 'rgba(20,90,190,0.55)';
  for (var ch = 0; ch < 5; ch++) {
    var a = Math.PI + 0.22 + ch * 0.30;
    var cxp = S.bend.cx + Math.cos(a) * S.bend.r;
    var cyp = S.bend.cy + Math.sin(a) * S.bend.r;
    ctx.save(); ctx.translate(cxp, cyp); ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(16, 0); ctx.lineTo(-10, -13); ctx.lineTo(-4, 0); ctx.lineTo(-10, 13);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // Pebble texture + skate scratches + long reflection streaks.
  for (var p = 0; p < 5200; p++) {
    var px = 70 + rnd() * 1140, py = 94 + rnd() * 628;
    if (!BEND.pointInSheet(px, py)) continue;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(120,170,220,0.22)';
    ctx.fillRect(px, py, 1.7, 1.7);
  }
  ctx.lineWidth = 1;
  for (var sc = 0; sc < 130; sc++) {
    var sx = 90 + rnd() * 1080, sy = 114 + rnd() * 580;
    if (!BEND.pointInSheet(sx, sy)) continue;
    var sa = rnd() * 6.28, sl = 24 + rnd() * 90;
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.14 + rnd() * 0.25) + ')';
    ctx.beginPath(); ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(sa) * sl, sy + Math.sin(sa) * sl); ctx.stroke();
  }
  for (var rf = 0; rf < 9; rf++) {
    var rx = 150 + rnd() * 980;
    var rg = ctx.createLinearGradient(rx, 94, rx + 60, 534);
    rg.addColorStop(0, 'rgba(255,255,255,0)');
    rg.addColorStop(0.5, 'rgba(255,255,255,0.13)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg; ctx.fillRect(rx, 94, 60, 440);
  }
  BEND.drawHouseAndLines(ctx, rink);
  ctx.restore();
  // Inner board edge highlight.
  ctx.strokeStyle = 'rgba(30,70,140,0.55)'; ctx.lineWidth = 4;
  BEND.sheetPath(ctx, 0); ctx.stroke();
  return c;
};

// The giant house, centre/hog/back/tee lines, hack, and painted ice lettering.
BEND.drawHouseAndLines = function (ctx, rink) {
  var S = BEND.SHEET, H = S.house;
  ctx.lineCap = 'round';
  // Centre lines along both legs of the L.
  ctx.strokeStyle = 'rgba(30,90,200,0.40)'; ctx.lineWidth = 3;
  ctx.setLineDash([16, 12]);
  ctx.beginPath(); ctx.moveTo(S.hack.x, 714); ctx.lineTo(S.hack.x, 426); ctx.stroke();
  ctx.beginPath(); ctx.arc(S.bend.cx, S.bend.cy, S.bend.r, Math.PI, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(540, H.y); ctx.lineTo(1204, H.y); ctx.stroke();
  ctx.setLineDash([]);
  // Hog line (red, across the horizontal leg) and back line.
  ctx.strokeStyle = 'rgba(220,30,45,0.85)'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(S.hogX, 102); ctx.lineTo(S.hogX, 526); ctx.stroke();
  ctx.fillStyle = 'rgba(190,20,35,0.9)';
  ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HOG LINE', S.hogX - 58, 126);
  ctx.strokeStyle = 'rgba(30,90,200,0.7)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(S.backX, 102); ctx.lineTo(S.backX, 526); ctx.stroke();
  ctx.fillStyle = 'rgba(25,80,180,0.9)';
  ctx.fillText('BACK', S.backX - 6, 126);
  // Tee line through the button.
  ctx.strokeStyle = 'rgba(30,90,200,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(H.x, 102); ctx.lineTo(H.x, 526); ctx.stroke();
  // House rings: saturated blue / white / red / white, glossy rim light.
  var rings = [[H.r, '#1450c8'], [H.r * 0.74, '#f7fbff'], [H.r * 0.48, '#e8262d'], [H.r * 0.24, '#f7fbff']];
  rings.forEach(function (ring) {
    ctx.beginPath(); ctx.arc(H.x, H.y, ring[0], 0, 6.29);
    ctx.fillStyle = ring[1]; ctx.fill();
    ctx.strokeStyle = 'rgba(10,40,110,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  });
  var sheen = ctx.createRadialGradient(H.x - 70, H.y - 90, 10, H.x, H.y, H.r);
  sheen.addColorStop(0, 'rgba(255,255,255,0.34)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0.05)');
  sheen.addColorStop(1, 'rgba(10,40,110,0.14)');
  ctx.beginPath(); ctx.arc(H.x, H.y, H.r, 0, 6.29); ctx.fillStyle = sheen; ctx.fill();
  ctx.beginPath(); ctx.arc(H.x, H.y, 17, 0, 6.29);
  ctx.fillStyle = '#1450c8'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('HOUSE', H.x, H.y + H.r - 18);
  // Hack: two footholds at the delivery end.
  ctx.fillStyle = '#26324a';
  BEND.roundRect(ctx, S.hack.x - 34, S.hack.y + 16, 26, 12, 5); ctx.fill();
  BEND.roundRect(ctx, S.hack.x + 8, S.hack.y + 16, 26, 12, 5); ctx.fill();
  ctx.fillStyle = 'rgba(25,80,180,0.75)';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('HACK', S.hack.x, S.hack.y + 52);
  // Painted rink name along the vertical lane.
  ctx.save();
  ctx.translate(108, 590); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = 'rgba(20,70,160,0.40)';
  ctx.font = '900 30px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(rink.name.toUpperCase(), 0, 0);
  ctx.restore();
};
BEND.roundRect = function (ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
