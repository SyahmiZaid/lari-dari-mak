// Online leaderboard, stored in Supabase (see supabase/leaderboard.sql for the table and its rules).
import { SUPABASE_URL, SUPABASE_KEY } from './supabase-config.js';
import { calendar } from './progress.js';

const url = SUPABASE_URL.trim().replace(/\/+$/, '');
const key = SUPABASE_KEY.trim();
export const leaderboardEnabled = Boolean(url && key);

async function api(path, body) {
  if (!leaderboardEnabled) throw new Error('Supabase is not configured');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${url}/rest/v1/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) {
      const error = new Error(`Leaderboard request failed (${res.status})`);
      error.status = res.status;
      throw error;
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** The best runs, one per name, longest first. */
export async function fetchTop(limit = 10, period = 'all') {
  if (period === 'all') return api(`leaderboard?select=name,distance,kuih&order=place.asc&limit=${limit}`);
  // Filter runs before taking each name's best. The all-time view would hide shorter runs.
  const since = new Date(calendar()[period]).toISOString();
  const seen = new Set(),
    best = [];
  for (let offset = 0; best.length < limit; offset += 100) {
    const rows = await api(
      `scores?select=name,distance,kuih&created_at=gte.${since}&order=distance.desc,created_at.asc,id.asc&limit=100&offset=${offset}`,
    );
    for (const row of rows) {
      const nick = row.name.trim().toLowerCase();
      if (!seen.has(nick)) best.push(row);
      seen.add(nick);
      if (best.length === limit) break;
    }
    if (rows.length < 100) break;
  }
  return best;
}

// The original schema remains usable until verify-runs.sql is installed.
let legacy = false;
export function beginRun() {
  if (!leaderboardEnabled || legacy) return null;
  return api('rpc/ldm_start_run', {}).catch((error) => {
    if (error.status === 404) legacy = true;
    return null;
  });
}

/** Saves a run and returns the place of the best run for this name. */
export async function submitScore({ name, distance, kuih, ms, ticket }) {
  const token = await ticket;
  const row = { p_name: name, p_distance: distance, p_kuih: kuih };
  if (token) return api('rpc/ldm_finish_run', { ...row, p_token: token, p_ms: ms });
  if (!legacy) throw new Error('No online run ticket');
  return api('rpc/ldm_submit_score', row);
}
