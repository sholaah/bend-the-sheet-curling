// render-screens.js — title screen (pick your opponent skip and rink), help,
// pause and match-over overlays. Buttons register rects for the click handler.
window.BEND = window.BEND || {};

BEND.statBar = function (ctx, x, y, label, value, color) {
  ctx.save();
  ctx.fillStyle = '#bcd6f5'; ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  BEND.roundRect(ctx, x + 108, y - 6, 150, 12, 6); ctx.fill();
  ctx.fillStyle = color;
  BEND.roundRect(ctx, x + 108, y - 6, 150 * value / 100, 12, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText(String(value), x + 266, y);
  ctx.restore();
};
BEND.arrowButton = function (ctx, id, x, y, glyph) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  BEND.roundRect(ctx, x, y, 44, 44, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(140,190,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 26px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(glyph, x + 22, y + 24);
  ctx.restore();
  BEND.uiRects.push({ id: id, x: x, y: y, w: 44, h: 44 });
};

BEND.drawTitle = function (ctx, G) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,24,0.62)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(8,16,42,0.96)';
  BEND.roundRect(ctx, 120, 56, 640, 688, 22); ctx.fill();
  ctx.strokeStyle = '#2f7fe0'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText('BEND THE SHEET', 440, 118);
  ctx.fillStyle = '#8fd0ff'; ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText('Curling on a 90° L-shaped sheet — the house is around the bend', 440, 162);
  ctx.fillStyle = '#ffd94d'; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText(BEND.TOTAL_ENDS + ' ENDS · ' + BEND.SKIPS.length + ' AI SKIPS · ' +
    BEND.RINKS.length + ' RINKS · ' + BEND.SHOTS.length + ' SHOT CALLS', 440, 196);
  // Opponent picker.
  ctx.fillStyle = '#9fc4ee'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('OPPONENT SKIP  ' + (G.skipIdx + 1) + ' / ' + BEND.SKIPS.length, 440, 238);
  BEND.arrowButton(ctx, 'skipPrev', 168, 256, '‹');
  BEND.arrowButton(ctx, 'skipNext', 668, 256, '›');
  ctx.fillStyle = '#fff'; ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText(G.skip.name, 440, 272);
  ctx.fillStyle = '#bcd6f5'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(G.skip.town + '  ·  “' + G.skip.line + '”', 440, 306);
  BEND.statBar(ctx, 250, 342, 'AGGRESSION', G.skip.aggression, '#ff5a4d');
  BEND.statBar(ctx, 250, 370, 'DRAW', G.skip.draw, '#37c8ff');
  BEND.statBar(ctx, 250, 398, 'TAKEOUT', G.skip.takeout, '#ffb400');
  BEND.statBar(ctx, 250, 426, 'SWEEP', G.skip.sweep, '#3ee08a');
  // Rink picker.
  ctx.fillStyle = '#9fc4ee'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('RINK  ' + (G.rinkIdx + 1) + ' / ' + BEND.RINKS.length, 440, 474);
  BEND.arrowButton(ctx, 'rinkPrev', 168, 492, '‹');
  BEND.arrowButton(ctx, 'rinkNext', 668, 492, '›');
  ctx.fillStyle = '#fff'; ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(G.rink.name, 440, 508);
  ctx.fillStyle = '#bcd6f5'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(G.rink.city + ' · ice ' + G.rink.ice.toFixed(2) + ' · curl ' + G.rink.curl.toFixed(2) +
    ' · bank ' + G.rink.bank.toFixed(2) + ' · boards ' + G.rink.bounce.toFixed(2), 440, 542);
  // Start button + controls.
  ctx.fillStyle = '#e8262d';
  BEND.roundRect(ctx, 300, 578, 280, 62, 14); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('START MATCH', 440, 610);
  BEND.uiRects.push({ id: 'start', x: 300, y: 578, w: 280, h: 62 });
  ctx.fillStyle = '#8fb6e8'; ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('Mouse aim · W/S weight · A/D spin · SPACE throw, hold to sweep · 1-8 shot calls', 440, 676);
  ctx.fillText('H help · P pause · M mute', 440, 702);
  ctx.restore();
};

BEND.drawHelp = function (ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,24,0.78)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(8,16,42,0.97)';
  BEND.roundRect(ctx, 290, 110, 700, 560, 20); ctx.fill();
  ctx.strokeStyle = '#2f7fe0'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff'; ctx.font = '900 36px system-ui, sans-serif';
  ctx.fillText('HOW TO PLAY', 340, 162);
  var lines = [
    'Deliver up the lane. The cambered corner turns your stone 90°;',
    'spin (A/D) curls it, sweeping bends and stretches the slide.',
    '',
    'Mouse — aim line      W / S — weight      A / D — spin',
    'SPACE — throw, then HOLD + wiggle mouse to sweep hard',
    '1-8 or click — shot call: Draw, Guard, Takeout, Hit+Roll,',
    '                 Freeze, Raise, Peel, Wick In',
    '',
    '10 ends, 8 stones each, alternating. Only the closest team',
    'scores. Hammer goes to the team that did not score; a blank',
    'end keeps it. Stones short of the hog line or past the back',
    'line are pulled. Tied after 10? Extra end. Boards bounce —',
    'ride the bend, do not fight it.',
    '',
    'H close · P pause · M mute',
  ];
  ctx.font = '600 20px system-ui, sans-serif'; ctx.fillStyle = '#dceaff';
  lines.forEach(function (line, i) { ctx.fillText(line, 340, 214 + i * 30); });
  ctx.restore();
};

BEND.drawPaused = function (ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,24,0.66)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff'; ctx.font = '900 64px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', 640, 380);
  ctx.font = '700 22px system-ui, sans-serif'; ctx.fillStyle = '#bcd6f5';
  ctx.fillText('P to resume', 640, 436);
  ctx.restore();
};

BEND.drawMatchOver = function (ctx, G) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,24,0.60)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(8,16,42,0.96)';
  BEND.roundRect(ctx, 340, 220, 600, 330, 22); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  var won = G.match.winner === 'you';
  ctx.fillStyle = won ? '#3ee08a' : '#ff5a4d';
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillText(won ? 'YOU WIN THE SHEET' : G.skip.name.toUpperCase() + ' WINS', 640, 300);
  ctx.fillStyle = '#fff'; ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('YOU ' + G.match.score.you + ' — ' + G.match.score.ai + ' ' + G.skip.name.toUpperCase(), 640, 372);
  ctx.fillStyle = '#bcd6f5'; ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(G.rink.name + ', ' + G.rink.city + ' · ' + G.match.endHistory.length + ' ends played', 640, 426);
  ctx.fillStyle = '#e8262d';
  BEND.roundRect(ctx, 500, 462, 280, 56, 13); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('PLAY AGAIN', 640, 491);
  BEND.uiRects.push({ id: 'again', x: 500, y: 462, w: 280, h: 56 });
  ctx.restore();
};
