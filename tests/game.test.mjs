// Run with node tests/game.test.mjs. No network or packages required.
import test from 'node:test';
import assert from 'node:assert/strict';

const memory = new Map();
globalThis.localStorage = { getItem: (k) => memory.get(k), setItem: (k, v) => memory.set(k, v) };
globalThis.matchMedia = () => ({ matches: true });
globalThis.window = {};
globalThis.location = { hash: '' };
globalThis.Audio = class {
  pause() {}
  async play() {}
};
const canvas = { getContext: () => ({}) };
globalThis.document = { getElementById: () => canvas, addEventListener() {} };
const { calendar, zoneAt, profile, equip, finishRun, spendRevive, missions } = await import('../js/progress.js');
const { doJump, swipeDown, endSlide } = await import('../js/controls.js');
const { S, player, reset } = await import('../js/state.js');
const { update } = await import('../js/update.js');
const { fetchTop, beginRun, submitScore } = await import('../js/leaderboard.js');

test('Malaysian midnight and Monday reset', () => {
  const monday = Date.parse('2026-12-27T16:00:00Z');
  assert.equal(calendar(monday - 1).day, '2026-12-27');
  assert.equal(calendar(monday).today, monday);
  assert.equal(calendar(monday).week, monday);
  assert.equal(calendar(monday - 1).week, monday - 7 * 86400000);
});
test('one payout per run, missions once a day, no duplicate purchases or revives', () => {
  const run = { best: 1200, dist: 1200, kuih: 120, dodges: 15, maxCombo: 6, points: 200 };
  const { bonus } = finishRun(run);
  assert(bonus >= 25);
  finishRun(run);
  assert.equal(profile.coins, 120 + bonus);
  assert.equal(profile.runs, 1);
  assert.equal(profile.badges.length, 4);
  assert(equip('kid', 1));
  assert(equip('kid', 1));
  assert.equal(profile.coins, 20 + bonus);
  assert(!equip('kid', 5));
  assert(spendRevive(run));
  assert(!spendRevive(run));
  assert.equal(profile.coins, bonus);
  assert.equal(finishRun({ ...run, banked: false }).bonus, 0);
  assert(missions().length === 3);
});
test('double jump, quick landing, near miss and combo', () => {
  reset();
  S.mode = 'play';
  const tick = (n) => {
    for (let i = 0; i < n; i++) update(1 / 60);
  };
  doJump();
  tick(10);
  doJump();
  tick(3);
  const vy = player.vy;
  doJump();
  assert.equal(player.vy, vy);
  swipeDown();
  endSlide();
  tick(15);
  assert(player.onGround && player.sliding);
  S.combo = 4;
  S.obstacles.push({ x: player.x - 90, w: 36, top: 30, bottom: 0, vx: 0, ky: 0, close: true });
  tick(2);
  assert.equal(S.points, 20);
  assert.equal(S.kuih, 2);
  assert.equal(S.combo, 5);
});
test('all zones, rage and three boss throws', () => {
  assert.deepEqual([299, 300, 600, 1000, 1500].map(zoneAt), [0, 1, 2, 3, 4]);
  reset();
  S.mode = 'play';
  S.dist = 250;
  update(1 / 60);
  assert(S.rage > 0);
  S.dist = 500;
  update(1 / 60);
  assert.equal(S.boss, 3);
  let count = 0;
  for (let i = 0; i < 360; i++) {
    const previous = S.boss;
    S.gap = 40;
    update(1 / 60);
    count += previous - S.boss;
  }
  assert.equal(count, 3);
});
test('weekly runs deduplicate before limiting, verified submissions include ticket', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async (url, opts) => {
    if (url.includes('/scores?')) {
      assert(url.includes('created_at=gte.'));
      return Response.json([
        { name: 'Ana', distance: 89 },
        { name: 'ana', distance: 40 },
        { name: 'Abu', distance: 30 },
      ]);
    }
    if (url.endsWith('ldm_start_run')) return Response.json('ticket');
    assert(url.endsWith('ldm_finish_run'));
    assert.equal(JSON.parse(opts.body).p_token, 'ticket');
    return Response.json(2);
  };
  assert.deepEqual(
    (await fetchTop(2, 'week')).map((r) => r.name),
    ['Ana', 'Abu'],
  );
  assert.equal(await submitScore({ ticket: beginRun(), name: 'Abu', distance: 30, kuih: 1, ms: 4200 }), 2);
});
