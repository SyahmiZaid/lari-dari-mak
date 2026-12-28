// Game state, the player, and helpers that add speech, popups and particles.
import { BASE_SPEED, GAP_START } from './config.js';
import { pick, rand } from './utils.js';
import { CRIMES } from './words.js';
import { groundY } from './viewport.js';

function newRun() {
  return {
    zone: 0,
    combo: 0,
    maxCombo: 0,
    points: 0,
    dodges: 0,
    near: 0,
    revived: false,
    banked: false,
    boss: 0,
    nextBoss: 500,
    rage: 0,
    nextRage: 250,
    banner: '',
    bannerT: 0,
    lastAction: -10,
  };
}
export const player = {
  airJump: true,
  x: 200,
  y: 320,
  vy: 0,
  onGround: true,
  sliding: false,
  slideT: 0,
  holdSlide: false,
  fastFall: false,
  wantSlide: false,
  jumpBuffer: 0,
  invuln: 0,
  runPhase: 0,
};

export const S = {
  ...newRun(),
  mode: 'start', // start | play | revive | caught | over
  paused: false,
  t: 0,
  speed: 160,
  scroll: 0,
  dist: 0,
  kuih: 0,
  gap: GAP_START,
  shield: false,
  teh: 0,
  obstacles: [],
  pickups: [],
  projectiles: [],
  particles: [],
  popups: [],
  spawnT: 0,
  powerT: 0,
  throwT: 0,
  windup: null,
  makX: 100,
  makLine: null,
  makLineT: 0,
  nextLineT: 1,
  makArm: 0,
  shake: 0,
  caughtT: 0,
  overAt: 0,
  tiredSaid: false,
  introQueue: [],
  crime: pick(CRIMES),
  best: Number(localStorage.getItem('ldm-best')) || 0,
};

export function reset() {
  Object.assign(S, {
    ...newRun(),
    makArm: 0,
    t: 0,
    speed: BASE_SPEED,
    dist: 0,
    kuih: 0,
    gap: GAP_START,
    shield: false,
    teh: 0,
    obstacles: [],
    pickups: [],
    projectiles: [],
    particles: [],
    popups: [],
    spawnT: 1.4,
    powerT: rand(12, 18),
    throwT: rand(9, 11),
    windup: null,
    makLine: null,
    makLineT: 0,
    nextLineT: 3,
    shake: 0,
    caughtT: 0,
    tiredSaid: false,
    introQueue: ['ayam', 'jemuran', 'pasu'],
  });
  Object.assign(player, {
    airJump: true,
    y: groundY,
    vy: 0,
    onGround: true,
    sliding: false,
    slideT: 0,
    holdSlide: false,
    fastFall: false,
    wantSlide: false,
    jumpBuffer: 0,
    invuln: 0,
  });
}

export function makSay(text, dur = 2.2) {
  S.makLine = text;
  S.makLineT = dur;
}

export function popup(text, x, y, color = '#fff', size = 20) {
  S.popups.push({ text, x, y, color, size, life: 1 });
}

export function particles(x, y, n, color, spread = 120, up = 160) {
  for (let i = 0; i < n; i++) {
    S.particles.push({
      x,
      y,
      vx: rand(-spread, spread * 0.4),
      vy: rand(-up, -up * 0.2),
      r: rand(2, 4.5),
      color,
      life: rand(0.4, 0.8),
    });
  }
}
