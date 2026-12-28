// Web Audio effects and locally bundled music and dialogue.

export const Sound = (() => {
  let ac = null;
  let muted = localStorage.getItem('ldm-muted') === '1';
  const music = new Audio('assets/chase.mp3');
  music.loop = true;
  const lines = Array.from({ length: 5 }, (_, i) => new Audio('assets/mak-' + i + '.mp3'));
  let speaking = null,
    running = false;
  function sync() {
    music.volume = speaking ? 0.09 : 0.24;
    if (running && !muted) music.play().catch(() => {});
    else music.pause();
    if (speaking) {
      if (muted || document.hidden || (!running && speaking !== lines[4])) speaking.pause();
      else
        speaking.play().catch(() => {
          speaking = null;
          music.volume = 0.24;
        });
    }
  }
  function stopVoice() {
    if (speaking) speaking.pause();
    speaking = null;
    music.volume = 0.24;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      music.pause();
      speaking?.pause();
    } else if (running) sync();
  });
  for (const voice of lines)
    voice.onended = () => {
      if (speaking === voice) stopVoice();
    };
  function ensure() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ac = null;
      }
    }
    if (ac && ac.state === 'suspended') ac.resume();
  }
  function tone(f, d, type = 'square', v = 0.06, f2 = null, delay = 0) {
    if (muted || !ac) return;
    const t0 = ac.currentTime + delay;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    g.gain.setValueAtTime(v, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g).connect(ac.destination);
    o.start(t0);
    o.stop(t0 + d + 0.02);
  }
  return {
    ensure,
    run(active, reset = false) {
      running = active;
      if (reset) {
        stopVoice();
        music.currentTime = 0;
      }
      sync();
    },
    say(index) {
      if (muted) return;
      stopVoice();
      speaking = lines[index];
      speaking.currentTime = 0;
      sync();
    },
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      sync();
      localStorage.setItem('ldm-muted', muted ? '1' : '0');
      return muted;
    },
    jump: () => tone(380, 0.16, 'square', 0.045, 820),
    slide: () => tone(320, 0.14, 'triangle', 0.06, 140),
    kuih: () => {
      tone(988, 0.07, 'triangle', 0.07);
      tone(1319, 0.1, 'triangle', 0.07, null, 0.06);
    },
    hit: () => {
      tone(170, 0.3, 'sawtooth', 0.09, 60);
      tone(90, 0.12, 'square', 0.08, 40);
    },
    shield: () => {
      tone(660, 0.1, 'triangle', 0.07);
      tone(440, 0.18, 'triangle', 0.07, null, 0.08);
    },
    power: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'square', 0.04, null, i * 0.07)),
    warn: () => {
      tone(880, 0.08, 'square', 0.035);
      tone(880, 0.08, 'square', 0.035, null, 0.14);
    },
    whoosh: () => tone(220, 0.28, 'sine', 0.07, 900),
    caught: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, 'square', 0.05, null, i * 0.16)),
  };
})();
