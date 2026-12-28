// Title / skip-and-rink select, end recap, match result, help and pause overlays.
import { SKIPS } from './data-skips.js';
import { RINKS } from './data-rinks.js';
import { label, roundRect, TEAM_COLOURS } from './render-sheet.js';
import { panel, drawEndScoreboard, wrapLabel } from './render-hud.js';
import { YOU, SKIP } from './match.js';

export function drawTitle(ctx, sel, rink, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,10,18,0.72)'; ctx.fillRect(0, 77, 1600, 875);
  label(ctx, 'BEND THE SHEET', 800, 168, 92, '#ffffff', 'center', 900);
  label(ctx, 'Curling on an L-shaped sheet — ride the banked bend or hit the boards.',
    800, 228, 27, rink.accent, 'center', 800);
  label(ctx, 'CHOOSE YOUR OPPOSING SKIP  (↑ ↓)', 420, 292, 22, '#ffffff', 'center', 900);
  label(ctx, 'CHOOSE THE RINK  (← →)', 1180, 292, 22, '#ffffff', 'center', 900);
  // Skip ladder: a window of the 18 around the selection.
  const start = Math.max(0, Math.min(SKIPS.length - 7, sel.skip - 3));
  for (let i = 0; i < 7; i++) {
    const s = SKIPS[start + i], y = 330 + i * 52, active = start + i === sel.skip;
    ctx.save();
    roundRect(ctx, 130, y - 23, 580, 46, 10);
    ctx.fillStyle = active ? TEAM_COLOURS[SKIP].stone : 'rgba(255,255,255,0.07)';
    ctx.fill();
    label(ctx, `${start + i + 1}. ${s.name}`, 152, y, 21, active ? '#2a1e00' : '#ffffff', 'left', 900);
    label(ctx, `${s.town} · ${s.rating}`, 688, y, 18, active ? '#2a1e00' : 'rgba(220,238,247,0.75)', 'right', 800);
    ctx.restore();
  }
  const skip = SKIPS[sel.skip];
  wrapLabel(ctx, `“${skip.line}”`, 420, 724, 560, 19, TEAM_COLOURS[SKIP].light);
  label(ctx, `aggression ${pct(skip.aggression)} · draw ${pct(skip.drawWeight)} · takeout ${pct(skip.takeoutAim)} · sweeping ${pct(skip.sweepDiscipline)}`,
    420, 788, 17, 'rgba(220,238,247,0.85)', 'center', 700);
  // Rink card.
  panel(ctx, 890, 322, 580, 330, rink);
  label(ctx, rink.name, 1180, 372, 38, '#ffffff', 'center', 900);
  label(ctx, rink.city, 1180, 410, 21, rink.accent, 'center', 800);
  wrapLabel(ctx, rink.note, 1180, 452, 500, 19, 'rgba(220,238,247,0.9)');
  const rows = [['Ice speed', rink.ice], ['Curl', rink.curl], ['Bank carve', rink.bank], ['Board bounce', rink.board]];
  rows.forEach(([name, v], i) => {
    const y = 522 + i * 34;
    label(ctx, name, 940, y, 18, '#ffffff', 'left', 800);
    ctx.save();
    roundRect(ctx, 1090, y - 8, 250, 16, 8); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
    roundRect(ctx, 1090, y - 8, 250 * Math.min(1, v / 1.25), 16, 8); ctx.fillStyle = rink.accent; ctx.fill();
    ctx.restore();
    label(ctx, v.toFixed(2), 1428, y, 17, '#ffffff', 'right', 800);
  });
  label(ctx, `${sel.rink + 1} / ${RINKS.length}`, 1180, 682, 17, 'rgba(220,238,247,0.75)', 'center', 800);
  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.save(); ctx.globalAlpha = pulse;
  label(ctx, 'ENTER — first end, you hold the hammer', 800, 872, 30, '#ffffff', 'center', 900);
  ctx.restore();
  ctx.restore();
}
const pct = v => `${Math.round(v * 100)}%`;

export function drawEndRecap(ctx, m) {
  const r = m.lastEnd;
  ctx.save();
  ctx.fillStyle = 'rgba(4,10,18,0.74)'; ctx.fillRect(0, 77, 1600, 875);
  panel(ctx, 400, 176, 800, 560, m.rink);
  label(ctx, m.end > 10 ? 'EXTRA END COMPLETE' : `END ${m.end} COMPLETE`, 800, 272, 30, m.rink.accent, 'center', 900);
  if (r.team === -1) {
    label(ctx, 'BLANK END', 800, 348, 64, '#ffffff', 'center', 900);
    label(ctx, 'No stone counted. The hammer stays where it is.', 800, 402, 21, 'rgba(220,238,247,0.9)', 'center', 700);
  } else {
    const who = r.team === YOU ? 'YOU SCORE' : `${m.skip.name.split(' ')[0].toUpperCase()} SCORES`;
    label(ctx, `${who} ${r.points}`, 800, 348, 64, TEAM_COLOURS[r.team].light, 'center', 900);
    label(ctx, r.points === 1 ? 'One stone closer than anything they had.' :
      `${r.points} stones counting — only the closest team scores in curling.`,
      800, 402, 21, 'rgba(220,238,247,0.9)', 'center', 700);
  }
  label(ctx, `YOU ${m.score[YOU]} — ${m.score[SKIP]} ${m.skip.name.toUpperCase()}`, 800, 462, 36, '#ffffff', 'center', 900);
  drawEndScoreboard(ctx, m, 470, 528);
  const ladder = [...SKIPS].sort((a, b) => b.rating - a.rating).slice(0, 3);
  label(ctx, 'SKIP LADDER  ' + ladder.map((s, i) => `${i + 1}. ${s.name} ${s.rating}`).join('   '),
    800, 620, 18, 'rgba(220,238,247,0.85)', 'center', 800);
  label(ctx, m.end >= 10 && m.score[YOU] === m.score[SKIP]
    ? 'Tied after 10 — ENTER for the extra end'
    : `⚒ Hammer next end: ${m.hammer === YOU ? 'YOU' : m.skip.name} · ENTER to continue`,
    800, 678, 22, m.rink.accent, 'center', 900);
  ctx.restore();
}

export function drawMatchResult(ctx, m) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,10,18,0.62)'; ctx.fillRect(0, 77, 1600, 875);
  panel(ctx, 350, 190, 900, 540, m.rink);
  const won = m.winner === YOU;
  label(ctx, won ? '🏆 YOU WIN THE MATCH' : `${m.skip.name.toUpperCase()} TAKES IT`, 800, 282, 58,
    won ? '#ffd23d' : TEAM_COLOURS[SKIP].light, 'center', 900);
  label(ctx, `YOU ${m.score[YOU]} — ${m.score[SKIP]} ${m.skip.name.toUpperCase()}`, 800, 356, 44, '#ffffff', 'center', 900);
  label(ctx, won ? 'The bend bent for you. The boards remember the rest.'
    : `“${m.skip.line}”`, 800, 412, 21, 'rgba(220,238,247,0.9)', 'center', 700);
  drawEndScoreboard(ctx, m, 470, 500);
  // Skip ladder with your result marked.
  label(ctx, 'SKIP LADDER', 800, 592, 19, m.rink.accent, 'center', 900);
  const ladder = [...SKIPS].sort((a, b) => b.rating - a.rating).slice(0, 3);
  ladder.forEach((s, i) => {
    label(ctx, `${i + 1}. ${s.name} · ${s.rating}${s === m.skip ? (won ? '  ← beaten by you' : '  ← beat you') : ''}`,
      800, 624 + i * 27, 18, s === m.skip ? TEAM_COLOURS[SKIP].light : 'rgba(220,238,247,0.85)', 'center', 800);
  });
  label(ctx, 'ENTER — back to skip & rink select', 800, 716, 22, '#ffffff', 'center', 900);
  ctx.restore();
}

export function drawHelp(ctx, rink) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,10,18,0.78)'; ctx.fillRect(0, 77, 1600, 875);
  panel(ctx, 330, 130, 940, 760, rink);
  label(ctx, 'HOW TO PLAY BEND THE SHEET', 800, 186, 34, '#ffffff', 'center', 900);
  const lines = [
    ['Goal', 'Outscore the skip over 10 ends. Only the team with the closest stone scores;'],
    ['', 'count every stone of theirs closer than your best. Hammer = last stone.'],
    ['Aim', 'Mouse sets the line out of the hack. The dotted guide is a real simulation.'],
    ['Weight', 'W / S. Draw ≈ 52, guard ≈ 44, takeout ≈ 74 on neutral ice.'],
    ['Spin', 'A / D, −3…+3. Spin carves the banked bend: +1 rides it to the house,'],
    ['', '0 runs the wide line, +2/+3 dive inside and roll, −1 finds the boards.'],
    ['Shot calls', 'Keys 1–6: Draw, Guard, Takeout, Hit+Roll, Freeze, Raise. They retarget'],
    ['', 'the guide and suggest weight/spin — you can always override.'],
    ['Throw', 'SPACE or click. Then hold SPACE / mouse (or wiggle) to SWEEP: sweeping'],
    ['', 'stretches the slide and bends the line harder around the bend.'],
    ['Rules', 'Stones short of the hog line or past the back line come off. Blank end'],
    ['', 'keeps the hammer; scoring hands it over. Tied after 10? Extra end.'],
    ['Keys', 'P pause · M mute · H help · R restart match'],
  ];
  lines.forEach(([k, v], i) => {
    const y = 244 + i * 42;
    if (k) label(ctx, k, 410, y, 20, rink.accent, 'left', 900);
    label(ctx, v, 580, y, 20, 'rgba(235,245,252,0.95)', 'left', 600);
  });
  label(ctx, 'H or ESC to close', 800, 846, 20, '#ffffff', 'center', 900);
  ctx.restore();
}

export function drawPaused(ctx, rink) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,10,18,0.6)'; ctx.fillRect(0, 77, 1600, 875);
  label(ctx, 'PAUSED', 800, 480, 72, '#ffffff', 'center', 900);
  label(ctx, 'P to resume · R to restart', 800, 545, 24, rink.accent, 'center', 800);
  ctx.restore();
}
