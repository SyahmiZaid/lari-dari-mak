// The kid, Mak and the flying selipar.
import { S, player } from '../state.js';
import { equipped, profile } from '../progress.js';
import { bike } from './street.js';
import { clamp, lerp } from '../utils.js';
import { ctx, groundY, W } from '../viewport.js';
import { circle, ellipse, line, rrect } from './helpers.js';

export function drawKid() {
  const p = player;
  if (p.invuln > 0 && S.teh <= 0 && S.mode === 'play' && Math.floor(p.invuln * 14) % 2 === 0) return;
  const [, , shirt, shorts] = equipped('kid');
  const style = profile.wearing.kid;
  const skin = '#d9a06b',
    hair = '#2b1b12';
  ellipse(p.x, groundY + 2, 17, 3, '#27133045');
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (S.teh > 0) {
    // speed lines
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      const yy = -15 - k * 14,
        len = 30 + ((S.t * 400 + k * 37) % 30);
      line(-30, yy, -30 - len, yy);
    }
  }

  if (p.sliding) {
    ctx.strokeStyle = skin;
    ctx.lineWidth = 7;
    line(6, -8, 28, -5);
    line(4, -12, 26, -12);
    ellipse(30, -5, 5, 3.5, '#e8336d');
    ellipse(28, -12, 5, 3.5, '#e8336d');
    ctx.fillStyle = shorts;
    rrect(-6, -18, 16, 13, 4);
    ctx.fill();
    ctx.fillStyle = shirt;
    rrect(-28, -26, 26, 17, 7);
    ctx.fill();
    ctx.strokeStyle = skin;
    ctx.lineWidth = 6;
    line(-22, -14, -36, -4); // arm pushing the ground
    circle(-34, -30, 11, skin);
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(-34, -31, 11.5, Math.PI * 0.95, Math.PI * 1.95);
    ctx.fill();
    eyesWorried(-30, -31);
    if (style === 4) {
      ctx.fillStyle = '#ff7037';
      rrect(-46, -43, 24, 9, 4);
      ctx.fill();
    } else if (style === 3 || style === 5) {
      ctx.fillStyle = style === 3 ? '#262442' : '#ffcd2e';
      rrect(-44, -45, 20, 9, 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  const air = !p.onGround;
  const s = Math.sin(p.runPhase);
  if (air && !p.airJump) {
    ctx.strokeStyle = '#fff4ae';
    ctx.lineWidth = 2.2;
    line(-19, -21, -26, -5);
    line(-23, -33, -31, -14);
  }
  if (!air) ctx.translate(0, -Math.abs(s) * 2);
  else ctx.rotate(clamp(p.vy / 6000, -0.14, 0.14));
  const legA = air ? 0.7 : s * 0.85,
    legB = air ? -0.4 : -s * 0.85;
  const leg = (a, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    const kx = Math.sin(a) * 13,
      ky = -26 + Math.cos(a) * 13;
    const bend = air ? 0.9 : Math.max(0, -Math.sin(a)) * 0.9 + 0.15;
    const fx = kx + Math.sin(a - bend) * 13,
      fy = ky + Math.cos(a - bend) * 13;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    ellipse(fx + 3, fy, 5.5, 3.5, '#e8336d'); // selipar Jepun
  };
  const arm = (a, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    const ex = Math.sin(a) * 10,
      ey = -46 + Math.cos(a) * 10;
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.lineTo(ex, ey);
    ctx.lineTo(ex + Math.sin(a + 1.2) * 9, ey + Math.cos(a + 1.2) * 9);
    ctx.stroke();
  };

  leg(legB, '#c48d5c');
  arm(air ? 2.4 : -s * 1.1, '#c48d5c');
  ctx.fillStyle = shorts;
  rrect(-9, -32, 18, 11, 4);
  ctx.fill();
  ctx.fillStyle = shirt;
  rrect(-10, -52, 20, 23, 7);
  ctx.fill();
  ctx.fillStyle = '#e8336d';
  ctx.fillRect(-10, -42, 20, 3); // stripe on the baju
  if (style === 1) {
    ctx.fillStyle = '#ec5257';
    rrect(-17, -49, 10, 19, 4);
    ctx.fill();
    ctx.fillStyle = '#253776';
    ctx.fillRect(3, -50, 3, 13);
  }
  if (style === 2) {
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('7', 1, -40);
  }
  if (style === 3 || style === 5) {
    ctx.fillStyle = shorts;
    ctx.fillRect(-11, -37, 22, 11);
    for (let i = 0; i < 5; i++) circle(-8 + i * 4, -31, 1.4, '#ffdd55');
  }
  leg(legA, skin);
  arm(air ? 2.8 : s * 1.1, skin);
  // Head, looking back over the shoulder at Mak.
  circle(1, -61, 11.5, skin);
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(1, -62, 12, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  eyesWorried(4, -62);
  circle(1, -57, 2, '#ed826d');
  if (style === 3) {
    ctx.fillStyle = '#262442';
    rrect(-10, -82, 22, 14, 3);
    ctx.fill();
  } else if (style === 4) {
    ctx.fillStyle = '#291932';
    rrect(-14, -77, 29, 13, 6);
    ctx.fill();
    ctx.fillStyle = '#ff7037';
    ctx.fillRect(-13, -72, 27, 3);
    ctx.fillStyle = '#433759';
    ctx.fillRect(-13, -67, 9, 15);
  } else if (style === 5) {
    ctx.fillStyle = '#ffcc29';
    ctx.strokeStyle = '#9c5413';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, -68);
    ctx.lineTo(-12, -82);
    ctx.lineTo(-4, -76);
    ctx.lineTo(1, -85);
    ctx.lineTo(6, -76);
    ctx.lineTo(13, -82);
    ctx.lineTo(10, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    circle(1, -73, 2.5, '#dc1c66');
  }
  ellipse(7, -54, 3, 3.5, '#5a1e1e'); // panicked "O"
  if (S.gap < 18 && S.mode === 'play') {
    ellipse(-12, -70 + ((S.t * 30) % 8), 2.5, 4, '#7fd3ff'); // sweat
  }
  if (S.shield) {
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(S.t * 6);
    circle(0, -36, 42, '#ffffff');
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function eyesWorried(x, y) {
  ellipse(x, y, 3.4, 4, '#fff');
  ellipse(x + 7, y, 3.4, 4, '#fff');
  circle(x - 1.2, y + 0.5, 1.8, '#1b1b1b'); // pupils look back
  circle(x + 5.8, y + 0.5, 1.8, '#1b1b1b');
  ctx.strokeStyle = '#2b1b12';
  ctx.lineWidth = 1.8;
  line(x - 3, y - 7, x + 2, y - 5.5);
  line(x + 5, y - 5.5, x + 10, y - 7);
}

export function drawSlipper(x, y, rot, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  const [, , sole, strap] = equipped('shoe');
  ellipse(0, 0, 14, 6.5, sole);
  ellipse(0, -1, 12, 4.8, strap);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-7, -4);
  ctx.lineTo(4, 0);
  ctx.lineTo(-7, 4);
  ctx.stroke();
  ctx.restore();
}

export function drawMak() {
  const x = S.makX,
    y = groundY;
  const ph = S.t * 13;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const [, , baju, tudung] = equipped('mak');
  const skin = '#c98d5e',
    kain = '#5b2c6f';
  const motor = S.dist >= 1000 && S.mode === 'play';
  ellipse(0, 2, motor ? 34 : 18, 4, '#22163155');
  if (motor) ctx.translate(0, -16 + Math.sin(ph * 2) * 1.2);
  else ctx.translate(0, -Math.abs(Math.sin(ph)) * 2);

  // Feet under the kain.
  const run = S.mode === 'caught' && S.caughtT > 0.4 ? 0 : 1;
  ellipse(Math.sin(ph) * 9 * run, -3, 7, 3.5, '#4a2e22');
  ellipse(-Math.sin(ph) * 9 * run, -3, 7, 3.5, '#4a2e22');
  // Kain (batik skirt).
  ctx.fillStyle = kain;
  ctx.beginPath();
  ctx.moveTo(-14, -34);
  ctx.lineTo(14, -34);
  ctx.lineTo(17, -6);
  ctx.lineTo(-17, -6);
  ctx.closePath();
  ctx.fill();
  for (let k = 0; k < 5; k++) circle(-10 + k * 5, -22 + (k % 2) * 8, 2, '#d7a6e8');
  // Baju kurung (long top).
  ctx.fillStyle = baju;
  ctx.beginPath();
  ctx.moveTo(-12, -62);
  ctx.lineTo(12, -62);
  ctx.lineTo(18, -28);
  ctx.lineTo(-18, -28);
  ctx.closePath();
  ctx.fill();
  for (let k = 0; k < 6; k++) circle(-9 + (k % 3) * 9, -52 + Math.floor(k / 3) * 13, 2.2, '#f3c1ff');

  // Forward arm: pointing finger at you.
  ctx.strokeStyle = baju;
  ctx.lineWidth = 7;
  const point = Math.sin(S.t * 9) * 3;
  line(6, -56, 24, -50 + point);
  circle(27, -50 + point, 4, skin);

  // Throwing arm with the selipar: waves overhead, pulls back on windup, swings on throw.
  let armA = -2.0 + Math.sin(S.t * 10) * 0.45;
  if (S.windup) armA = lerp(-2.2, -3.0, clamp(S.windup.t / S.windup.dur, 0, 1));
  if (S.makArm > 0) armA = lerp(-0.1, -3, Math.max(0, (S.makArm - 0.13) / 0.11));
  if (S.mode === 'caught') armA = -1.6 + Math.sin(S.caughtT * 18) * 0.9;
  const sx = -4,
    sy = -58;
  const hx = sx + Math.cos(armA) * 22,
    hy = sy + Math.sin(armA) * 22;
  ctx.strokeStyle = baju;
  line(sx, sy, hx, hy);
  circle(hx, hy, 4, skin);
  const holding = !(S.projectiles.some((s) => !s.bounced && s.x < W) && S.mode === 'play');
  if (holding) drawSlipper(hx + Math.cos(armA) * 8, hy + Math.sin(armA) * 8, armA + Math.PI / 2);

  // Head with tudung.
  ctx.fillStyle = tudung;
  ctx.beginPath();
  ctx.moveTo(-15, -76);
  ctx.quadraticCurveTo(-19, -56, -14, -52);
  ctx.lineTo(16, -52);
  ctx.quadraticCurveTo(19, -60, 15, -76);
  ctx.closePath();
  ctx.fill();
  circle(0, -78, 14, tudung);
  ellipse(4, -75, 8, 9.5, skin);
  // Angry face.
  ellipse(2, -77, 2.2, 2.4, '#fff');
  ellipse(8.5, -77, 2.2, 2.4, '#fff');
  circle(3, -77, 1.3, '#111');
  circle(9.5, -77, 1.3, '#111');
  ctx.strokeStyle = '#2b1b12';
  ctx.lineWidth = 2;
  line(-1, -83, 4.5, -80);
  line(7, -80, 12, -83);
  const shout = 2.5 + Math.abs(Math.sin(S.t * 8)) * 2;
  ellipse(7, -69, 3.2, shout * 0.8, '#5a1e1e');
  if (motor) {
    ctx.translate(-24, 16);
    bike(true, true);
  }
  ctx.restore();

  // Anger mark.
  const pulse = (S.rage || S.boss ? 1.7 : 1) + Math.sin(S.t * 10) * 0.15;
  ctx.save();
  ctx.translate(x - 16, y - (motor ? 112 : 96));
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = '#ff2d55';
  ctx.lineWidth = 3;
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(a * 2, b * 6);
    ctx.quadraticCurveTo(a * 2, b * 2, a * 6, b * 2);
    ctx.stroke();
  }
  ctx.restore();
}
