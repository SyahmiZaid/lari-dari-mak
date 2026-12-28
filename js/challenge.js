import { profile, avatars, zones, zoneAt } from './progress.js';
import { S } from './state.js';
import { $ } from './utils.js';

const params = new URLSearchParams(location.hash.slice(1));
const target = Number(params.get('beat'));
export const challenge = Number.isInteger(target) && target > 0 && target <= 100000 ? target : 0;
const nick = () => localStorage.getItem('ldm-name') || 'Kawan';
export function showChallenge() {
  $('challenge').hidden = !challenge;
  $('challenge').textContent =
    'Cabaran ' + (params.get('from') || 'kawan').slice(0, 16) + ' · Lepasi ' + challenge + 'm!';
}
function shareUrl() {
  return (
    location.href.split('#')[0] +
    '#' +
    new URLSearchParams({
      beat: Math.floor(S.dist),
      from: nick(),
      run: profile.history[0]?.at || Date.now(),
    })
  );
}
export async function share() {
  const url = shareUrl();
  const text =
    'Aku lari dari Mak sejauh ' + Math.floor(S.dist) + 'm! 🩴 ' + S.crime.c + '. Kau boleh kalahkan aku?';
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Lari Dari Mak!', text, url });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
}
export function scoreCard() {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1350;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 1350);
  grad.addColorStop(0, '#302050');
  grad.addColorStop(0.76, '#e8336d');
  grad.addColorStop(1, '#ff9d52');
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 45; i++) {
    g.fillStyle = '#ffffff35';
    g.beginPath();
    g.arc(13 + ((i * 181) % 1050), 25 + ((i * 251) % 1300), 4 + (i % 8), 0, Math.PI * 2);
    g.fill();
  }
  const label = (str, y, size, color = '#fff7dd') => {
    g.textAlign = 'center';
    g.fillStyle = color;
    g.font = '800 ' + size + 'px "Baloo 2", sans-serif';
    g.fillText(str, 540, y, 910);
  };
  g.translate(540, 202);
  g.rotate(-0.09);
  g.translate(-540, -202);
  label('Lari Dari Mak!', 205, 134, '#ffdc50');
  g.resetTransform();
  label(avatars[profile.avatar] + ' ' + nick(), 395, 72);
  label(Math.floor(S.dist) + 'm', 686, 248, '#fff');
  label(zones[zoneAt(S.dist)], 783, 65, '#ffe158');
  label(S.points + ' mata   ·   ' + S.maxCombo + ' kombo   ·   ' + S.kuih + ' kuih', 907, 50);
  label('Kau boleh lari lebih jauh?', 1125, 70);
  label(location.host, 1250, 40, '#301637');
  return c;
}
export async function exportCard() {
  const msg = $('cardMsg');
  try {
    const blob = await new Promise((resolve) => scoreCard().toBlob(resolve, 'image/png'));
    if (!blob) throw Error();
    const file = new File([blob], 'lari-dari-mak.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: 'Cabar aku! ' + shareUrl() });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    const a = document.createElement('a');
    a.download = file.name;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } catch {
    msg.textContent = 'Kad tak dapat disimpan. Cuba lagi.';
    msg.hidden = false;
  }
}
