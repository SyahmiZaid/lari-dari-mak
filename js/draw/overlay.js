// Things drawn on top: Mak's speech bubble, control hints and the selipar warning.
import { FONT } from '../config.js';
import { S, player } from '../state.js';
import { clamp, isTouch } from '../utils.js';
import { ctx, groundY, H, W } from '../viewport.js';
import { line, outlinedText, rrect } from './helpers.js';

export function speechBubble(text, tipX, tipY) {
  ctx.font = `800 15px ${FONT}`;
  const maxW = Math.min(210, W * 0.45);
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  lines.push(cur);
  const pad = 9;
  const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + pad * 2;
  const bh = lines.length * 18 + pad * 2 - 2;
  const bx = clamp(tipX - 24, 6, W - bw - 6);
  const by = tipY - bh - 12;
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#2a1b3d';
  ctx.lineWidth = 3;
  rrect(bx, by, bw, bh, 12);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(tipX - 7, by + bh - 1.5);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(tipX + 8, by + bh - 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d81b60';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, bx + pad, by + pad + i * 18));
}

export function drawHints() {
  if (S.mode !== 'play' || S.bannerT > 0) return;
  const strong = S.t < 6;
  ctx.globalAlpha = strong ? 0.9 : 0.28;
  const y = H - Math.min(34, (H - groundY) / 2);
  const size = strong ? 17 : 14;
  if (H - groundY > 165) {
    const next = [300, 600, 1000, 1500][S.zone] || (Math.floor(S.dist / 500) + 1) * 500;
    const prev = [0, 300, 600, 1000][S.zone] ?? next - 500;
    const dest = ['Taman Perumahan', 'Pasar Malam', 'Pekan', 'Bandar KL'][S.zone] || 'Bos Mak';
    const width = Math.min(290, W * 0.7);
    const top = groundY + (H - groundY - 50) / 2;
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#312144';
    rrect((W - width) / 2, top, width, 9, 4);
    ctx.fill();
    ctx.fillStyle = '#ffe14d';
    const fill = Math.max(8, width * clamp((S.dist - prev) / (next - prev), 0, 1));
    rrect((W - width) / 2, top, fill, 9, 4);
    ctx.fill();
    outlinedText(dest + ' · ' + Math.ceil(next - S.dist) + 'm', W / 2, top - 16, 16, '#fff');
    ctx.globalAlpha = strong ? 0.95 : 0.7;
  }
  if (isTouch) {
    outlinedText('KETIK 1× / 2× = LOMPAT   ·   LERET ↓ = TUNDUK', W / 2, y, size - 2, '#ffffff');
  } else {
    outlinedText('↓ / S : TUNDUK', W * 0.25, y, size, '#ffffff');
    outlinedText('SPACE / ↑ : LOMPAT', W * 0.72, y, size, '#ffffff');
  }
  ctx.globalAlpha = 1;
}

export function drawWarning() {
  if (!S.windup) return;
  const flash = Math.floor(S.t * 10) % 2 === 0;
  const high = S.windup.high;
  const hgt = high ? 50 : 14;
  // Preview where the selipar will fly.
  ctx.globalAlpha = 0.35 + 0.25 * Math.sin(S.t * 20);
  ctx.strokeStyle = '#ff2d55';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 3;
  line(S.makX + 20, groundY - hgt, player.x + 40, groundY - hgt);
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  outlinedText(high ? '⬇ TUNDUK!' : '⬆ LOMPAT!', player.x + 6, groundY - 118, 24, flash ? '#ff2d55' : '#ffe14d');
}
