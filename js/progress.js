// A profile belongs to this browser. All calendar boundaries are Malaysian time.
export const zones = ['Kampung', 'Taman Perumahan', 'Pasar Malam', 'Pekan', 'Bandar KL'];
export const zoneAt = (d) => [300, 600, 1000, 1500].filter((min) => d >= min).length;
export const revivePrice = 20;
export const avatars = ['🐯', '🐱', '🐸', '🐵', '🐼', '🐰', '🦊', '🐔'];
export const shop = {
  kid: [
    ['Budak Kampung', 0, '#ffd23f', '#2f6fd6', '🌾'],
    ['Budak Sekolah', 100, '#ffffff', '#253776', '🎒'],
    ['Budak Bola', 250, '#fa4740', '#312f4a', '⚽'],
    ['Budak Baju Melayu', 500, '#18c8b5', '#116c77', '🌙'],
    ['Budak Mat Rempit', 1000, '#393348', '#f46121', '🏍️'],
    ['Budak Sultan', 2000, '#ffbf20', '#913776', '👑'],
  ],
  mak: [
    ['Batik Ungu', 0, '#8e44ad', '#ff6fa5', '🌸'],
    ['Bunga Raya', 150, '#bb1948', '#ffb637', '🌺'],
    ['Ratu Laut', 400, '#175b82', '#54e5c2', '🌊'],
  ],
  shoe: [
    ['Biru Klasik', 0, '#1e6fd9', '#4aa3ff', '🩴'],
    ['Cili Padi', 75, '#b42031', '#ff5636', '🌶️'],
    ['Emas Diraja', 300, '#b06105', '#ffcb23', '✨'],
  ],
};
export function calendar(time = Date.now()) {
  const offset = 8 * 3600000;
  const local = new Date(time + offset);
  const day = local.toISOString().slice(0, 10);
  const midnight = Date.parse(day + 'T00:00:00+08:00');
  return { day, today: midnight, week: midnight - ((local.getUTCDay() + 6) % 7) * 86400000 };
}
const key = 'ldm-profile-v1';
let saved;
try {
  saved = JSON.parse(localStorage.getItem(key));
} catch {
  /* New profile */
}
export const profile = {
  avatar: 0,
  coins: 0,
  total: 0,
  runs: 0,
  metres: 0,
  dodges: 0,
  combo: 0,
  points: 0,
  owned: ['kid0', 'mak0', 'shoe0'],
  wearing: { kid: 0, mak: 0, shoe: 0 },
  history: [],
  badges: [],
  ...saved,
};
export function save() {
  localStorage.setItem(key, JSON.stringify(profile));
}
export const equipped = (type) => shop[type][profile.wearing[type]];
export function equip(type, i) {
  const id = type + i;
  if (!profile.owned.includes(id)) {
    const cost = shop[type][i][1];
    if (cost > profile.coins) return false;
    profile.coins -= cost;
    profile.owned.push(id);
  }
  profile.wearing[type] = i;
  save();
  return true;
}
export const badges = [
  ['Anak Derhaka', 'Lari 500m', (best) => best >= 500],
  ['Kaki Pecut', 'Lari 1,000m', (best) => best >= 1000],
  ['Pakar Mengelak', 'Elak 10 selipar', () => profile.dodges >= 10],
  ['Hantu Kuih', 'Kutip 100 kuih', () => profile.total >= 100],
  ['Mak Dah Give Up', 'Lari 3,000m', (best) => best >= 3000],
];
export function missions() {
  const { day, today } = calendar();
  if (profile.daily?.day !== day) {
    profile.daily = { day, metres: 0, kuih: 0, dodges: 0, runs: 0, paid: [] };
  }
  const variant = Math.floor(today / 86400000) % 3;
  return [
    ['metres', 'Lari terkumpul', 300 + variant * 100, 15],
    ['kuih', 'Kutip kuih', 15 + variant * 5, 10],
    variant === 1 ? ['runs', 'Tamatkan larian', 3, 20] : ['dodges', 'Elak selipar', 2 + variant, 20],
  ];
}
export function spendRevive(run) {
  if (run.revived || profile.coins < revivePrice) return false;
  profile.coins -= revivePrice;
  run.revived = true;
  save();
  return true;
}
export function finishRun(run) {
  if (run.banked) return;
  run.banked = true;
  const metres = Math.floor(run.dist);
  const { kuih, dodges, points, maxCombo } = run;
  const rows = missions();
  const daily = profile.daily;
  for (const [field, value] of Object.entries({ metres, kuih, dodges, runs: 1 })) {
    daily[field] += value;
  }
  profile.runs++;
  profile.metres += metres;
  profile.dodges += dodges;
  profile.total += kuih;
  profile.combo = Math.max(profile.combo, maxCombo);
  profile.points = Math.max(profile.points, points);
  profile.history.unshift({ metres, kuih, points, at: Date.now() });
  profile.history.length = Math.min(20, profile.history.length);
  const unlocked = [];
  for (const [label, , test] of badges) {
    if (!profile.badges.includes(label) && test(run.best)) {
      profile.badges.push(label);
      unlocked.push(label);
    }
  }
  let bonus = 0;
  for (const [field, , target, prize] of rows) {
    if (daily[field] >= target && !daily.paid.includes(field)) {
      daily.paid.push(field);
      bonus += prize;
    }
  }
  profile.coins += kuih + bonus;
  save();
  return { bonus, unlocked };
}
