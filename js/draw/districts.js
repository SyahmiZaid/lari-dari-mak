import { S } from '../state.js';
import { ctx as c, W, groundY as base } from '../viewport.js';
import { hash } from '../utils.js';
import { FONT } from '../config.js';
import { circle, line, shade } from './helpers.js';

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
export function citySkyline() {
  const tw = 78,
    off = S.scroll * 0.12;
  for (let i = Math.floor(off / tw) - 1; i < Math.floor((W + off) / tw) + 1; i++) {
    const x = i * tw - off,
      rows = 5 + Math.floor(hash(i + 6) * 7),
      top = base - 48 - rows * 20;
    block(x, top, tw - 4, base - top, '#2e315c');
    windows(x + 8, top + 6, 4, rows, i);
  }
  const x = W * 0.58 + Math.sin((S.scroll - 37500) * 0.00045) * W * 0.21 - 42;
  const top = Math.max(48, base - 320);
  for (const dx of [0, 79]) {
    const cx = x + dx;
    block(cx - 1, top - 34, 2, 40, '#c1e7ff');
    circle(cx, top - 34, 2.5, '#ff3958');
    for (let j = 0; j * 7 + top < base; j++) {
      const width = Math.min(27, 5 + Math.floor(j / 3) * 5);
      block(cx - width, top + j * 7, width * 2, 7, '#7295bb');
      block(cx - width - 2, top + j * 7, width * 2 + 4, 2, '#c4e3f2');
      block(cx - 4, top + j * 7, 8, 6, '#496b9d');
    }
  }
  block(x + 24, top + 113, 32, 9, '#c6eaff');
}
export function district(ph) {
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
      const rows = S.zone === 3 ? 3 + n : 2;
      const top = y - 76 - rows * 20;
      block(x, top, tw - 4, y - top, S.zone === 3 ? ['#925d79', '#806389', '#a36c5d', '#647096'][n] : '#34335e');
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
