// render-hud.js — compact strips only, never covering the bend or the house:
// top scoreboard (end, score, hammer badge, stones left), bottom shot-call
// hotbar with weight/spin/sweep meters and the content-count footer.
window.BEND = window.BEND || {};

BEND.drawHammerIcon = function (ctx, x, y, scale, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6); ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.fillRect(-3, -2, 6, 26);
  BEND.roundRect(ctx, -13, -14, 26, 13, 3); ctx.fill();
  ctx.restore();
};
BEND.stoneDots = function (ctx, x, y, teamKey, left) {
  for (var i = 0; i < BEND.STONES_PER_END; i++) {
    ctx.beginPath(); ctx.arc(x + i * 21, y, 8, 0, 6.29);
    ctx.fillStyle = i < left ? BEND.TEAM[teamKey].main : 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
};

BEND.drawTopBar = function (ctx, G) {
  var m = G.match;
  ctx.save();
  ctx.fillStyle = 'rgba(6,12,32,0.94)'; ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = '#2f7fe0'; ctx.fillRect(0, 58, 1280, 3);
  ctx.textBaseline = 'middle';
  // End plate.
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(BEND.endLabel(m), 22, 30);
  // Score: YOU 5 — 4 skip name, team colour chips.
  ctx.fillStyle = BEND.TEAM.you.main;
  BEND.roundRect(ctx, 218, 13, 34, 32, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText('YOU ' + m.score.you, 262, 31);
  ctx.fillStyle = '#9fc4ee'; ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('—', 408, 30);
  ctx.fillStyle = '#fff';
  ctx.fillText(m.score.ai + ' ' + G.skip.name.toUpperCase(), 448, 31);
  ctx.fillStyle = BEND.TEAM.ai.main;
  var nameW = ctx.measureText(m.score.ai + ' ' + G.skip.name.toUpperCase()).width;
  BEND.roundRect(ctx, 458 + nameW, 13, 34, 32, 7); ctx.fill();
  // Hammer badge: big, gold, impossible to miss.
  var hx = 700;
  ctx.fillStyle = m.hammer === 'you' ? '#ffb400' : '#ffd94d';
  BEND.roundRect(ctx, hx, 8, 220, 42, 10); ctx.fill();
  BEND.drawHammerIcon(ctx, hx + 26, 30, 0.95, '#4a2c00');
  ctx.fillStyle = '#4a2c00'; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('HAMMER: ' + (m.hammer === 'you' ? 'YOU' : G.skip.name.split(' ')[0].toUpperCase()), hx + 46, 31);
  // Stones left, both teams.
  BEND.stoneDots(ctx, 932, 18, 'you', BEND.STONES_PER_END - m.thrown.you);
  BEND.stoneDots(ctx, 932, 42, 'ai', BEND.STONES_PER_END - m.thrown.ai);
  ctx.fillStyle = '#9fc4ee'; ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('STONES LEFT', 1112, 30);
  ctx.restore();
};

// The skip's announced plan, in the notch where it covers nothing.
BEND.drawPlanPill = function (ctx, G) {
  if (!G.plan) return;
  ctx.save();
  ctx.fillStyle = 'rgba(6,12,32,0.88)';
  BEND.roundRect(ctx, 452, 546, 470, 62, 14); ctx.fill();
  ctx.strokeStyle = BEND.TEAM.ai.main; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = BEND.TEAM.ai.main; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText(G.skip.name.split(' ')[0].toUpperCase() + ' NEXT: ' + G.plan.next, 470, 566);
  ctx.fillStyle = '#dceaff'; ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('THEN: ' + G.plan.then, 470, 592);
  ctx.restore();
};

BEND.meter = function (ctx, x, y, w, label, frac, color, centre) {
  ctx.save();
  ctx.fillStyle = '#9fc4ee'; ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y - 11);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  BEND.roundRect(ctx, x, y, w, 13, 6); ctx.fill();
  ctx.fillStyle = color;
  if (centre) {
    var mid = x + w / 2, v = Math.max(-1, Math.min(1, frac));
    BEND.roundRect(ctx, Math.min(mid, mid + v * w / 2), y, Math.abs(v) * w / 2, 13, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(mid - 1, y - 2, 2, 17);
  } else {
    BEND.roundRect(ctx, x, y, w * Math.max(0, Math.min(1, frac)), 13, 6); ctx.fill();
  }
  ctx.restore();
};

BEND.drawBottomBar = function (ctx, G) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,12,32,0.95)'; ctx.fillRect(0, 714, 1280, 86);
  ctx.fillStyle = '#2f7fe0'; ctx.fillRect(0, 714, 1280, 3);
  // 8 shot-call cards; the called shot is lit.
  BEND.uiRects = BEND.uiRects || [];
  BEND.SHOTS.forEach(function (shot, i) {
    var x = 16 + i * 96, y = 724, w = 90, h = 48;
    var active = G.shotIdx === i;
    ctx.fillStyle = active ? '#e8262d' : 'rgba(255,255,255,0.09)';
    BEND.roundRect(ctx, x, y, w, h, 9); ctx.fill();
    if (active) { ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = active ? '#fff' : '#cfe4ff';
    ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(shot.name, x + w / 2, y + 17);
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = active ? '#ffe1de' : '#7fa6d8';
    ctx.fillText('key ' + shot.key, x + w / 2, y + 36);
    BEND.uiRects.push({ id: 'shot' + i, x: x, y: y, w: w, h: h });
  });
  // Weight / spin / sweep meters.
  BEND.meter(ctx, 800, 736, 150, 'WEIGHT  W/S', G.weight, '#37c8ff', false);
  BEND.meter(ctx, 800, 766, 150, 'SPIN  A/D', G.spin, '#ff9d2e', true);
  BEND.meter(ctx, 972, 736, 130, 'SWEEP  HOLD SPACE', G.sweepPower, '#3ee08a', false);
  ctx.fillStyle = G.mode === 'slide' && G.sweepPower > 0.25 ? '#3ee08a' : '#7fa6d8';
  ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(G.mode === 'slide' ? (G.sweepPower > 0.25 ? 'SWEEPING!' : 'HOLD SPACE = SWEEP') : 'SPACE = THROW', 972, 772);
  // Content-count footer: every number is true in the shipped tables.
  ctx.fillStyle = '#8fb6e8'; ctx.font = '800 14.5px system-ui, sans-serif';
  ctx.fillText(BEND.TOTAL_ENDS + ' ENDS · ' + BEND.SKIPS.length + ' AI SKIPS · ' +
    BEND.RINKS.length + ' RINKS · ' + BEND.SHOTS.length + ' SHOT CALLS', 16, 788);
  ctx.textAlign = 'right';
  ctx.fillText('H help · P pause · M ' + (BEND.Audio.muted ? 'unmute' : 'mute'), 1264, 788);
  ctx.restore();
};

// Centre banner for end results and calls; sits above the house, not on it.
BEND.drawBanner = function (ctx, G) {
  if (!G.banner) return;
  ctx.save();
  ctx.font = '900 40px system-ui, sans-serif';
  var w = ctx.measureText(G.banner).width + 64;
  ctx.fillStyle = 'rgba(6,12,32,0.90)';
  BEND.roundRect(ctx, 640 - w / 2, 74, w, 62, 14); ctx.fill();
  ctx.strokeStyle = G.bannerColor || '#ffd94d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(G.banner, 640, 106);
  ctx.restore();
};
