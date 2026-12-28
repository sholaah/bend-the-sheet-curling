// Drawing the sheet from above: dark arena, pebbled ice in an L, cambered bend with its
// carve line, house rings, granite stones with handles, brush trails and sweepers.
import { SHEET } from './physics.js';
import { makeRng } from './rng.js';

export const TEAM_COLOURS = [
  { name: 'YOU', stone: '#e33f4e', dark: '#8f1d2a', light: '#ff8a94' },
  { name: 'SKIP', stone: '#ffc21c', dark: '#9a6d00', light: '#ffe27a' },
];

export function drawArena(ctx, rink, W, H) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 1050);
  g.addColorStop(0, rink.deep); g.addColorStop(1, '#05090f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Crowd speckle in the dark stands.
  const rng = makeRng(4242);
  for (let i = 0; i < 900; i++) {
    const x = rng() * W, y = rng() * H;
    if (insideSheet(x, y, 26)) continue;
    ctx.fillStyle = `rgba(${170 + rng() * 70},${180 + rng() * 60},${200 + rng() * 55},${0.05 + rng() * 0.13})`;
    ctx.fillRect(x, y, 2.4, 2.4);
  }
}
export function insideSheet(x, y, pad = 0) {
  const inLane = x > SHEET.laneLeft - pad && x < SHEET.laneRight + pad && y > SHEET.armTop - pad && y < SHEET.laneBottom + pad;
  const inArm = x > SHEET.laneLeft - pad && x < SHEET.armRight + pad && y > SHEET.armTop - pad && y < SHEET.armBottom + pad;
  return inLane || inArm;
}
function sheetPath(ctx, pad = 0) {
  const { laneLeft: l, laneRight: r, laneBottom: b, armTop: t, armBottom: ab, armRight: ar } = SHEET;
  ctx.beginPath();
  ctx.moveTo(l - pad, b + pad);
  ctx.lineTo(r + pad, b + pad);
  ctx.lineTo(r + pad, ab + pad);
  ctx.lineTo(ar + pad, ab + pad);
  ctx.lineTo(ar + pad, t - pad);
  ctx.lineTo(l - pad, t - pad);
  ctx.closePath();
}

export function drawSheet(ctx, rink) {
  // Boards: warm timber frame around the L.
  sheetPath(ctx, 22);
  const wood = ctx.createLinearGradient(0, 200, 1600, 980);
  wood.addColorStop(0, '#7a4a26'); wood.addColorStop(0.5, '#96602f'); wood.addColorStop(1, '#5f3719');
  ctx.fillStyle = wood; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  // Ice.
  sheetPath(ctx, 0);
  const ice = ctx.createLinearGradient(210, 240, 1500, 940);
  ice.addColorStop(0, rink.iceTint); ice.addColorStop(0.55, '#f4fafd'); ice.addColorStop(1, rink.iceTint);
  ctx.fillStyle = ice; ctx.fill();
  ctx.save(); sheetPath(ctx, 0); ctx.clip();
  drawPebble(ctx);
  drawBendBank(ctx, rink);
  drawLines(ctx, rink);
  drawHouse(ctx, rink);
  ctx.restore();
  sheetPath(ctx, 0);
  ctx.strokeStyle = 'rgba(20,50,80,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
}

function drawPebble(ctx) {
  const rng = makeRng(777);
  for (let i = 0; i < 2600; i++) {
    const x = 210 + rng() * 1290, y = 240 + rng() * 700;
    if (!insideSheet(x, y)) continue;
    ctx.fillStyle = rng() < 0.5 ? 'rgba(120,170,205,0.13)' : 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(x, y, 1 + rng() * 1.7, 0, 7); ctx.fill();
  }
  // Skate-polished sheen sweeping diagonally across the arm.
  const sheen = ctx.createLinearGradient(600, 240, 1400, 540);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(210, 240, 1290, 700);
}

// The cambered corner: shaded bank, dashed carve line, chevrons pointing around the bend.
function drawBendBank(ctx, rink) {
  const { bendCentre: c, bendRadius: R } = SHEET;
  ctx.save();
  // Cambered bank as a broad shaded band following the arc, darkest at the outer edge.
  ctx.lineCap = 'round';
  for (const [width, alpha] of [[236, 0.10], [176, 0.12], [116, 0.13]]) {
    ctx.beginPath(); ctx.arc(c.x, c.y, R, Math.PI, Math.PI * 1.5);
    ctx.strokeStyle = `rgba(38,104,168,${alpha})`; ctx.lineWidth = width; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(c.x, c.y, R + 118, Math.PI, Math.PI * 1.5);
  ctx.strokeStyle = 'rgba(20,64,112,0.35)'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(c.x, c.y, R - 118, Math.PI, Math.PI * 1.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
  // Carve line: the perfect ride, dashed in rink accent.
  ctx.save();
  ctx.strokeStyle = rink.accent; ctx.lineWidth = 4; ctx.setLineDash([16, 13]);
  ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.arc(c.x, c.y, R, Math.PI, Math.PI * 1.5); ctx.stroke();
  ctx.setLineDash([]);
  // Chevrons around the bend.
  ctx.fillStyle = rink.accent; ctx.globalAlpha = 0.9;
  for (const deg of [196, 222, 248]) {
    const a = deg * Math.PI / 180;
    const x = c.x + Math.cos(a) * R, y = c.y + Math.sin(a) * R;
    const tx = -Math.sin(a), ty = Math.cos(a); // tangent, direction of travel
    ctx.beginPath();
    ctx.moveTo(x + tx * 20, y + ty * 20);
    ctx.lineTo(x - tx * 12 - ty * 13, y - ty * 12 + tx * 13);
    ctx.lineTo(x - tx * 12 + ty * 13, y - ty * 12 - tx * 13);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  label(ctx, 'THE BEND', 362, 330, 22, 'rgba(14,48,74,0.85)');
  label(ctx, 'banked ice — spin to carve', 362, 357, 15, 'rgba(14,48,74,0.65)');
}

function drawLines(ctx, rink) {
  ctx.save();
  ctx.strokeStyle = 'rgba(30,90,150,0.55)'; ctx.lineWidth = 3;
  // Centre lines: up the lane, then along the arm through the house.
  ctx.beginPath(); ctx.moveTo(SHEET.hack.x, SHEET.laneBottom - 8); ctx.lineTo(SHEET.hack.x, SHEET.armTop + 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(SHEET.laneLeft + 8, SHEET.house.y); ctx.lineTo(SHEET.armRight - 8, SHEET.house.y); ctx.stroke();
  // Hog lines (must cross, or the stone comes off).
  ctx.strokeStyle = '#d23b4a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(SHEET.laneLeft + 6, SHEET.hogY); ctx.lineTo(SHEET.laneRight - 6, SHEET.hogY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(760, SHEET.armTop + 6); ctx.lineTo(760, SHEET.armBottom - 6); ctx.stroke();
  label(ctx, 'HOG LINE', 452, SHEET.hogY - 12, 15, 'rgba(170,30,45,0.8)');
  // Back line behind the house.
  ctx.strokeStyle = 'rgba(30,90,150,0.7)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(SHEET.backX, SHEET.armTop + 6); ctx.lineTo(SHEET.backX, SHEET.armBottom - 6); ctx.stroke();
  label(ctx, 'BACK LINE', SHEET.backX + 44, SHEET.armTop + 30, 14, 'rgba(18,58,82,0.65)');
  // Tee line through the button.
  ctx.beginPath(); ctx.moveTo(SHEET.house.x, SHEET.armTop + 6); ctx.lineTo(SHEET.house.x, SHEET.armBottom - 6); ctx.stroke();
  // Hack: two rubber footholds at the delivery end.
  ctx.fillStyle = '#20303e';
  roundRect(ctx, SHEET.hack.x - 46, SHEET.hack.y + 26, 34, 16, 5); ctx.fill();
  roundRect(ctx, SHEET.hack.x + 12, SHEET.hack.y + 26, 34, 16, 5); ctx.fill();
  label(ctx, 'HACK', SHEET.hack.x, SHEET.hack.y + 64, 15, 'rgba(18,58,82,0.7)');
  ctx.restore();
}

function drawHouse(ctx, rink) {
  const { house, rings } = SHEET;
  const fills = ['#2f6fd0', '#f7fbff', '#d23b4a', '#f7fbff'];
  rings.forEach((r, i) => {
    ctx.beginPath(); ctx.arc(house.x, house.y, r, 0, 7);
    ctx.fillStyle = fills[i]; ctx.fill();
    ctx.strokeStyle = 'rgba(15,45,80,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  });
  ctx.beginPath(); ctx.arc(house.x, house.y, 7, 0, 7);
  ctx.fillStyle = rink.accent; ctx.fill();
  label(ctx, 'HOUSE', house.x, house.y - rings[0] + 24, 16, 'rgba(255,255,255,0.92)');
}

export function drawStone(ctx, s, opts = {}) {
  const c = TEAM_COLOURS[s.team];
  const r = SHEET.stoneR;
  ctx.save();
  if (opts.ghost) ctx.globalAlpha = 0.45;
  // Shadow, granite body with a polished running band, coloured handle.
  ctx.beginPath(); ctx.ellipse(s.x + 5, s.y + 8, r, r * 0.92, 0, 0, 7);
  ctx.fillStyle = 'rgba(10,30,50,0.35)'; ctx.fill();
  const body = ctx.createRadialGradient(s.x - 8, s.y - 9, 4, s.x, s.y, r);
  body.addColorStop(0, '#f2f5f7'); body.addColorStop(0.55, '#b9c4cc'); body.addColorStop(1, '#6d7c87');
  ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,60,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(s.x, s.y, r * 0.78, 0, 7);
  ctx.strokeStyle = 'rgba(90,110,125,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  const handle = ctx.createRadialGradient(s.x - 4, s.y - 5, 2, s.x, s.y, r * 0.52);
  handle.addColorStop(0, c.light); handle.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.arc(s.x, s.y, r * 0.52, 0, 7); ctx.fillStyle = handle; ctx.fill();
  ctx.strokeStyle = c.dark; ctx.lineWidth = 2; ctx.stroke();
  // Handle bar, rotated by spin so rotation reads from above.
  const a = (s.handleAngle ?? 0.6);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s.x - Math.cos(a) * r * 0.38, s.y - Math.sin(a) * r * 0.38);
  ctx.lineTo(s.x + Math.cos(a) * r * 0.38, s.y + Math.sin(a) * r * 0.38);
  ctx.stroke();
  if (opts.ring) {
    ctx.beginPath(); ctx.arc(s.x, s.y, r + 7, 0, 7);
    ctx.strokeStyle = opts.ring; ctx.lineWidth = 3.5; ctx.setLineDash([7, 6]); ctx.stroke();
  }
  ctx.restore();
}

// Bright polished trail the brushes leave behind a swept stone.
export function drawBrushTrail(ctx, trail, colour) {
  if (!trail || trail.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 1; i < trail.length; i++) {
    const t = i / trail.length;
    ctx.strokeStyle = colour;
    ctx.globalAlpha = 0.10 + t * 0.5;
    ctx.lineWidth = 8 + t * 30;
    ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke();
  }
  // Brush-head streaks along the trail.
  ctx.globalAlpha = 0.85; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  for (let i = 2; i < trail.length; i += 2) {
    const p = trail[i], q = trail[i - 1];
    const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d;
    ctx.beginPath();
    ctx.moveTo(p.x - nx * 17, p.y - ny * 17); ctx.lineTo(p.x + nx * 17, p.y + ny * 17);
    ctx.stroke();
  }
  ctx.restore();
}

// Two sweepers flanking the moving stone, brushes down, legs mid-stride.
export function drawSweepers(ctx, s, team, intensity, time) {
  if (!s || intensity <= 0.03) return;
  const speed = Math.hypot(s.vx, s.vy) || 1;
  const hx = s.vx / speed, hy = s.vy / speed;
  const nx = -hy, ny = hx;
  const c = TEAM_COLOURS[team];
  for (const side of [-1, 1]) {
    const bob = Math.sin(time * 14 + side * 2) * 4;
    const x = s.x + hx * 42 + nx * side * 50;
    const y = s.y + hy * 42 + ny * side * 50 + bob * 0.3;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(x + 3, y + 16, 15, 6, 0, 0, 7);
    ctx.fillStyle = 'rgba(10,30,50,0.3)'; ctx.fill();
    // Brush shaft down to the ice in front of the stone.
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(s.x + hx * 30 + nx * side * 14, s.y + hy * 30 + ny * side * 14); ctx.stroke();
    ctx.fillStyle = c.stone;
    ctx.beginPath(); ctx.ellipse(s.x + hx * 30 + nx * side * 14, s.y + hy * 30 + ny * side * 14, 15, 7, Math.atan2(hy, hx), 0, 7); ctx.fill();
    // Body and head from above.
    const body = ctx.createRadialGradient(x - 4, y - 5, 3, x, y, 17);
    body.addColorStop(0, c.light); body.addColorStop(1, c.dark);
    ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fillStyle = '#f0c8a0'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 2, 8, Math.PI, 7); ctx.fillStyle = c.dark; ctx.fill();
    ctx.restore();
  }
}

// Predicted path dots for the aim guide.
export function drawAimPath(ctx, path, colour) {
  ctx.save();
  path.forEach((p, i) => {
    if (i % 2) return;
    const t = i / Math.max(1, path.length - 1);
    ctx.beginPath(); ctx.arc(p.x, p.y, 4.5 - t * 1.6, 0, 7);
    ctx.fillStyle = colour; ctx.globalAlpha = 0.9 - t * 0.45; ctx.fill();
  });
  ctx.restore();
}

export function label(ctx, text, x, y, size, colour, align = 'center', weight = 800) {
  ctx.save();
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = colour; ctx.fillText(text, x, y);
  ctx.restore();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
