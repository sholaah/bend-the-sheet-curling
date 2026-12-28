// The broadcast HUD: top banner, score bug with end / hammer / stones left, shot-call
// hotbar, weight and spin meters, the AI skip's NEXT / THEN intent, and the footer strip
// whose counts are computed from the data tables.
import { SKIPS } from './data-skips.js';
import { RINKS } from './data-rinks.js';
import { SHOT_CALLS, MATCH } from './data-shots.js';
import { label, roundRect, TEAM_COLOURS } from './render-sheet.js';
import { stonesLeft, teamToThrow, YOU, SKIP } from './match.js';
import { isMuted } from './audio.js';

export function contentCounts() {
  return {
    ends: MATCH.ends, stonesPerEnd: MATCH.stonesPerTeam * 2,
    skips: SKIPS.length, rinks: RINKS.length, calls: SHOT_CALLS.length,
  };
}

export function drawBanner(ctx, rink) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 1600, 0);
  g.addColorStop(0, '#0a1626'); g.addColorStop(0.5, rink.deep); g.addColorStop(1, '#0a1626');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1600, 72);
  ctx.fillStyle = rink.accent; ctx.fillRect(0, 72, 1600, 5);
  label(ctx, 'BEND THE SHEET', 28, 37, 44, '#ffffff', 'left', 900);
  label(ctx, '— RIDE THE BEND OR HIT THE BOARDS', 432, 40, 27, rink.accent, 'left', 800);
  label(ctx, `${rink.name} · ${rink.city}`, 1572, 27, 21, '#dceef7', 'right', 800);
  label(ctx, `ice ${rink.ice.toFixed(2)} · curl ${rink.curl.toFixed(2)} · bank ${rink.bank.toFixed(2)}`,
    1572, 54, 16, 'rgba(220,238,247,0.75)', 'right', 700);
  ctx.restore();
}

export function drawFooter(ctx, rink) {
  const c = contentCounts();
  ctx.save();
  ctx.fillStyle = '#0a1626'; ctx.fillRect(0, 952, 1600, 48);
  ctx.fillStyle = rink.accent; ctx.fillRect(0, 952, 1600, 4);
  label(ctx, `${c.ends} ENDS · ${c.stonesPerEnd} STONES/END · ${c.skips} SKIPS · ${c.rinks} RINKS · ${c.calls} SHOT CALLS`,
    800, 977, 24, '#ffffff', 'center', 900);
  label(ctx, isMuted() ? 'M sound off' : 'M sound · H help · P pause', 1572, 977, 16, 'rgba(220,238,247,0.7)', 'right', 700);
  ctx.restore();
}

// Big score bug in the empty quadrant under the arm.
export function drawScorePanel(ctx, m) {
  const x = 566, y = 586, w = 976, h = 344;
  panel(ctx, x, y, w, h, m.rink);
  const endLabel = m.end > MATCH.ends ? 'EXTRA END' : `END ${m.end}/${MATCH.ends}`;
  label(ctx, endLabel, x + 30, y + 44, 40, '#ffffff', 'left', 900);
  label(ctx, m.phase === 'sliding' ? 'STONE AWAY — SWEEP!' :
    teamToThrow(m) === YOU ? 'YOUR STONE' : `${m.skip.name.split(' ')[0].toUpperCase()} TO THROW`,
    x + w - 30, y + 44, 25, m.rink.accent, 'right', 900);
  // Hammer badge: who throws last.
  const hammerTeam = m.hammer;
  ctx.save();
  roundRect(ctx, x + 30, y + 74, 296, 48, 12);
  ctx.fillStyle = TEAM_COLOURS[hammerTeam].stone; ctx.fill();
  label(ctx, `⚒ HAMMER: ${hammerTeam === YOU ? 'YOU' : m.skip.name.split(' ')[0].toUpperCase()}`,
    x + 178, y + 99, 25, hammerTeam === YOU ? '#ffffff' : '#3a2a00', 'center', 900);
  ctx.restore();
  // Score line.
  label(ctx, 'YOU', x + 130, y + 150, 29, TEAM_COLOURS[YOU].light, 'center', 900);
  label(ctx, String(m.score[YOU]), x + 130, y + 206, 80, '#ffffff', 'center', 900);
  label(ctx, '—', x + 268, y + 206, 56, 'rgba(255,255,255,0.6)', 'center', 900);
  label(ctx, String(m.score[SKIP]), x + 406, y + 206, 80, '#ffffff', 'center', 900);
  label(ctx, m.skip.name.toUpperCase(), x + 406, y + 150, 23, TEAM_COLOURS[SKIP].light, 'center', 900);
  drawStonePips(ctx, m, YOU, x + 58, y + 258);
  drawStonePips(ctx, m, SKIP, x + 334, y + 258);
  label(ctx, 'stones left', x + 268, y + 280, 15, 'rgba(220,238,247,0.65)', 'center', 700);
  label(ctx, 'red = you · yellow = skip · dashed = carve line', x + 30, y + 306, 15.5,
    'rgba(220,238,247,0.7)', 'left', 700);
  // Traditional end-by-end scoreboard.
  drawEndScoreboard(ctx, m, x + 540, y + 92);
  // AI intent: NEXT / THEN.
  const ix = x + 540, iy = y + 216;
  label(ctx, `${m.skip.name} (${m.skip.town}) is planning:`, ix, iy, 17, 'rgba(220,238,247,0.85)', 'left', 700);
  label(ctx, `NEXT: ${m.intent.next}`, ix, iy + 34, 23, TEAM_COLOURS[SKIP].light, 'left', 900);
  label(ctx, `THEN: ${m.intent.then}`, ix, iy + 66, 23, 'rgba(255,255,255,0.85)', 'left', 900);
  if (m.message) label(ctx, m.message, x + w - 30, y + h - 22, 19, m.rink.accent, 'right', 800);
}

function drawStonePips(ctx, m, team, x, y) {
  const left = stonesLeft(m, team);
  for (let i = 0; i < MATCH.stonesPerTeam; i++) {
    ctx.beginPath(); ctx.arc(x + i * 21, y, 8.5, 0, 7);
    ctx.fillStyle = i < left ? TEAM_COLOURS[team].stone : 'rgba(255,255,255,0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

export function drawEndScoreboard(ctx, m, x, y) {
  const ends = Math.max(MATCH.ends, m.end);
  const cw = 38;
  label(ctx, 'END', x, y - 16, 14, 'rgba(220,238,247,0.7)', 'left', 800);
  for (let e = 1; e <= ends; e++) {
    const cx = x + 52 + (e - 1) * cw;
    ctx.save();
    roundRect(ctx, cx - 16, y - 30, 32, 86, 6);
    ctx.fillStyle = e === m.end ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.05)';
    ctx.fill(); ctx.restore();
    label(ctx, String(e), cx, y - 16, 15, '#ffffff', 'center', 800);
    const rec = m.endScores.find(r => r.end === e);
    label(ctx, rec && rec.team === YOU ? String(rec.points) : '·', cx, y + 14, 20, TEAM_COLOURS[YOU].light, 'center', 900);
    label(ctx, rec && rec.team === SKIP ? String(rec.points) : '·', cx, y + 42, 20, TEAM_COLOURS[SKIP].light, 'center', 900);
  }
  label(ctx, 'YOU', x, y + 14, 14, TEAM_COLOURS[YOU].light, 'left', 800);
  label(ctx, 'SKIP', x, y + 42, 14, TEAM_COLOURS[SKIP].light, 'left', 800);
}

// Shot-call hotbar + weight/spin meters, docked over the delivery lane's left boards.
export function drawShotControls(ctx, m) {
  const x = 566, y = 586; // panel origin, controls sit below score panel in demo? no: left rail
  void x; void y;
  const rx = 24, ry = 150;
  panel(ctx, rx, ry, 164, 470, m.rink);
  label(ctx, 'SHOT CALL', rx + 82, ry + 28, 19, '#ffffff', 'center', 900);
  SHOT_CALLS.forEach((call, i) => {
    const cy = ry + 58 + i * 52;
    const active = m.callId === call.id;
    ctx.save();
    roundRect(ctx, rx + 12, cy, 140, 44, 9);
    ctx.fillStyle = active ? m.rink.accent : 'rgba(255,255,255,0.08)';
    ctx.fill();
    if (active) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke(); }
    label(ctx, `${call.key} ${call.name}`, rx + 82, cy + 22, 18, active ? '#101820' : '#ffffff', 'center', 900);
    ctx.restore();
  });
  const call = SHOT_CALLS.find(c => c.id === m.callId);
  wrapLabel(ctx, call.blurb, rx + 82, ry + 392, 146, 14, 'rgba(220,238,247,0.85)');
  // Weight + spin meters under the rail.
  drawMeter(ctx, 24, 648, 164, 'WEIGHT', m.weight / 100, `${Math.round(m.weight)}`, weightWord(m.weight), m.rink);
  drawSpinMeter(ctx, 24, 742, 164, m.spin, m.rink);
  label(ctx, 'mouse aim · W/S wt', 106, 856, 14.5, 'rgba(220,238,247,0.75)', 'center', 700);
  label(ctx, 'A/D spin · SPACE throw', 106, 880, 13.5, 'rgba(220,238,247,0.75)', 'center', 700);
  label(ctx, 'hold SPACE to sweep', 106, 904, 14.5, m.rink.accent, 'center', 800);
}
function weightWord(w) {
  if (w < 47) return 'guard weight';
  if (w < 50) return 'soft draw';
  if (w < 57) return 'draw weight';
  if (w < 66) return 'firm / raise';
  if (w < 82) return 'takeout weight';
  return 'wrecking ball';
}
function drawMeter(ctx, x, y, w, title, frac, value, word, rink) {
  panel(ctx, x, y, w, 82, rink);
  label(ctx, title, x + 14, y + 22, 16, '#ffffff', 'left', 900);
  label(ctx, value, x + w - 14, y + 22, 20, rink.accent, 'right', 900);
  ctx.save();
  roundRect(ctx, x + 14, y + 38, w - 28, 16, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
  roundRect(ctx, x + 14, y + 38, Math.max(16, (w - 28) * Math.min(1, frac)), 16, 8);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#37c978'); g.addColorStop(0.65, '#ffc21c'); g.addColorStop(1, '#e33f4e');
  ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  label(ctx, word, x + w / 2, y + 68, 14.5, 'rgba(220,238,247,0.85)', 'center', 700);
}
function drawSpinMeter(ctx, x, y, w, spin, rink) {
  panel(ctx, x, y, w, 82, rink);
  label(ctx, 'SPIN / CURL', x + 14, y + 22, 16, '#ffffff', 'left', 900);
  label(ctx, spin > 0 ? `+${spin}` : String(spin), x + w - 14, y + 22, 20, rink.accent, 'right', 900);
  for (let i = -3; i <= 3; i++) {
    const cx = x + w / 2 + i * 19;
    ctx.beginPath(); ctx.arc(cx, y + 46, i === spin ? 9 : 6, 0, 7);
    ctx.fillStyle = i === spin ? rink.accent : 'rgba(255,255,255,0.22)';
    ctx.fill();
  }
  label(ctx, spin === 1 ? 'rides the bend' : spin >= 2 ? 'dives inside — roll!' : spin <= -1 ? 'into the boards!' : 'wide line',
    x + w / 2, y + 70, 14.5, spin <= -1 ? '#ff8a94' : 'rgba(220,238,247,0.85)', 'center', 800);
}

export function panel(ctx, x, y, w, h, rink) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = 'rgba(7,17,30,0.88)'; ctx.fill();
  ctx.strokeStyle = rink.accent; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
export function wrapLabel(ctx, text, x, y, maxW, size, colour) {
  ctx.save();
  ctx.font = `700 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const words = text.split(' ');
  const lines = []; let line = '';
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxW && line) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  ctx.restore();
  lines.forEach((l, i) => label(ctx, l, x, y + i * (size + 5), size, colour, 'center', 700));
}
