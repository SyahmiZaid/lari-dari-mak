// Draws one frame, back to front.
import { drawBackground, dayPhase } from './draw/background.js';
import { drawKid, drawMak, drawSlipper } from './draw/characters.js';
import { circle, outlinedText } from './draw/helpers.js';
import { drawObstacle, drawPickup } from './draw/items.js';
import { drawHints, drawWarning, speechBubble } from './draw/overlay.js';
import { S, player } from './state.js';
import { clamp, rand } from './utils.js';
import { canvas, ctx, dpr, groundY, H, scale, W } from './viewport.js';

const preview = document.getElementById('chasePreview');
function previewChase(k) {
  // A live slice of the equipped characters fits inside the phone menu.
  const width = 410,
    height = (width * preview.height) / preview.width;
  preview
    .getContext('2d')
    .drawImage(
      canvas,
      Math.max(0, player.x - 285) * k,
      (groundY - height + 8) * k,
      width * k,
      height * k,
      0,
      0,
      preview.width,
      preview.height,
    );
}

export function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  let sx = 0,
    sy = 0;
  if (S.shake > 0) {
    sx = rand(-6, 6) * S.shake * 2;
    sy = rand(-6, 6) * S.shake * 2;
  }
  const k = scale * dpr;
  ctx.setTransform(k, 0, 0, k, sx * k, sy * k);

  const ph = dayPhase();
  drawBackground(ph);

  for (const o of S.obstacles) drawObstacle(o, ph);
  for (const p of S.pickups) drawPickup(p);

  for (const q of S.particles) {
    ctx.globalAlpha = clamp(q.life * 2, 0, 1);
    circle(q.x, q.y, q.r, q.color);
  }
  ctx.globalAlpha = 1;

  drawMak();
  drawKid();
  if (S.mode === 'start' && preview.offsetWidth) previewChase(k);

  for (const s of S.projectiles) {
    if (!s.bounced) {
      ctx.globalAlpha = 0.4;
      for (let t = 1; t <= 3; t++) drawSlipper(s.x - t * 14, groundY - s.hgt, s.rot - t * 0.5, 0.9);
      ctx.globalAlpha = 1;
    }
    drawSlipper(s.x, groundY - s.hgt, s.rot, 1.15);
  }

  drawWarning();

  for (const u of S.popups) {
    ctx.globalAlpha = clamp(u.life * 2, 0, 1);
    outlinedText(u.text, u.x, u.y, u.size, u.color);
  }
  ctx.globalAlpha = 1;

  if (S.makLine && S.makLineT > 0 && S.mode !== 'over' && !S.windup)
    speechBubble(S.makLine, S.makX + 6, groundY - (S.dist >= 1000 ? 120 : 102));

  drawHints();
  if (S.bannerT > 0 && S.mode === 'play') {
    ctx.globalAlpha = Math.min(1, S.bannerT * 3);
    outlinedText(S.banner, W / 2, groundY + 26, 21, '#ffe14d');
    ctx.globalAlpha = 1;
  }

  // Red edge when Mak is close.
  if (S.mode === 'play' && S.gap < 14) {
    const a = (1 - S.gap / 14) * (0.35 + 0.15 * Math.sin(S.t * 10));
    const g = ctx.createLinearGradient(0, 0, W * 0.35, 0);
    g.addColorStop(0, `rgba(255,30,60,${a})`);
    g.addColorStop(1, 'rgba(255,30,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W * 0.35, H);
  }
}
