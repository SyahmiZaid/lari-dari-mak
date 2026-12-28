// Obstacles (ayam, kucing, pasu, tong, longkang, jemuran) and pickups (kuih, teh ais, alasan).
import { FONT } from '../config.js';
import { streetItem } from './street.js';
import { S, player } from '../state.js';
import { ctx, groundY } from '../viewport.js';
import { circle, ellipse, emoji, line, rrect, shade } from './helpers.js';

export function drawObstacle(o, ph) {
  const gy = groundY;
  ctx.save();
  if (o.knocked) {
    ctx.translate(o.x + o.w / 2, gy - o.top / 2 + o.ky);
    ctx.rotate(o.rot);
    ctx.translate(-(o.x + o.w / 2), -(gy - o.top / 2));
  }
  switch (o.kind) {
    case 'durian': {
      const drop=Math.min(180,Math.max(0,o.x - player.x - 165)*1.2);
      ellipse(o.x+18,gy,15,4,'#351c3944');
      streetItem(o.kind,o.x,gy-drop,o.w);
      break;
    }
    case 'myvi': case 'mercun': case 'basikal': case 'rider': case 'burger':
      streetItem(o.kind,o.x,gy,o.w);
      break;
    case 'ayam': {
      const bob = o.knocked ? 0 : Math.abs(Math.sin(S.t * 14 + o.seed * 9)) * 3;
      emoji('🐔', o.x + o.w / 2, gy + 4 - bob, 40);
      break;
    }
    case 'kucing':
      emoji('🐈', o.x + o.w / 2, gy + 4, 42);
      if (!o.knocked) {
        ctx.fillStyle = '#fff';
        ctx.font = `800 ${12 + Math.sin(S.t * 3) * 2}px ${FONT}`;
        ctx.textAlign = 'left';
        ctx.fillText('z z Z', o.x + 30, gy - 40 - ((S.t * 10) % 6));
      }
      break;
    case 'pasu': {
      ctx.fillStyle = shade('#c0622f', ph);
      ctx.beginPath();
      ctx.moveTo(o.x + 2, gy - 22);
      ctx.lineTo(o.x + o.w - 2, gy - 22);
      ctx.lineTo(o.x + o.w - 6, gy);
      ctx.lineTo(o.x + 6, gy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = shade('#a24f22', ph);
      ctx.fillRect(o.x, gy - 25, o.w, 5);
      ellipse(o.x + 9, gy - 32, 7, 9, shade('#3f9b48', ph), -0.4);
      ellipse(o.x + o.w - 9, gy - 32, 7, 9, shade('#3f9b48', ph), 0.4);
      ellipse(o.x + o.w / 2, gy - 36, 6, 10, shade('#4cb556', ph));
      circle(o.x + 8, gy - 41, 4, '#ff5c8a');
      circle(o.x + o.w - 7, gy - 40, 4, '#ffcc00');
      circle(o.x + o.w / 2, gy - 46, 4.5, '#ff5c8a');
      break;
    }
    case 'tong': {
      ctx.fillStyle = shade('#2e8b57', ph);
      rrect(o.x + 2, gy - 44, o.w - 4, 44, 4);
      ctx.fill();
      ctx.fillStyle = shade('#246b44', ph);
      rrect(o.x - 1, gy - 51, o.w + 2, 9, 3);
      ctx.fill();
      circle(o.x + 8, gy - 2, 4, '#222');
      circle(o.x + o.w - 8, gy - 2, 4, '#222');
      if (!o.knocked) {
        ctx.strokeStyle = 'rgba(160,200,120,0.8)';
        ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          const bx = o.x + 6 + k * 11, by = gy - 56;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(bx + 5, by - 6, bx, by - 12);
          ctx.quadraticCurveTo(bx - 5, by - 18, bx, by - 22 - Math.sin(S.t * 4 + k) * 3);
          ctx.stroke();
        }
      }
      break;
    }
    case 'longkang': {
      ctx.fillStyle = '#8f8f8f';
      ctx.fillRect(o.x - 4, gy - 3, o.w + 8, 6);
      ctx.fillStyle = '#2f3a36';
      ctx.fillRect(o.x, gy - 2, o.w, 22);
      ctx.fillStyle = '#4f8a78';
      ctx.fillRect(o.x, gy + 9, o.w, 11);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(o.x + ((S.t * 30) % (o.w - 10)), gy + 11, 10, 2);
      break;
    }
    case 'jemuran': {
      const top = gy - 146;
      ctx.strokeStyle = shade('#8a6a4a', ph);
      ctx.lineWidth = 4;
      if (!o.knocked) {
        line(o.x, gy, o.x, top);
        line(o.x + o.w, gy, o.x + o.w, top);
      }
      ctx.strokeStyle = '#ddd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x, top + 4);
      ctx.quadraticCurveTo(o.x + o.w / 2, top + 12, o.x + o.w, top + 4);
      ctx.stroke();
      const sway = o.knocked ? 0 : Math.sin(S.t * 3 + o.seed * 5) * 2;
      // Kain batik.
      ctx.fillStyle = shade('#e67e22', ph);
      ctx.fillRect(o.x + 5 + sway, top + 8, 34, 94);
      ctx.fillStyle = shade('#8e2c0c', ph);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) circle(o.x + 14 + c * 16 + sway, top + 22 + r * 22, 5, shade('#8e2c0c', ph));
      }
      ctx.fillStyle = shade('#ffd166', ph);
      ctx.fillRect(o.x + 5 + sway, top + 96, 34, 6);
      // Baju (t-shirt).
      ctx.fillStyle = shade('#3fa7d6', ph);
      const bx = o.x + 44 + sway;
      ctx.beginPath();
      ctx.moveTo(bx, top + 10);
      ctx.lineTo(bx + 32, top + 10);
      ctx.lineTo(bx + 32, top + 24);
      ctx.lineTo(bx + 26, top + 22);
      ctx.lineTo(bx + 26, top + 58);
      ctx.lineTo(bx + 6, top + 58);
      ctx.lineTo(bx + 6, top + 22);
      ctx.lineTo(bx, top + 24);
      ctx.closePath();
      ctx.fill();
      // Pegs.
      ctx.fillStyle = '#ff5c8a';
      ctx.fillRect(o.x + 12 + sway, top + 4, 3, 8);
      ctx.fillRect(o.x + 30 + sway, top + 5, 3, 8);
      ctx.fillRect(bx + 14, top + 6, 3, 8);
      break;
    }
  }
  ctx.restore();
}

export function drawPickup(k) {
  const y = groundY - k.h + Math.sin(k.bob) * 3;
  ctx.save();
  if (k.taken) {
    ctx.globalAlpha = 1 - k.taken / 0.35;
    ctx.translate(k.x, y - k.taken * 120);
    ctx.scale(1 + k.taken * 2, 1 + k.taken * 2);
    ctx.translate(-k.x, -y);
  }
  if (k.kind === 'kuih') {
    // Kuih lapis: alternating red and cream layers.
    ctx.save();
    ctx.translate(k.x, y);
    ctx.rotate(Math.sin(k.bob * 0.7) * 0.15);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#fff1dc' : '#d81b60';
      ctx.fillRect(-10, -8 + i * 2.7, 20, 2.8);
    }
    ctx.strokeStyle = 'rgba(42,27,61,0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-10, -8, 20, 16.2);
    ctx.restore();
  } else if (k.kind === 'teh') {
    ctx.globalAlpha *= 0.3 + 0.15 * Math.sin(S.t * 6);
    circle(k.x, y, 24, '#ffe9a8');
    ctx.globalAlpha = k.taken ? 1 - k.taken / 0.35 : 1;
    // Teh ais ikat tepi: plastic bag with straw.
    ctx.fillStyle = 'rgba(196,120,60,0.9)';
    ctx.beginPath();
    ctx.moveTo(k.x - 4, y - 12);
    ctx.quadraticCurveTo(k.x - 16, y + 2, k.x - 9, y + 13);
    ctx.quadraticCurveTo(k.x, y + 17, k.x + 9, y + 13);
    ctx.quadraticCurveTo(k.x + 16, y + 2, k.x + 4, y - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(k.x - 7, y - 2, 4, 8);
    ctx.strokeStyle = '#ff2d55';
    ctx.lineWidth = 3;
    line(k.x + 1, y - 2, k.x + 7, y - 22);
    ctx.strokeStyle = '#f2f2f2';
    ctx.lineWidth = 2;
    line(k.x - 5, y - 13, k.x + 5, y - 13);
  } else {
    // Alasan: a speech bubble with "?!".
    ctx.globalAlpha *= 0.3 + 0.15 * Math.sin(S.t * 6);
    circle(k.x, y, 24, '#ffffff');
    ctx.globalAlpha = k.taken ? 1 - k.taken / 0.35 : 1;
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#2a1b3d';
    ctx.lineWidth = 2.5;
    rrect(k.x - 15, y - 12, 30, 22, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(k.x - 6, y + 9);
    ctx.lineTo(k.x - 9, y + 17);
    ctx.lineTo(k.x + 1, y + 9);
    ctx.fill();
    ctx.fillStyle = '#e8336d';
    ctx.font = `800 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?!', k.x, y);
  }
  ctx.restore();
}
