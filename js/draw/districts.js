import { S } from '../state.js';
import { ctx as c, W, groundY as base } from '../viewport.js';
import { hash } from '../utils.js';
import { FONT } from '../config.js';
import { circle, ellipse, line, shade } from './helpers.js';

function block(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function sign(x, y, w, label, color) {
  block(x, y, w, 22, color);
  c.font = '800 12px ' + FONT;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#fff9c5';
  c.fillText(label, x + w / 2, y + 12, w - 8);
}
function windows(x, y, cols, rows, i) {
  for (let r = 0; r < rows; r++)
    for (let j = 0; j < cols; j++) {
      block(x + j * 16, y + r * 20, 10, 13, hash(i * 7 + r * 13 + j) > 0.55 ? '#ffdf93' : '#343760');
    }
}
// Local landmark coordinates place the tip at y=0 and street level at y=300.
function twinTowers() {
  for (const x of [-37, 37]) {
    block(x - 1, 0, 2, 36, '#a3bad2');
    circle(x, 0, 2, '#ff9696');
    for (let y = 28; y < 300; y += 10) {
      const r = Math.min(26, 5 + 5 * Math.floor((y - 28) / 20));
      block(x - r, y, 2 * r, 10, '#6380a6');
      block(x - r, y, r, 10, '#7796ba');
      block(x - r - 1, y, 2 * r + 2, 2, '#a0b6ca');
    }
  }
  block(-13, 133, 26, 7, '#acc2d7');
  c.strokeStyle = '#8ca8c7';
  c.lineWidth = 2;
  line(-12, 156, 0, 139);
  line(12, 156, 0, 139);
}

function menaraKL() {
  block(-2, 0, 4, 90, '#aeb2cf');
  for (let y = 6; y < 55; y += 14) block(-2, y, 4, 7, '#c97689');
  block(-7, 80, 14, 220, '#858fb6');
  block(-7, 80, 5, 220, '#afb4ce');
  ellipse(0, 88, 26, 21, '#8b94bb');
  ellipse(0, 81, 32, 13, '#beb7cb');
  ellipse(0, 78, 31, 10, '#575888');
  ellipse(0, 74, 30, 7, '#d2b398');
  circle(0, 0, 2, '#ff9696');
}

function merdeka118() {
  function facet(color, ...points) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.fillStyle = color;
    c.fill();
  }
  facet('#93b6d1', [18, 0], [18, 105], [7, 83]);
  facet('#55749e', [-36, 300], [-25, 107], [18, 61], [35, 300]);
  facet('#79a3bd', [-25, 107], [18, 61], [-8, 172]);
  facet('#638eb2', [-8, 172], [25, 163], [18, 61]);
  facet('#47709a', [-8, 172], [35, 300], [25, 163]);
  facet('#7092ad', [-8, 172], [-36, 300], [5, 300]);
}

const landmarks = [twinTowers, menaraKL, merdeka118];
export function citySkyline() {
  // One continuous pan. Each landmark clears the viewport in 180 metres.
  const metres = S.dist - 1500;
  const span = W + 160;
  const off = metres * span / 180;
  const scale = Math.min(1.2, (base - 48) / 300);
  for (let i = Math.floor(off / 112); i * 112 < off + W; i++) {
    const x = i * 112 - off;
    const h = (56 + hash(i) * 72) * scale;
    const w = 52 + hash(i + 7) * 46;
    block(x, base - h, w, h, '#393961');
    for (let j = 0; j < 6; j++) {
      if (hash(i * 6 + j) > 0.5)
        block(x + 10 + (j % 2) * 18, base - h + 9 + Math.floor(j / 2) * 12, 9, 4, '#82718a');
    }
  }
  const index = Math.floor(metres / 210);
  const x = W + 80 - (metres % 210) * span / 180;
  if (!landmarks[index] || x < -80) return;
  c.save();
  c.translate(x, base - 300 * scale);
  c.scale(scale, scale);
  landmarks[index]();
  c.restore();
}

function cityStreet() {
  const off = S.scroll * 0.32;
  const y = base - 20;
  block(0, y, W, 20, '#313253');
  for (let i = Math.floor(off / 460); i * 460 < off + W; i++) {
    const x = i * 460 - off + 80;
    if (i % 3 === 0) {
      block(x, y - 60, 90, 60, '#41496c');
      block(x + 5, y - 54, 80, 48, '#515d7b');
      block(x - 6, y - 64, 102, 6, '#757697');
      block(x + 10, y - 58, 70, 3, '#b59c90');
      block(x + 14, y - 16, 62, 5, '#303451');
      for (const dx of [18, 68]) block(x + dx, y - 11, 4, 11, '#303451');
    } else {
      block(x - 4, y - 50, 8, 50, '#393152');
      circle(x, y - 65, 26, '#305060');
      circle(x - 18, y - 52, 19, '#305060');
      circle(x + 15, y - 53, 21, '#294458');
    }
  }
}
export function district(ph) {
  if (S.zone === 4) return cityStreet();
  const tw = S.zone === 1 ? 154 : 128,
    off = S.scroll * 0.52;
  const shift = Math.floor(off / tw);
  c.save();
  c.globalAlpha = 0.86;
  for (let i = shift - 1; i <= shift + W / tw + 1; i++) {
    const x = i * tw - off,
      y = base - 25;
    const n = Math.floor(hash(i + 2) * 4);
    if (S.zone === 1) {
      const paint = shade(['#f5c5a2', '#f5a6b8', '#c9deb0', '#afdcea'][n], ph);
      block(x, y - 120, tw - 3, 120, paint);
      block(x - 3, y - 127, tw + 4, 12, '#a3444f');
      block(x + 9, y - 101, 48, 33, '#414168');
      block(x + 67, y - 101, 72, 33, '#525475');
      block(x + 10, y - 47, 92, 47, '#726684');
      block(x + 110, y - 47, 30, 47, '#9b675f');
      block(x - 2, y - 61, tw, 11, '#9c5543');
      for (let k = 0; k < 6; k++) block(x + 10, y - 45 + k * 8, 92, 2, '#a09ba3');
    } else if (S.zone === 2) {
      const paint = ['#c03565', '#228a9e', '#8d5798', '#ca4c41'][n];
      block(x + 3, y - 95, 5, 95, '#71505a');
      block(x + 120, y - 95, 5, 95, '#71505a');
      c.fillStyle = paint;
      c.beginPath();
      c.moveTo(x - 3, y - 92);
      c.lineTo(x + 65, y - 137);
      c.lineTo(x + 130, y - 92);
      c.fill();
      for (let j = 0; j < 8; j++) block(x + j * 16, y - 93, 16, 13, j % 2 ? paint : '#ffefc2');
      sign(x + 10, y - 77, 106, ['SATAY', 'MURTABAK', 'AIR BALANG', 'APAM BALIK'][n], paint);
      block(x + 4, y - 35, 120, 35, paint);
      for (let k = 0; k < 6; k++) circle(x + 15 + k * 19, y - 41, 7, k % 2 ? '#ffc641' : '#ff8949');
      c.strokeStyle = '#584466';
      c.lineWidth = 1.5;
      for (let k = 0; k < 6; k++) {
        const xx = x + (k * tw) / 6,
          yy = y - 163 + 14 * Math.sin((k * Math.PI) / 6);
        line(xx, yy, xx + tw / 6, y - 163 + 14 * Math.sin(((k + 1) * Math.PI) / 6));
        circle(xx, yy + 4, 4, '#fff6bb');
      }
    } else {
      const rows = 3 + n;
      const top = y - 76 - rows * 20;
      block(x, top, tw - 4, y - top, ['#925d79', '#806389', '#a36c5d', '#647096'][n]);
      block(x - 1, top - 5, tw, 6, '#dbb295');
      windows(x + 9, top + 5, 7, rows, i);
      sign(
        x + 4,
        y - 71,
        tw - 12,
        ['KOPITIAM', 'KEDAI BUKU', 'RESTORAN MAMAK', 'KLINIK'][n],
        ['#994451', '#2c539b', '#b06320', '#27766b'][n],
      );
      block(x + 8, y - 46, tw - 20, 46, '#392843');
      for (let j = 0; j < 5; j++) block(x + 12 + 21 * j, y - 42, 17, 31, '#e7b283');
    }
  }
  c.restore();
}
