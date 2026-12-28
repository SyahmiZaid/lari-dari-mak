// Menus, pause, game over, sharing, the leaderboard screen and the in-game HUD.
import { GAP_MAX } from './config.js';
import { endSlide } from './controls.js';
import { clearPointers } from './input.js';
import { beginRun, fetchTop, leaderboardEnabled, submitScore } from './leaderboard.js';
import { Sound } from './sound.js';
import { challenge, exportCard, share, showChallenge } from './challenge.js';
import { openPanel, refreshProfile } from './panels.js';
import { finishRun, profile, revivePrice, spendRevive, zones } from './progress.js';
import { S, player, makSay, reset } from './state.js';
import { $, clamp, pick } from './utils.js';
import { CRIMES, PUNISH } from './words.js';

const hud = $('hud');
const screens = {
  panel: $('panelScreen'),
  revive: $('reviveScreen'),
  start: $('startScreen'),
  pause: $('pauseScreen'),
  over: $('overScreen'),
  board: $('boardScreen'),
};
export function show(name) {
  for (const [k, el] of Object.entries(screens)) el.hidden = k !== name;
  hud.hidden = name !== null && name !== 'pause';
  if (name) screens[name].scrollTop = 0;
}

export function newCrime() {
  S.crime = pick(CRIMES);
  $('crimeText').textContent = S.crime.c;
}

export function startGame() {
  Sound.ensure();
  clearPointers();
  if (document.activeElement) document.activeElement.blur();
  reset();
  S.ticket = beginRun();
  Sound.run(true, true);
  Sound.say(0);
  S.mode = 'play';
  S.paused = false;
  show(null);
  makSay(S.crime.l, 2.6);
  lastHud = {};
}

export function togglePause(force) {
  if (S.mode !== 'play') return;
  S.paused = force ?? !S.paused;
  if (S.paused) {
    endSlide();
    clearPointers();
  }
  Sound.run(!S.paused);
  show(S.paused ? 'pause' : null);
}

export function toggleMute() {
  Sound.ensure();
  Sound.toggle();
  updateMuteButtons();
}
export function updateMuteButtons() {
  document.querySelectorAll('.muteBtn').forEach((b) => (b.textContent = Sound.muted ? '🔇' : '🔊'));
}

export function startCaught() {
  clearPointers();
  if (!S.revived && profile.coins >= revivePrice) {
    S.mode = 'revive';
    Sound.run(false);
    $('reviveInfo').textContent = Math.floor(S.dist) + 'm · Baki ' + profile.coins + ' kuih';
    $('reviveBtn').textContent = 'Sambung · 🍰 ' + revivePrice;
    show('revive');
    return;
  }
  caught();
}

function revive() {
  if (S.mode !== 'revive' || !spendRevive(S)) return;
  S.mode = 'play';
  S.gap = 24;
  S.obstacles = [];
  S.projectiles = [];
  S.windup = null;
  S.spawnT = 1.6;
  S.throwT = 2;
  S.shake = 0;
  player.invuln = 2;
  player.holdSlide = false;
  Sound.run(true);
  Sound.power();
  makSay('Eh, boleh lari lagi?!');
  show(null);
}
function caught() {
  show(null);
  Sound.run(true);
  S.mode = 'caught';
  S.caughtT = 0;
  S.gap = 0;
  makSay('HA! DAPAT PUN!', 3);
  Sound.caught();
  if (navigator.vibrate) navigator.vibrate([60, 60, 120]);
}

export function showGameOver() {
  if (S.banked) return;
  Sound.run(false, true);
  Sound.say(4);
  S.mode = 'over';
  S.overAt = performance.now();
  const d = Math.floor(S.dist);
  const isBest = d > S.best;
  if (isBest) {
    S.best = d;
    localStorage.setItem('ldm-best', String(d));
  }
  const { bonus, unlocked } = finishRun(S);
  refreshProfile();
  $('result').textContent = [
    S.points + ' mata',
    S.maxCombo + ' kombo',
    S.near + ' nyaris',
    bonus ? 'Misi +' + bonus + ' kuih' : '',
    ...unlocked.map((name) => '🏅 ' + name),
    challenge ? (d > challenge ? 'Cabaran menang!' : 'Sasaran ' + challenge + 'm') : '',
  ]
    .filter(Boolean)
    .join(' · ');
  $('cardMsg').hidden = true;
  $('punishText').textContent = PUNISH.find(([max]) => d < max)[1];
  $('finalDist').textContent = d + 'm';
  $('finalKuih').textContent = String(S.kuih);
  $('finalBest').textContent = S.best + 'm';
  $('newBest').hidden = !isBest || d < 20;
  $('bestStart').textContent = S.best + 'm';
  $('scoreForm').hidden = !leaderboardEnabled || d < 1;
  $('submitBtn').disabled = false;
  $('playerName').disabled = false;
  screens.over.querySelector('.boardBtn').disabled = false;
  $('submitMsg').hidden = true;
  $('playerName').value = localStorage.getItem('ldm-name') || '';
  show('over');
}

// ---------- Leaderboard ----------
let boardFrom = 'start'; // the screen that "Kembali" goes back to
let boardRequest = 0;

async function openBoard(period = 'all') {
  for (const tab of $('periods').children) tab.classList.toggle('chosen', tab.dataset.period === period);
  const request = ++boardRequest;
  boardFrom = S.mode === 'over' ? 'over' : 'start';
  show('board');
  const list = $('boardList'),
    msg = $('boardMsg');
  list.replaceChildren();
  msg.textContent = 'Tengah muat…';
  msg.hidden = false;
  try {
    const rows = await fetchTop(10, period);
    if (request !== boardRequest || screens.board.hidden) return;
    const me = (localStorage.getItem('ldm-name') || '').toLowerCase();
    for (const row of rows) {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.className = 'name';
      name.textContent = row.name;
      const dist = document.createElement('span');
      dist.className = 'dist';
      dist.textContent = row.distance + 'm';
      li.append(name, dist);
      if (me && row.name.toLowerCase() === me) li.classList.add('me');
      list.append(li);
    }
    msg.textContent = 'Belum ada sesiapa lagi. Jadilah yang pertama!';
    msg.hidden = rows.length > 0;
  } catch (error) {
    if (request !== boardRequest || screens.board.hidden) return;
    console.warn('Leaderboard unavailable', error);
    msg.textContent = 'Tak dapat sambung ke papan juara. Cuba lagi nanti.';
    msg.hidden = false;
  }
}

async function sendScore(e) {
  e.preventDefault();
  const input = $('playerName'),
    btn = $('submitBtn'),
    msg = $('submitMsg');
  if (btn.disabled || $('scoreForm').hidden || S.mode !== 'over') return;
  const run = S.overAt;
  const name = input.value.trim().slice(0, 16);
  if (!name) {
    input.focus();
    return;
  }
  input.blur();
  const board = screens.over.querySelector('.boardBtn');
  btn.disabled = input.disabled = board.disabled = true;
  msg.textContent = 'Tengah hantar…';
  msg.hidden = false;
  try {
    const rank = await submitScore({
      name,
      distance: Math.floor(S.dist),
      kuih: S.kuih,
      ticket: S.ticket,
      ms: Math.floor(S.t * 1000),
    });
    if (S.mode !== 'over' || S.overAt !== run) return;
    localStorage.setItem('ldm-name', name);
    refreshProfile();
    $('scoreForm').hidden = true;
    msg.textContent = `Rekod sepanjang masa ${name} di tempat ke-${rank} 🏆`;
  } catch (error) {
    if (S.mode !== 'over' || S.overAt !== run) return;
    console.warn('Score submission failed', error);
    btn.disabled = input.disabled = false;
    msg.textContent =
      error.message === 'No online run ticket'
        ? 'Larian luar talian. Sambung internet sebelum larian seterusnya.'
        : 'Tak dapat hantar. Cuba lagi.';
  }
  board.disabled = false;
}

let lastHud = {};
export function updateHud() {
  const d = Math.floor(S.dist) + 'm';
  if (lastHud.d !== d) $('dist').textContent = lastHud.d = d;
  const k = '🍰 ' + S.kuih;
  if (lastHud.k !== k) $('kuih').textContent = lastHud.k = k;
  const route = zones[S.zone] + (challenge ? (S.dist >= challenge + 1 ? ' ✓' : ' · ' + challenge + 'm') : '');
  if (lastHud.route !== route) $('route').textContent = lastHud.route = route;
  const streak =
    (S.boss ? 'BOS · ' + S.boss + ' 🩴' : S.rage ? '🔥 Mak mengamuk' : S.points + ' mata') +
    (S.combo ? ' · ' + S.combo + ' kombo ×' + Math.min(5, 1 + Math.floor(S.combo / 5)) : '');
  if (lastHud.streak !== streak) $('streak').textContent = lastHud.streak = streak;
  const pct = Math.round((clamp(S.gap, 0, GAP_MAX) / GAP_MAX) * 100);
  if (lastHud.pct !== pct) {
    lastHud.pct = pct;
    const fill = $('gapFill');
    fill.style.width = pct + '%';
    fill.classList.toggle('danger', pct < 35);
    fill.style.backgroundColor = pct < 35 ? '' : pct < 60 ? '#ffcc00' : '#4cd964';
    $('gapText').textContent = pct < 35 ? 'DEKAT GILA!' : pct < 60 ? 'Makin dekat…' : 'Jauh lagi';
  }
  if (lastHud.shield !== S.shield) $('shieldIcon').hidden = !(lastHud.shield = S.shield);
}

/** Hooks up the menu buttons. */
export function initUi() {
  showChallenge();
  refreshProfile();
  $('reviveBtn').onclick = revive;
  $('giveUp').onclick = () => {
    if (S.mode === 'revive') caught();
  };
  $('cardBtn').onclick = exportCard;
  $('homeBtn').onclick = () => {
    Sound.run(false, true);
    reset();
    S.mode = 'start';
    newCrime();
    refreshProfile();
    show('start');
  };
  for (const btn of document.querySelectorAll('[data-panel]')) {
    btn.onclick = () => {
      show('panel');
      openPanel(btn.dataset.panel);
    };
  }
  $('panelBack').onclick = () => show(S.mode === 'over' ? 'over' : 'start');
  for (const tab of $('periods').children) tab.onclick = () => openBoard(tab.dataset.period);
  $('startBtn').addEventListener('click', startGame);
  $('againBtn').addEventListener('click', () => {
    newCrime();
    startGame();
  });
  $('shareBtn').addEventListener('click', share);
  $('pauseBtn').addEventListener('click', () => togglePause(true));
  $('resumeBtn').addEventListener('click', () => togglePause(false));
  document.querySelectorAll('.boardBtn').forEach((b) => {
    b.hidden = !leaderboardEnabled;
    b.addEventListener('click', () => openBoard());
  });
  $('boardBack').addEventListener('click', () => show(boardFrom));
  $('scoreForm').addEventListener('submit', sendScore);
  document.querySelectorAll('.muteBtn').forEach((b) => b.addEventListener('click', toggleMute));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && S.mode === 'play' && !S.paused) togglePause(true);
  });
}
