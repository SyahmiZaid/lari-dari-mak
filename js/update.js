// One step of the game each frame: movement, spawning, collisions, the selipar attack, Mak.
import { ACCEL, BASE_SPEED, G, GAP_MAX, GAP_RECOVER, GAP_TEH, MAX_SPEED, UNITS_PER_M } from './config.js';
import { doJump, startSlide } from './controls.js';
import { Sound } from './sound.js';
import { zones, zoneAt } from './progress.js';
import { S, player, makSay, particles, popup } from './state.js';
import { showGameOver, startCaught } from './ui.js';
import { clamp, lerp, pick, rand } from './utils.js';
import { groundY, W } from './viewport.js';
import { hit, knock, overlap, playerBox, spawnObstacle } from './world.js';
import { MAK_LINES, MAK_THROW, MAK_TIRED_LINES } from './words.js';

function updatePlayer(dt) {
  const p = player;
  p.runPhase += dt * (8 + S.speed / 40);
  if (p.jumpBuffer > 0) p.jumpBuffer -= dt;
  if (!p.onGround) {
    p.vy += G * dt * (p.fastFall ? 2.6 : 1);
    p.y += p.vy * dt;
    if (p.y >= groundY) {
      p.y = groundY;
      p.vy = 0;
      p.onGround = true;
      p.airJump = true;
      p.fastFall = false;
      particles(p.x - 8, groundY, 4, 'rgba(255,240,220,0.8)', 60, 60);
      if (p.jumpBuffer > 0) {
        p.jumpBuffer = 0;
        doJump();
      } else if (p.wantSlide) {
        p.wantSlide = false;
        startSlide();
      }
    }
  } else {
    p.y = groundY;
  }
  if (p.sliding) {
    p.slideT -= dt;
    if (p.slideT <= 0 && !p.holdSlide) p.sliding = false;
    if (Math.random() < 0.4) particles(p.x + 20, groundY, 1, 'rgba(255,240,220,0.8)', 80, 40);
  }
  if (p.invuln > 0) p.invuln -= dt;
}

/** True if an obstacle will reach the player within `seconds` (or is passing right now). */
function obstacleSoon(seconds) {
  return S.obstacles.some((o) => !o.knocked && o.x + o.w > player.x - 40 && (o.x - player.x) / S.speed < seconds);
}

function dodge(item, slipper = false) {
  if (item.missed || S.teh > 0) return;
  if (slipper) S.dodges++;
  S.combo++;
  S.maxCombo = Math.max(S.maxCombo, S.combo);
  const multiplier = Math.min(5, 1 + Math.floor(S.combo / 5));
  S.points += (slipper ? 50 : 10) * multiplier;
  if (item.close) {
    S.near++;
    S.kuih += 2;
    popup('Nyaris! +2 kuih', player.x, groundY - 106, '#ffe14d', 18);
    Sound.kuih();
  } else if (slipper || S.combo % 5 === 0) {
    popup(slipper ? 'Fuh! Selamat!' : S.combo + ' kombo!', player.x, groundY - 110, '#ffffff', 18);
  }
}

function milestones(dt) {
  S.makArm = Math.max(0, S.makArm - dt);
  S.bannerT -= dt;
  S.rage = Math.max(0, S.rage - dt);
  const zone = zoneAt(S.dist);
  if (zone !== S.zone) {
    S.zone = zone;
    S.banner = zones[zone];
    S.bannerT = 2;
  }
  if (S.dist >= S.nextBoss) {
    const at = S.nextBoss;
    S.nextBoss += 500;
    S.boss = 3;
    S.throwT = 1.6;
    S.banner = 'BOS MAK · 3 SELIPAR';
    S.bannerT = 1.6;
    const cue = { 500: 1, 1000: 2, 2000: 3 }[at];
    if (cue) {
      Sound.say(cue);
      makSay(['', 'Mak dah penat ni!', 'Tunggu Mak ambik motor!', 'Ayah! Start kereta!'][cue], 2);
      S.nextLineT = 4;
    }
  } else if (S.dist >= S.nextRage) {
    S.nextRage += 500;
    S.rage = 8;
    S.throwT = Math.min(S.throwT, 0.8);
    S.banner = 'MAK MENGAMUK!';
    S.bannerT = 1.5;
  }
}

export function update(dt) {
  const playing = S.mode === 'play';
  S.t += dt;

  if (playing) {
    const target = Math.min(MAX_SPEED, 260 + W * 0.6, BASE_SPEED + S.t * ACCEL) + (S.teh > 0 ? 130 : 0);
    S.speed = lerp(S.speed, target, 1 - Math.exp(-dt * 3));
  } else if (S.mode === 'caught') {
    S.speed = lerp(S.speed, 0, 1 - Math.exp(-dt * 4));
  } else {
    S.speed = 160;
  }
  const dx = S.speed * dt;
  S.scroll += dx;
  if (playing) S.dist += dx / UNITS_PER_M;

  if (S.mode !== 'start') updatePlayer(dt);
  else player.runPhase += dt * 12;

  // Move world objects.
  for (const o of S.obstacles) {
    o.x -= dx + (o.knocked ? -S.speed * 0.4 : o.vx) * dt;
    if (o.knocked) {
      o.kvy += G * dt;
      o.ky += o.kvy * dt;
      o.rot += o.spin * dt;
    }
  }
  S.obstacles = S.obstacles.filter((o) => o.x + o.w > -80 && o.ky < 600);
  for (const k of S.pickups) {
    k.x -= dx;
    k.bob += dt * 5;
    if (k.taken) k.taken += dt;
  }
  S.pickups = S.pickups.filter((k) => k.x > -40 && !(k.taken > 0.35));
  for (const s of S.projectiles) {
    s.x += s.vx * dt;
    s.rot += dt * 18;
    if (s.bounced) {
      s.vy += G * dt;
      s.hgt -= s.vy * dt;
    }
  }
  S.projectiles = S.projectiles.filter((s) => s.x < W + 60 && s.x > -60 && s.hgt > -40);
  for (const q of S.particles) {
    q.x += (q.vx - S.speed * 0.5) * dt;
    q.y += q.vy * dt;
    q.vy += 900 * dt;
    q.life -= dt;
  }
  S.particles = S.particles.filter((q) => q.life > 0);
  for (const u of S.popups) {
    u.y -= 50 * dt;
    u.life -= dt * 0.9;
  }
  S.popups = S.popups.filter((u) => u.life > 0);

  if (playing) {
    // Spawning.
    milestones(dt);
    S.spawnT -= dt;
    S.powerT -= dt;
    if (S.spawnT <= 0 && !S.boss && !S.windup && S.throwT > 0) spawnObstacle();

    // Mak recovers distance slowly, and you pull ahead when you drink teh ais.
    S.gap = Math.min(GAP_MAX, S.gap + GAP_RECOVER * dt);
    if (S.teh > 0) S.teh -= dt;

    // Collisions with obstacles.
    const pb = playerBox();
    for (const o of S.obstacles) {
      if (o.knocked) continue;
      const ob = { x: o.x + 5, y: groundY - o.top, w: o.w - 10, h: o.top - o.bottom };
      if (!o.passed && ob.x + ob.w < player.x - 26) {
        o.passed = true;
        dodge(o);
      }
      if (ob.x <= pb.x + pb.w && ob.x + ob.w >= pb.x && o.close === undefined) o.close = S.t - S.lastAction < 0.15;
      if (!overlap(pb, ob)) continue;
      o.missed = true;
      if (S.teh > 0) {
        knock(o, true);
      } else if (player.invuln <= 0) {
        hit(o.kind, o.x + o.w / 2, groundY - o.top - 10);
        if (o.kind !== 'longkang') knock(o, false);
      }
    }

    // Slipper attack: Mak winds up (you get a warning), then throws high or low.
    if (S.dist > 50 && !S.windup) {
      S.throwT -= dt;
      if (S.throwT <= 0) {
        // Fairness: hold back new obstacles until the path is clear, so you never have to
        // jump an obstacle and dodge a selipar at the same moment.
        S.spawnT = Math.max(S.spawnT, 0.5);
        if (!obstacleSoon(4)) {
          S.windup = {
            t: 0,
            dur: S.boss || S.rage ? 0.78 : 0.95,
            high: S.boss ? S.boss % 2 === Math.floor(S.nextBoss / 500) % 2 : Math.random() < 0.5,
          };
          makSay(pick(MAK_THROW), 1.6);
          S.spawnT = Math.max(S.spawnT, 1.3);
          Sound.warn();
        }
      }
    }
    if (S.windup) {
      S.windup.t += dt;
      if (S.windup.t >= S.windup.dur) {
        S.projectiles.push({
          x: S.makX + 14,
          hgt: S.windup.high ? 50 : 14,
          vx: 720 + S.speed * 0.3,
          rot: 0,
          vy: 0,
          high: S.windup.high,
          bounced: false,
        });
        Sound.whoosh();
        S.makArm = 0.24;
        S.windup = null;
        if (S.boss) S.boss--;
        S.throwT = S.boss ? 0.65 : S.rage ? 1.1 : rand(5.5, 9) - Math.min(2.5, S.t / 60);
      }
    }
    for (const s of S.projectiles) {
      if (s.bounced) continue;
      const sb = { x: s.x - 13, y: groundY - s.hgt - 7, w: 26, h: 14 };
      if (sb.x + sb.w >= pb.x && !s.passed && s.close === undefined) s.close = S.t - S.lastAction < 0.18;
      if (overlap(pb, sb)) {
        s.passed = true;
        if (S.teh > 0 || hit('selipar', player.x, groundY - s.hgt - 20)) {
          s.bounced = true;
          s.vx = -160;
          s.vy = -420;
        }
      } else if (s.x > player.x + 40 && !s.passed) {
        s.passed = true;
        dodge(s, true);
      }
    }

    // Pickups.
    for (const k of S.pickups) {
      if (k.taken) continue;
      const kb = { x: k.x - 13, y: groundY - k.h - 13, w: 26, h: 26 };
      if (!overlap(pb, kb)) continue;
      k.taken = 0.001;
      if (k.kind === 'kuih') {
        S.kuih++;
        Sound.kuih();
      } else if (k.kind === 'teh') {
        S.teh = 3;
        S.gap = Math.min(GAP_MAX, S.gap + GAP_TEH);
        player.invuln = Math.max(player.invuln, 0);
        popup('TEH AIS! LAJU GILA!', player.x, groundY - 120, '#ffd27a', 22);
        makSay('Eh, laju pulak budak ni!', 1.8);
        Sound.power();
      } else if (k.kind === 'alasan') {
        S.shield = true;
        popup('Dapat alasan!', player.x, groundY - 120, '#ffffff', 22);
        Sound.power();
      }
    }

    // Mak's commentary.
    S.nextLineT -= dt;
    if (S.nextLineT <= 0 && !S.windup && !S.boss) {
      if (S.dist > 1200 && !S.tiredSaid) {
        S.tiredSaid = true;
        makSay(pick(MAK_TIRED_LINES), 2.4);
      } else {
        makSay(pick(S.dist > 1200 && Math.random() < 0.3 ? MAK_TIRED_LINES : MAK_LINES));
      }
      S.nextLineT = rand(3.5, 6);
    }

    if (S.gap <= 0) startCaught();
  }

  // Mak's position: further left the bigger the gap.
  const span = player.x - 100;
  let targetX = player.x - 46 - (clamp(S.gap, 0, GAP_MAX) / GAP_MAX) * span;
  if (S.mode === 'caught') targetX = player.x - 30;
  S.makX = lerp(S.makX, targetX, 1 - Math.exp(-dt * (S.mode === 'caught' ? 6 : 4)));

  if (S.mode === 'start') {
    S.nextLineT -= dt;
    if (S.nextLineT <= 0) {
      makSay(Math.random() < 0.5 ? S.crime.l : pick(MAK_LINES), 2.4);
      S.nextLineT = rand(3, 4.5);
    }
  }

  if (S.mode === 'caught') {
    S.caughtT += dt;
    const before = S.caughtT - dt;
    for (const at of [0.55, 0.85, 1.15]) {
      if (before < at && S.caughtT >= at) {
        popup('PAP!', player.x + rand(-20, 20), groundY - 80 - rand(0, 30), '#ffe14d', 30);
        S.shake = 0.2;
        particles(player.x, groundY - 50, 6, '#ffe14d');
      }
    }
    if (before < 0.7 && S.caughtT >= 0.7) popup('Ampun Mak!!', player.x + 30, groundY - 120, '#fff', 20);
    if (S.caughtT > 1.7) showGameOver();
  }

  if (S.makLineT > 0) S.makLineT -= dt;
  if (S.shake > 0) S.shake -= dt;
}
