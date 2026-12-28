// Tap anywhere to jump, or swipe down to slide.
import { doJump, doSlide, endSlide, swipeDown } from './controls.js';
import { Sound } from './sound.js';
import { S } from './state.js';
import { $ } from './utils.js';
import { canvas } from './viewport.js';

// Pointer coordinates are CSS pixels, independent of the canvas scale.
const SWIPE_DISTANCE = 24;
const TAP_SLOP = 16;
const TAP_MS = 350;
let gesture = null;

export function clearPointers() {
  if (gesture?.sliding) endSlide();
  gesture = null;
}

function trackGesture(e) {
  if (gesture?.id !== e.pointerId || gesture.sliding) return;
  const dx = Math.abs(e.clientX - gesture.x);
  const dy = e.clientY - gesture.y;
  if (Math.hypot(dx, dy) > TAP_SLOP) gesture.tap = false;
  if (dy >= SWIPE_DISTANCE && dy > dx) {
    gesture.sliding = true;
    swipeDown();
  }
}

/** Hooks up touch and keyboard. The menu actions come from ui.js. */
export function initInput({ startGame, togglePause, toggleMute }) {
  canvas.addEventListener('pointerdown', (e) => {
    if (S.mode !== 'play' || S.paused || gesture || e.button !== 0) return;
    e.preventDefault();
    Sound.ensure();
    canvas.setPointerCapture(e.pointerId);
    gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, start: e.timeStamp, tap: true, sliding: false };
  });
  canvas.addEventListener('pointermove', trackGesture);
  canvas.addEventListener('pointerup', (e) => {
    if (gesture?.id !== e.pointerId) return;
    // A quick flick can finish before the first pointermove arrives.
    trackGesture(e);
    if (gesture.tap && e.timeStamp - gesture.start <= TAP_MS) doJump();
    clearPointers();
  });
  const cancel = (e) => {
    if (gesture?.id === e.pointerId) clearPointers();
  };
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('lostpointercapture', cancel);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    if (!$('panelScreen').hidden) {
      if (e.code === 'Escape') $('panelBack').click();
      return;
    }
    if (S.mode === 'revive') return;
    if (!$('boardScreen').hidden) {
      if (e.code === 'Escape') $('boardBack').click();
      return;
    }
    if (e.target instanceof HTMLInputElement) return; // typing a name, not playing
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement && S.mode !== 'play') return;
    const jumpKey = e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW';
    const slideKey = e.code === 'ArrowDown' || e.code === 'KeyS';
    if (jumpKey || slideKey) e.preventDefault();
    if (e.repeat) return;
    Sound.ensure();
    if (jumpKey && (S.mode === 'start' || (S.mode === 'over' && performance.now() - S.overAt > 700))) {
      startGame();
    } else if (jumpKey) doJump();
    else if (slideKey) doSlide();
    else if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
    else if (e.code === 'KeyM') toggleMute();
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') endSlide();
  });
}
