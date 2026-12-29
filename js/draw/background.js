// The scenery: sky, hills, coconut trees, kampung houses, fence, lamps and ground.
// The sky goes from afternoon to Maghrib to night as you run further (the "day phase").
import { FONT } from '../config.js';
import { citySkyline, district } from './districts.js';
import { S } from '../state.js';
import { clamp, hash, lerp } from '../utils.js';
import { ctx, groundY, H, W } from '../viewport.js';
import { circle, ellipse, line, mix, shade, tri } from './helpers.js';

export function dayPhase() {
  return S.mode === 'start' ? 0.18 : clamp(S.dist / 1400, 0, 1);
}

function drawSky(ph) {
  const g = ctx.createLinearGradient(0, 0, 0, groundY);
  g.addColorStop(0, tri(['#4fb8ff', '#ff7e5f', '#141a3f'], ph));
  g.addColorStop(1, tri(['#c8f0ff', '#ffd36e', '#5b3f7d'], ph));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, groundY + 2);

  // Sun sets as you run further; Maghrib, then night.
  if (ph < 0.75) {
    const sunY = lerp(groundY - 260, groundY - 20, clamp(ph / 0.7, 0, 1));
    ctx.globalAlpha = 0.25;
    circle(W * 0.78, sunY, 48, '#fff3b0');
    ctx.globalAlpha = 1;
    circle(W * 0.78, sunY, 30, mix('#fff6b0', '#ff8c3c', clamp(ph * 1.6, 0, 1)));
  }
  if (ph > 0.55) {
    const a = clamp((ph - 0.55) / 0.3, 0, 1);
    ctx.globalAlpha = a;
    for (let i = 0; i < 40; i++) {
      const tw = 0.6 + 0.4 * Math.sin(S.t * 3 + i);
      circle(hash(i) * W, hash(i + 99) * (groundY - 120), 1.3 * tw, '#ffffff');
    }
    const mx = W * 0.22, my = Math.max(40, groundY - 250);
    circle(mx, my, 18, '#fffbe0');
    circle(mx + 8, my - 5, 16, tri(['#4fb8ff', '#ff7e5f', '#141a3f'], ph));
    ctx.globalAlpha = 1;
  }
  // Clouds.
  ctx.globalAlpha = 0.85 * (1 - clamp((ph - 0.6) / 0.3, 0, 1));
  if (ctx.globalAlpha > 0) {
    const cloud = tri(['#ffffff', '#ffd9c2', '#6d5a8a'], ph);
    for (let i = 0; i < 4; i++) {
      const span = W + 200;
      const x = ((((hash(i + 40) * span - S.scroll * 0.05) % span) + span) % span) - 100;
      const y = groundY - 200 - hash(i + 50) * Math.min(160, groundY - 230);
      circle(x, y, 18, cloud);
      circle(x + 20, y - 8, 22, cloud);
      circle(x + 44, y, 17, cloud);
      ctx.fillStyle = cloud;
      ctx.fillRect(x, y, 44, 14);
    }
  }
  ctx.globalAlpha = 1;
}

function drawHills(ph) {
  ctx.fillStyle = tri(['#7cc576', '#b0606b', '#232a4f'], ph);
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= W + 20; x += 20) {
    const wx = x + S.scroll * 0.12;
    ctx.lineTo(x, groundY - 80 - 30 * Math.sin(wx * 0.005) - 18 * Math.sin(wx * 0.013 + 1));
  }
  ctx.lineTo(W + 20, groundY);
  ctx.fill();
}

function drawCoconut(x, y, h, col, lean) {
  ctx.strokeStyle = col;
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 22, y - h * 0.5, x + lean * 10, y - h);
  ctx.stroke();
  const tx = x + lean * 10, ty = y - h;
  ctx.lineWidth = 4;
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.62;
    const ex = tx + Math.cos(a) * 44, ey = ty + Math.sin(a) * 30 + 22;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * 30, ty + Math.sin(a) * 34 - 8, ex, ey);
    ctx.stroke();
  }
  circle(tx - 3, ty + 4, 4, col);
  circle(tx + 4, ty + 5, 4, col);
}

function drawTrees(ph) {
  const f = 0.3, tw = 140, off = S.scroll * f, first = Math.floor(off / tw) - 1;
  const col = tri(['#2f7d4a', '#5b3a4a', '#141a33'], ph);
  for (let i = first; i < first + W / tw + 3; i++) {
    if (hash(i) < 0.35) continue;
    const x = i * tw - off + hash(i + 7) * 60;
    drawCoconut(x, groundY - 30, 110 + hash(i + 3) * 50, col, hash(i + 5) > 0.5 ? 1 : -1);
  }
}

function drawRumah(x, base, i, ph, night) {
  const walls = ['#c98b5a', '#e6c27a', '#9fc7a8', '#e9a3a3', '#a7c4e6'];
  const wall = walls[Math.floor(hash(i + 11) * walls.length)];
  const isKedai = hash(i + 17) > 0.82;
  const w = 150, bodyH = 70, stilt = isKedai ? 0 : 22;
  const top = base - stilt - bodyH;
  const win = night > 0 ? mix('#5a3e2b', '#ffd86b', night) : '#5a3e2b';

  if (!isKedai) {
    ctx.fillStyle = shade('#6d4c33', ph);
    for (const k of [6, w / 2 - 3, w - 12]) ctx.fillRect(x + k, base - stilt, 6, stilt);
    // tangga (stairs)
    ctx.strokeStyle = shade('#6d4c33', ph);
    ctx.lineWidth = 3;
    line(x + 96, base - stilt, x + 112, base);
    line(x + 110, base - stilt, x + 126, base);
  }
  ctx.fillStyle = shade(wall, ph);
  ctx.fillRect(x, top, w, bodyH);
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1;
  for (let yy = top + 10; yy < top + bodyH; yy += 10) line(x, yy, x + w, yy);

  if (isKedai) {
    // Kedai runcit: flat roof, striped awning, signboard.
    ctx.fillStyle = shade('#f4f1e8', ph);
    ctx.fillRect(x - 4, top - 26, w + 8, 24);
    ctx.fillStyle = shade('#c0392b', ph);
    ctx.font = `800 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KEDAI RUNCIT', x + w / 2, top - 13);
    for (let s = 0; s < 10; s++) {
      ctx.fillStyle = shade(s % 2 ? '#ffffff' : '#2e86de', ph);
      ctx.fillRect(x + s * 15, top, 15, 12);
    }
    ctx.fillStyle = win;
    ctx.fillRect(x + 14, top + 22, w - 28, 40);
    ctx.fillStyle = shade('#e67e22', ph);
    for (let b = 0; b < 6; b++) ctx.fillRect(x + 20 + b * 19, top + 44, 12, 18);
    return;
  }
  // Roof (zinc or genting).
  ctx.fillStyle = shade(hash(i + 5) > 0.5 ? '#b5483a' : '#8d99a6', ph);
  ctx.beginPath();
  ctx.moveTo(x - 14, top + 2);
  ctx.lineTo(x + w / 2, top - 46);
  ctx.lineTo(x + w + 14, top + 2);
  ctx.closePath();
  ctx.fill();
  // Windows with open shutters, door.
  for (const wx of [x + 18, x + 60]) {
    ctx.fillStyle = win;
    ctx.fillRect(wx, top + 16, 24, 26);
    ctx.fillStyle = shade('#7a4e2d', ph);
    ctx.fillRect(wx - 9, top + 16, 8, 26);
    ctx.fillRect(wx + 25, top + 16, 8, 26);
  }
  ctx.fillStyle = shade('#7a4e2d', ph);
  ctx.fillRect(x + 104, top + 18, 24, bodyH - 18);
}

function drawHouses(ph) {
  const f = 0.55, tw = 210, off = S.scroll * f, first = Math.floor(off / tw) - 1;
  const night = clamp((ph - 0.5) / 0.35, 0, 1);
  for (let i = first; i < first + W / tw + 3; i++) {
    if (hash(i * 3.1) < 0.15) continue;
    drawRumah(i * tw - off + hash(i + 1) * 40, groundY - 26, i, ph, night);
  }
}

function drawFence(ph) {
  const off = (S.scroll * 0.85) % 26;
  ctx.fillStyle = shade('#efe2c4', ph);
  ctx.fillRect(0, groundY - 24, W, 4);
  ctx.fillRect(0, groundY - 14, W, 4);
  for (let x = -off; x < W + 26; x += 26) {
    ctx.fillRect(x, groundY - 30, 6, 26);
  }
}

function drawLamps(ph) {
  const city = S.zone === 4;
  const tw = city ? 920 : 560, off = city ? S.scroll * 0.32 : S.scroll, first = Math.floor(off / tw) - 1;
  const night = clamp((ph - 0.5) / 0.35, 0, 1);
  for (let i = first; i < first + W / tw + 3; i++) {
    const x = i * tw - off + 300;
    ctx.fillStyle = shade('#4a4f5c', ph);
    ctx.fillRect(x, groundY - 160, 5, 160);
    ctx.fillRect(x - 2, groundY - 162, 30, 5);
    if (night > 0) {
      ctx.globalAlpha = (city ? 0.14 : 0.35) * night;
      circle(x + 26, groundY - 150, 34, '#ffe9a8');
      ctx.globalAlpha = 1;
    }
    ellipse(x + 26, groundY - 155, 7, 4, night > 0 ? mix('#cccccc', '#fff6c8', night) : '#cccccc');
  }
}

function drawGround(ph) {
  ctx.fillStyle = shade('#d08a57', ph);
  ctx.fillRect(0, groundY, W, H - groundY + 2);
  ctx.fillStyle = shade('#6cbf4f', ph);
  ctx.fillRect(0, groundY - 6, W, 9);
  // Grass tufts & stones scrolling with the ground.
  const tw = 46, off = S.scroll, first = Math.floor(off / tw) - 1;
  for (let i = first; i < first + W / tw + 3; i++) {
    const x = i * tw - off + hash(i) * 30;
    ellipse(x, groundY + 16 + hash(i + 2) * Math.min(50, H - groundY - 30), 4 + hash(i + 3) * 4, 2.5, shade('#b06f43', ph));
    if (hash(i + 9) > 0.6) {
      ctx.strokeStyle = shade('#4f9e3a', ph);
      ctx.lineWidth = 2;
      line(x, groundY - 4, x - 3, groundY - 11);
      line(x + 3, groundY - 4, x + 4, groundY - 12);
    }
  }
}

/** Draws the whole background, back to front. */
export function drawBackground(ph) {
  drawSky(ph);
  if (S.zone!==4) drawHills(ph);
  if (S.zone<3) drawTrees(ph);
  if (S.zone===4) citySkyline();
  if (S.zone===0) drawHouses(ph);
  else district(ph);
  if (S.zone<2) drawFence(ph);
  drawLamps(ph);
  drawGround(ph);
  if (S.zone>0) {
    ctx.fillStyle=shade('#786d78',ph);
    ctx.fillRect(0,groundY,W,H-groundY);
    ctx.fillStyle=S.zone===4?'#a29bae':'#efe1b4';
    for(let x=-(S.scroll%76);x<W;x+=76) ctx.fillRect(x,groundY+11,39,3);
  }
  if (H-groundY>135) {
    const fade=ctx.createLinearGradient(0,groundY+35,0,H);
    fade.addColorStop(0,'#27193700');
    fade.addColorStop(1,'#21143999');
    ctx.fillStyle=fade;
    ctx.fillRect(0,groundY+35,W,H-groundY-35);
    // Keep the near kerb steady in KL on tall phone screens.
    if (S.zone===4) {
      ctx.fillStyle='#615875';
      ctx.fillRect(0,H-67,W,10);
      ctx.fillStyle=shade('#6b5971',ph);
      ctx.fillRect(0,H-57,W,57);
      return;
    }
    // Along the near edge, leaves or the kerb race past the camera.
    const off = S.scroll*1.12;
    for(let i=Math.floor(off/66)-1;i<(off+W)/66+1;i++) {
      const x=i*66-off;
      if (S.zone===0) {
        for(let j=0;j<6;j++) {
          const h = 30+hash(i+j)*26;
          ellipse(x+j*12,H-8,14,h,shade(j%2?'#326c51':'#2a5847',ph),hash(i*j)-0.5);
        }
      } else {
        ctx.fillStyle=i%2?'#dfa444':'#302a45';
        ctx.fillRect(x,H-67,67,10);
        ctx.fillStyle=shade('#6b5971',ph);
        ctx.fillRect(x,H-57,65,57);
      }
    }
  }
}
