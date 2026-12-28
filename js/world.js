// Obstacles and pickups: spawning, hitboxes, and what happens when you hit something.
import { GAP_HIT } from './config.js';
import { Sound } from './sound.js';
import { S, player, makSay, particles, popup } from './state.js';
import { pick, rand } from './utils.js';
import { groundY, W } from './viewport.js';
import { HIT_LINES, MAK_HIT } from './words.js';

// top/bottom = height above ground of the hitbox; x is the left edge.
const OBST = {
  ayam: { w: 38, top: 36, bottom: 0 },
  pasu: { w: 32, top: 40, bottom: 0 },
  kucing: { w: 46, top: 28, bottom: 0 },
  tong: { w: 34, top: 50, bottom: 0 },
  longkang: { w: 64, top: 6, bottom: 0 },
  jemuran: { w: 80, top: 142, bottom: 44 },
  rider: { w: 56, top: 61, bottom: 0 },
  burger: { w: 76, top: 86, bottom: 0 },
  durian: { w: 36, top: 35, bottom: 0 },
  basikal: { w: 58, top: 62, bottom: 0 },
  myvi: { w: 90, top: 54, bottom: 0 },
  mercun: { w: 48, top: 52, bottom: 0 },
};
const localObstacles = [
  ['durian', 'basikal', 'mercun'],
  ['myvi', 'rider', 'basikal', 'mercun'],
  ['burger', 'durian', 'rider', 'burger'],
  ['myvi', 'rider', 'burger', 'basikal'],
  ['myvi', 'rider', 'mercun', 'burger'],
];

function addObstacle(kind, x) {
  const d = OBST[kind];
  S.obstacles.push({
    kind,
    x,
    w: d.w,
    top: d.top,
    bottom: d.bottom,
    vx: kind === 'ayam' ? rand(0, 50) : 0, // some chickens run at you
    knocked: false,
    ky: 0,
    kvy: 0,
    rot: 0,
    spin: 0,
    seed: Math.random(),
  });
}

function addKuihArc(cx) {
  const hs = [60, 100, 122, 100, 60];
  hs.forEach((h, i) => S.pickups.push({ kind: 'kuih', x: cx + (i - 2) * 38, h, bob: Math.random() * 6 }));
}

function addKuihRow(x, h, n) {
  for (let i = 0; i < n; i++) S.pickups.push({ kind: 'kuih', x: x + i * 34, h, bob: Math.random() * 6 });
}

export function spawnObstacle() {
  let kind = S.introQueue.shift();
  if (!kind) {
    const pool = ['ayam', 'pasu', 'kucing', 'tong', 'longkang', 'jemuran', 'jemuran', ...localObstacles[S.zone]];
    if (S.t > 25) pool.push('combo', 'combo');
    kind = pick(pool);
  }
  const x = W + 40;
  if (kind === 'combo') {
    addObstacle('ayam', x);
    addObstacle('ayam', x + 40);
    S.obstacles.at(-1).vx = S.obstacles.at(-2).vx;
    if (Math.random() < 0.5) addKuihArc(x + 40);
  } else {
    addObstacle(kind, x);
    const o = S.obstacles.at(-1);
    if (Math.random() < 0.5) {
      if (kind === 'jemuran') addKuihRow(x + 6, 14, 3);
      else addKuihArc(x + o.w / 2);
    }
  }
  // Next one: always leave room to land and jump again.
  S.spawnT = 0.97 + rand(0, 0.85) * (1 - Math.min(0.6, S.t / 120));

  // Sometimes a power-up halfway to the next obstacle.
  if (S.powerT <= 0 && S.spawnT > 1.05) {
    const kindP = !S.shield && Math.random() < 0.5 ? 'alasan' : 'teh';
    S.pickups.push({ kind: kindP, x: x + S.speed * S.spawnT * 0.5 + 30, h: 95, bob: 0 });
    S.powerT = rand(14, 22);
  } else if (Math.random() < 0.25 && S.spawnT > 1.2) {
    addKuihRow(x + 140, 16, 4);
  }
}

export function playerBox() {
  const p = player;
  return p.sliding ? { x: p.x - 26, y: p.y - 30, w: 52, h: 30 } : { x: p.x - 14, y: p.y - 62, w: 28, h: 60 };
}

export const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function hit(kind, x, y) {
  if (player.invuln > 0) return false;
  S.combo = 0;
  if (S.shield) {
    S.shield = false;
    player.invuln = 1;
    popup('"Adik yang buat!"', player.x, player.y - 90, '#fff', 22);
    makSay('Adik?! ...Eh, betul ke?');
    Sound.shield();
    return true;
  }
  S.gap -= GAP_HIT;
  player.invuln = 1.2;
  S.shake = 0.35;
  popup(pick(HIT_LINES[kind]), x, y, '#ffe14d', 26);
  if (S.gap > 0) makSay(pick(MAK_HIT), 1.6);
  Sound.hit();
  if (navigator.vibrate) navigator.vibrate(80);
  if (kind === 'ayam') particles(x, y, 14, '#ffffff', 160, 260);
  else if (kind === 'longkang') particles(x, groundY, 16, '#6ab7d8', 120, 260);
  else if (kind === 'pasu') particles(x, y, 12, '#c0622f', 150, 220);
  else particles(x, y, 10, '#ffe14d');
  return true;
}

export function knock(o, smash) {
  o.knocked = true;
  o.kvy = smash ? -700 : -520;
  o.spin = rand(-10, 10);
  if (smash) {
    popup('BOOM!', o.x + o.w / 2, groundY - 70, '#ffd27a', 24);
    particles(o.x + o.w / 2, groundY - 30, 8, '#ffd27a');
  }
}
