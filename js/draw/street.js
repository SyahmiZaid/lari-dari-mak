import { ctx as c } from '../viewport.js';
import { S } from '../state.js';
import { FONT } from '../config.js';
import { circle, line, rrect } from './helpers.js';

const ink = '#32203f';
function box(x, y, w, h, r, color) {
  rrect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 1.7;
  c.stroke();
}
function wheel(x, r) {
  circle(x, -r, r, ink);
  circle(x, -r, r - 3, '#bcd2db');
  circle(x, -r, 3, ink);
  const a = S.scroll / r;
  c.strokeStyle = '#fff';
  c.lineWidth = 1.6;
  line(x, -r, x + (r - 3) * Math.sin(a), -r + (r - 3) * Math.cos(a));
}
export function bike(motor, mak = false) {
  wheel(11, 11);
  wheel(46, 11);
  c.lineWidth = 4;
  c.strokeStyle = motor ? '#fc522c' : '#39b5d2';
  line(11, -11, 30, -10);
  line(30, -10, 42, -26);
  line(11, -11, 22, -23);
  line(22, -23, 30, -10);
  c.strokeStyle = ink;
  line(46, -11, 40, -30);
  line(34, -30, 43, -30);
  if (motor) {
    box(4, -25, 30, 14, 6, '#ef3853');
    box(36, -29, 13, 13, 6, '#ffb922');
    circle(47, -24, 3, '#fff6ae');
  }
  box(12, -29, 19, 5, 2, ink);
  if (mak) return;
  if (motor) {
    box(0, -48, 15, 20, 2, '#52ce87');
    circle(7, -38, 4, '#fff');
  }
  box(16, -46, 15, 18, 6, motor ? '#2fa768' : '#ffcf43');
  c.strokeStyle = '#d48852';
  c.lineWidth = 5;
  line(25, -40, 37, -30);
  circle(26, -53, 10, ink);
  circle(26, -53, 9, '#ebaa73');
  circle(31, -52, 1.5, ink);
  box(15, -63, 23, 9, 4, motor ? '#31c473' : '#fff4cf');
  if (motor) box(14, -59, 8, 14, 3, '#31c473');
  else box(23, -48, 11, 3, 1, '#565060');
}
export function streetItem(kind, x, y, w) {
  c.save();
  c.translate(x, y);
  c.lineCap = 'round';
  if (kind === 'rider' || kind === 'basikal' || kind === 'myvi') {
    c.translate(w, 0);
    c.scale(-1, 1);
    if (kind === 'myvi') {
      box(10, -53, 59, 34, 12, '#fc4557');
      box(16, -48, 46, 20, 5, '#8edbf4');
      box(37, -48, 4, 20, 1, ink);
      box(1, -31, 88, 21, 7, '#f73b54');
      box(74, -26, 14, 7, 3, '#fff197');
      box(1, -27, 7, 10, 2, '#ff9e20');
      wheel(20, 11);
      wheel(69, 11);
    } else bike(kind === 'rider');
  } else if (kind === 'durian') {
    c.translate(18, -16);
    c.rotate(S.t * 4);
    box(-2, -22, 5, 11, 2, '#864024');
    c.beginPath();
    for (let i = 0; i < 28; i++) {
      const r = i % 2 ? 14 : 19;
      c.lineTo(r * Math.cos((i * Math.PI) / 14), r * Math.sin((i * Math.PI) / 14));
    }
    c.closePath();
    c.fillStyle = '#b7d53c';
    c.fill();
    c.strokeStyle = '#48581d';
    c.stroke();
    for (let i = 0; i < 4; i++) circle(i * 4 - 7, (i % 2) * 9 - 5, 2.5, '#729c29');
  } else if (kind === 'burger') {
    box(4, -47, 68, 36, 3, '#ffd549');
    for (const xx of [10, 62]) {
      box(xx, -80, 4, 34, 1, '#7b5264');
      wheel(xx, 8);
    }
    box(0, -86, 76, 18, 6, '#d52c43');
    c.font = '800 11px ' + FONT;
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    c.fillText('RAMLY', 38, -73);
    for (const xx of [15, 42]) {
      box(xx, -38, 20, 5, 2, '#ef8521');
      box(xx, -33, 20, 6, 3, '#74372b');
      box(xx, -27, 20, 6, 3, '#f77928');
    }
  } else if (kind === 'mercun') {
    // A child in the background sets off the firecrackers on the road.
    circle(10, -38, 11, '#efad70');
    box(0, -51, 21, 9, 4, ink);
    circle(14, -38, 1.5, ink);
    box(3, -26, 14, 15, 5, '#fac52f');
    box(4, -11, 13, 10, 2, '#2d70b3');
    for (let i = 0; i < 3; i++) {
      box(21 + i * 8, -19, 7, 19, 2, '#e9313c');
      circle(24 + i * 8, -20, 3, '#ffdd26');
    }
    c.strokeStyle = '#fff347';
    c.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + S.t * 4;
      line(35 + Math.cos(a) * 4, -34 + Math.sin(a) * 4, 35 + Math.cos(a) * 14, -34 + Math.sin(a) * 14);
    }
  }
  c.restore();
}
