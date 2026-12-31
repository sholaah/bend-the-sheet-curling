// render-actors.js — the moving cast: glossy granite stones with team handles,
// two drawn sweepers with brooms, the white brush trail, aim guide and ice spray.
window.BEND = window.BEND || {};

// One big glossy stone: contact shadow, speckled granite, coloured band and
// handle, specular highlight. Shot rock gets a pulsing gold ring.
BEND.drawStone = function (ctx, s, opts) {
  opts = opts || {};
  var r = BEND.SHEET.stoneR, team = BEND.TEAM[s.team];
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = 'rgba(15,45,95,0.34)';
  ctx.beginPath(); ctx.ellipse(5, 9, r * 1.02, r * 0.72, 0, 0, 6.29); ctx.fill();
  var granite = ctx.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.15, 0, 0, r);
  granite.addColorStop(0, '#e8eef4'); granite.addColorStop(0.55, '#9fb2c4');
  granite.addColorStop(1, '#54687e');
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29);
  ctx.fillStyle = granite; ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,70,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  // Granite speckle.
  ctx.fillStyle = 'rgba(40,60,90,0.35)';
  for (var i = 0; i < 9; i++) {
    var a = s.angle + i * 2.4, d = r * (0.35 + (i % 3) * 0.22);
    ctx.fillRect(Math.cos(a) * d, Math.sin(a) * d, 2.4, 2.4);
  }
  // Team band + handle the skip grabs.
  ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, 6.29);
  ctx.strokeStyle = team.main; ctx.lineWidth = r * 0.30; ctx.stroke();
  ctx.save(); ctx.rotate(s.angle);
  ctx.strokeStyle = team.dark; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.52, 0); ctx.lineTo(r * 0.52, 0); ctx.stroke();
  ctx.strokeStyle = team.main; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.34, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.5, r * 0.22, r * 0.13, -0.7, 0, 6.29); ctx.fill();
  if (opts.shot) {
    ctx.strokeStyle = 'rgba(255,190,0,' + (0.65 + 0.3 * Math.sin(opts.time * 5)) + ')';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, r + 7, 0, 6.29); ctx.stroke();
  }
  if (opts.counting) {
    ctx.strokeStyle = 'rgba(30,220,120,0.95)'; ctx.lineWidth = 4;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, 6.29); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
};

// A sweeper figure seen from above-ish: legs in stride, team torso, head with
// cap, both arms down the broom shaft, brush head scrubbing the ice.
BEND.drawSweeper = function (ctx, x, y, heading, teamKey, phase, effort) {
  var team = BEND.TEAM[teamKey];
  var stride = Math.sin(phase) * 9;
  var scrub = Math.sin(phase * 3.1) * (4 + effort * 7);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(heading); ctx.scale(1.28, 1.28);
  ctx.fillStyle = 'rgba(15,45,95,0.30)';
  ctx.beginPath(); ctx.ellipse(4, 8, 24, 13, 0, 0, 6.29); ctx.fill();
  // Legs + shoes.
  ctx.strokeStyle = '#1c2739'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-16 + stride, -13); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(-16 - stride, 13); ctx.stroke();
  ctx.fillStyle = '#f2f5f9';
  ctx.beginPath(); ctx.arc(-18 + stride, -14, 5, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(-18 - stride, 14, 5, 0, 6.29); ctx.fill();
  // Broom: shaft from hands to brush head ahead, scrubbing side to side.
  ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(38, scrub); ctx.stroke();
  ctx.save(); ctx.translate(42, scrub); ctx.rotate(0.5);
  ctx.fillStyle = team.main;
  BEND.roundRect(ctx, -5, -17, 11, 34, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (var b = -14; b <= 14; b += 5) ctx.fillRect(4, b, 7, 2.4);
  ctx.restore();
  // Torso leaning into the sweep, arms, head + cap.
  ctx.fillStyle = team.main;
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 12.5, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(-13, -3, 24, 6);
  ctx.strokeStyle = team.dark; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(20, -3 + scrub * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(24, 3 + scrub * 0.4); ctx.stroke();
  ctx.fillStyle = '#f0bd93';
  ctx.beginPath(); ctx.arc(14, 0, 10, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = team.dark;
  ctx.beginPath(); ctx.arc(14, 0, 10, -1.25, 1.25); ctx.fill();
  ctx.fillRect(20, -3.5, 9, 7);
  ctx.restore();
};

// Two sweepers flanking the moving stone, brushes down in front of it.
BEND.drawSweepPair = function (ctx, stone, time, effort) {
  var sp = BEND.speedOf(stone);
  var heading = sp > 4 ? Math.atan2(stone.vy, stone.vx) : -Math.PI / 2;
  var px = -Math.sin(heading), py = Math.cos(heading);
  var fx = Math.cos(heading), fy = Math.sin(heading);
  [-1, 1].forEach(function (side, i) {
    var x = stone.x + px * side * 52 + fx * 26;
    var y = stone.y + py * side * 52 + fy * 26;
    BEND.drawSweeper(ctx, x, y, heading, stone.team, time * 9 + i * 2.6, effort);
  });
};

// The brush trail: a wide white streak arc where the brushes have polished the
// ice, with scratch lines inside. This is the swept path, unmistakable.
BEND.drawBrushTrail = function (ctx, trail) {
  if (!trail || trail.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (var pass = 0; pass < 3; pass++) {
    ctx.beginPath();
    trail.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
    ctx.strokeStyle = pass === 0 ? 'rgba(255,255,255,0.52)'
      : pass === 1 ? 'rgba(255,255,255,0.68)' : 'rgba(225,244,255,0.88)';
    ctx.lineWidth = pass === 0 ? 70 : pass === 1 ? 50 : 24;
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(120,180,235,0.55)'; ctx.lineWidth = 2;
  [-16, 0, 16].forEach(function (off) {
    ctx.beginPath();
    trail.forEach(function (p, i) {
      var q = trail[Math.min(i + 1, trail.length - 1)];
      var dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
      var x = p.x - dy / d * off, y = p.y + dx / d * off;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });
  ctx.restore();
};

// Dashed carve/guide line along the simulated delivery path + target ring.
BEND.drawGuide = function (ctx, path, teamKey, time) {
  if (!path || path.length < 2) return;
  var team = BEND.TEAM[teamKey];
  ctx.save();
  ctx.strokeStyle = team.main; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.setLineDash([14, 11]); ctx.lineDashOffset = -time * 60;
  ctx.beginPath();
  path.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
  ctx.stroke();
  ctx.setLineDash([]);
  var end = path[path.length - 1];
  ctx.strokeStyle = team.main; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(end.x, end.y, BEND.SHEET.stoneR + 6, 0, 6.29); ctx.stroke();
  ctx.fillStyle = team.main;
  ctx.beginPath(); ctx.arc(end.x, end.y, 5, 0, 6.29); ctx.fill();
  ctx.restore();
};

// Ice spray particles kicked up by brushes and impacts.
BEND.drawSpray = function (ctx, particles) {
  ctx.save();
  particles.forEach(function (p) {
    ctx.fillStyle = 'rgba(255,255,255,' + Math.max(0, p.life) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
  });
  ctx.restore();
};
