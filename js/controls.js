// Player actions: jump and duck (slide).
import { G, JUMP_V, SLIDE_TIME } from './config.js';
import { Sound } from './sound.js';
import { S, player, particles } from './state.js';

export function doJump() {
  if (S.mode !== 'play' || S.paused) return;
  const p = player;
  if (p.onGround || p.airJump) {
    const double = !p.onGround;
    if (double) particles(p.x, p.y, 8, '#fff0aa', 90, 90);
    p.airJump = !double;
    p.fastFall = false;
    S.lastAction = S.t;
    p.sliding = false;
    p.slideT = 0;
    p.holdSlide = false;
    p.wantSlide = false;
    // Keep the second jump within view on short landscape screens.
    p.vy = double ? -Math.min(JUMP_V * 0.82, Math.sqrt(2 * G * Math.max(0, p.y - 85))) : -JUMP_V;
    p.onGround = false;
    Sound.jump();
  } else if (p.vy > 0 && !p.wantSlide) {
    p.jumpBuffer = 0.14; // pressed just before landing: jump as soon as we land
  }
}

export function startSlide() {
  const p = player;
  if (!p.onGround) {
    p.fastFall = true;
    p.wantSlide = true;
    return;
  }
  if (!p.sliding) Sound.slide();
  p.sliding = true;
  p.slideT = SLIDE_TIME;
}

export function doSlide() {
  if (S.mode !== 'play' || S.paused) return;
  S.lastAction = S.t;
  player.jumpBuffer = 0;
  player.holdSlide = true;
  startSlide();
}

export function swipeDown() {
  if (S.mode !== 'play' || S.paused) return;
  // Reverse a rising jump immediately and override any queued jump on landing.
  player.jumpBuffer = 0;
  player.vy = Math.max(0, player.vy);
  doSlide();
}

export function endSlide() {
  player.holdSlide = false;
}
