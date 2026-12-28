/*
 * Lari Dari Mak! — an endless runner. You did something wrong, Mak saw, and the selipar is in her hand.
 * The game world is drawn on canvas. World units: the view is ~400 units tall
 * in landscape, 460 units wide in portrait; heights of things are measured upward from the ground line.
 *
 * This file starts the game and runs the frame loop. See README.md for what each module does.
 */
import { initInput } from './input.js';
import './install.js';
import { render } from './render.js';
import { S, player } from './state.js';
import { initUi, newCrime, show, startGame, toggleMute, togglePause, updateHud, updateMuteButtons } from './ui.js';
import { update } from './update.js';
import { $, isTouch } from './utils.js';
import { groundY, resizeViewport, W } from './viewport.js';

function resize() {
  const height = groundY-player.y;
  resizeViewport();
  player.x = Math.min(W * 0.38, 280);
  player.y = groundY - (player.onGround ? 0 : height);
}

let last = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min(1 / 30, (now - last) / 1000));
  last = now;
  if (!S.paused && S.mode !== 'over' && S.mode !== 'revive') update(dt);
  render();
  if (S.mode === 'play' || S.mode === 'caught') updateHud();
  requestAnimationFrame(frame);
}

// ---------- Boot ----------
initUi();
initInput({ startGame, togglePause, toggleMute });
window.addEventListener('resize', resize);
resize();
player.y = groundY;
newCrime();
$('bestStart').textContent = S.best + 'm';
$('controlsText').textContent = isTouch
  ? 'Ketik untuk lompat, ketik lagi di udara untuk lompat dua kali. Leret ↓ untuk tunduk atau turun cepat.'
  : 'SPACE / ↑ lompat · Tekan lagi untuk lompat dua kali · ↓ / S tunduk · P rehat';
updateMuteButtons();
show('start');
requestAnimationFrame(frame);

// Handy for testing in the console.
window.__ldm = { S, player };
