import { avatars, badges, equip, missions, profile, save, shop, zoneAt, zones } from './progress.js';
import { S } from './state.js';
import { $ } from './utils.js';

export function refreshProfile() {
  $('who').textContent = avatars[profile.avatar] + ' ' + (localStorage.getItem('ldm-name') || 'Pemain');
  document.querySelectorAll('.wallet').forEach((el) => (el.textContent = '🍰 ' + profile.coins + ' kuih'));
}

const body = $('panelBody');
function el(tag, text, style = '', root = body) {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = style;
  root.append(node);
  return node;
}

function renderShop(category = 'kid') {
  body.replaceChildren();
  const tabs = el('div', '', 'tabs');
  for (const [type, title] of Object.entries({ kid: 'Watak', mak: 'Mak', shoe: 'Selipar' })) {
    const tab = el('button', title, type === category ? 'chosen' : '', tabs);
    tab.onclick = () => renderShop(type);
  }
  const grid = el('div', '', 'products');
  shop[category].forEach(([label, cost, color, accent, icon], i) => {
    const selected = profile.wearing[category] === i;
    const owned = profile.owned.includes(category + i);
    const b = el('button', '', selected ? 'chosen' : '', grid);
    const swatch = el('span', icon, 'swatch', b);
    swatch.style.background = 'linear-gradient(125deg,' + color + ' 52%,' + accent + ' 52%)';
    el('b', label, '', b);
    el('small', selected ? 'Dipakai' : owned ? 'Pakai' : 'Beli · 🍰 ' + cost, '', b);
    b.disabled = selected || (!owned && profile.coins < cost);
    b.onclick = () => {
      if (equip(category, i)) {
        refreshProfile();
        renderShop(category);
      }
    };
  });
  el('p', 'Kutip kuih dan selesaikan misi untuk beli gaya baru.', 'controls');
}

function renderProfile() {
  const box = el('form', '', 'nickname');
  const input = el('input', '', '', box);
  input.placeholder = 'Nama kau';
  input.maxLength = 16;
  input.required = true;
  input.setAttribute('aria-label', 'Nama pemain');
  input.value = localStorage.getItem('ldm-name') || '';
  const submit = el('button', 'Simpan', '', box);
  const icons = el('div', '', 'avatars');
  avatars.forEach((icon, i) => {
    const b = el('button', icon, profile.avatar === i ? 'chosen' : '', icons);
    b.onclick = () => {
      profile.avatar = i;
      save();
      refreshProfile();
      for (const node of icons.children) node.classList.toggle('chosen', node === b);
    };
  });
  input.oninput = () => (submit.textContent = 'Simpan');
  box.onsubmit = (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;
    localStorage.setItem('ldm-name', input.value.trim());
    refreshProfile();
    input.blur();
    submit.textContent = 'Disimpan ✓';
  };
  el('p', 'Profil dan pembelian disimpan pada peranti ini.', 'controls');
  const stats = el('div', '', 'personal');
  for (const [label, n] of [
    ['Larian', profile.runs],
    ['Jumlah jarak', profile.metres + 'm'],
    ['Kuih dikutip', profile.total],
    ['Selipar dielak', profile.dodges],
    ['Kombo terbaik', profile.combo],
    ['Mata terbaik', profile.points],
  ]) {
    const stat = el('div', label, '', stats);
    el('b', String(n), '', stat);
  }
  el('h3', 'Larian terkini');
  if (!profile.history.length) el('p', 'Belum ada larian. Jom lari!');
  for (const row of profile.history) {
    const stamp = new Date(row.at).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' });
    const line = el('div', stamp + ' · ' + zones[zoneAt(row.metres)], 'record');
    el('b', row.metres + 'm · 🍰 ' + row.kuih, '', line);
  }
}
function renderMissions() {
  el('h3', 'Misi harian');
  for (const [field, label, target, prize] of missions()) {
    const value = Math.min(profile.daily[field], target);
    const line = el('div', label + ' · ' + value + '/' + target, 'record');
    el('b', (value >= target ? '✓ ' : '+') + prize + ' 🍰', '', line);
    const progress = el('progress', '');
    progress.max = target;
    progress.value = value;
  }
  el(
    'p',
    'Hadiah masuk secara automatik selepas larian. Misi baharu setiap tengah malam waktu Malaysia.',
    'controls',
  );
  el('h3', 'Pencapaian');
  for (const [name, goal, test] of badges) {
    const line = el('div', (test(S.best) ? '🏅 ' : '🔒 ') + name, 'record');
    el('small', goal, '', line);
  }
}
export function openPanel(panel) {
  $('panelTitle').textContent = { shop: 'Kedai Kuih', missions: 'Misi & Pingat', profile: 'Profil Kau' }[panel];
  body.replaceChildren();
  refreshProfile();
  ({ shop: renderShop, profile: renderProfile, missions: renderMissions })[panel]();
  $('panelScreen').scrollTop = 0;
}
