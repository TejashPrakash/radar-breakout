// Undervisited Radar — rank the Roblox games most likely to reach 100,000
// total visits within the month after the snapshot date.
//
// Plain JavaScript only (no type annotations) so `node main.ts` runs it directly.

const fs = require('node:fs');
const path = require('node:path');

function mean(arr) {
  if (arr.length === 0) return 0;
  let s = 0;
  for (const v of arr) s += v;
  return s / arr.length;
}

function toNumbers(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const v of list) {
    const num = Number(v);
    out.push(Number.isFinite(num) ? num : 0);
  }
  return out;
}

function scoreGame(game) {
  const visits = Number(game.visits);
  if (!Number.isFinite(visits) || visits >= 25000) return null;

  const dv = toNumbers(game.daily_visits);
  const n = dv.length;

  // Linear regression of y = ln(1 + dv) against x = 0..n-1.
  const y = dv.map((v) => Math.log(1 + Math.max(0, v)));
  const mx = n > 0 ? (n - 1) / 2 : 0;
  const my = mean(y);
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - mx) * (y[i] - my);
    den += (i - mx) * (i - mx);
  }
  const slope = n < 2 || den === 0 ? 0 : num / den;

  // Number of day-over-day increases.
  let inc = 0;
  for (let i = 1; i < n; i++) {
    if (dv[i] > dv[i - 1]) inc += 1;
  }

  // Share of all daily visits taken by the single biggest day.
  let total = 0;
  let peak = 0;
  for (const v of dv) {
    total += v;
    if (v > peak) peak = v;
  }
  const spikeshare = n === 0 ? 0 : peak / Math.max(1, total);

  // Acceleration: recent 3-day mean over the preceding 4-day mean.
  const last3 = mean(dv.slice(Math.max(0, n - 3)));
  const prevSlice = dv.slice(Math.max(0, n - 7), Math.max(0, n - 3));
  let prev;
  if (prevSlice.length > 0) {
    prev = mean(prevSlice);
  } else {
    const beforeLast3 = dv.slice(0, Math.max(0, n - 3));
    prev = beforeLast3.length > 0 ? mean(beforeLast3) : 1;
  }
  const accel = last3 / Math.max(1.0, prev);

  const score = slope * Math.min(accel, 3.0);

  const keep =
    inc >= 6 &&
    slope >= 0.09 &&
    spikeshare <= 0.35 &&
    accel >= 1.35 &&
    visits >= 3000;

  if (!keep) return null;
  return score;
}

function main() {
  const inDir = process.env.MAKE_IN_DIR || '/input';
  const outDir = process.env.MAKE_OUT_DIR || '/output';

  // Locate the single *.in snapshot in the input directory.
  let caseId = 'output';
  let inFile = null;
  try {
    const names = fs
      .readdirSync(inDir)
      .filter((name) => name.endsWith('.in'))
      .sort();
    if (names.length > 0) {
      const name = names[0];
      caseId = name.slice(0, -3);
      inFile = path.join(inDir, name);
    }
  } catch {
    // Fall through: an empty answer will still be written.
  }

  let ranked = [];
  try {
    if (inFile !== null) {
      const snapshot = JSON.parse(fs.readFileSync(inFile, 'utf8'));
      const games = snapshot && Array.isArray(snapshot.games) ? snapshot.games : [];
      const kept = [];
      for (const game of games) {
        try {
          const score = scoreGame(game || {});
          if (score !== null && Number.isFinite(score)) {
            kept.push({ id: String(game.id), score });
          }
        } catch {
          // A single malformed game must not abort the run.
        }
      }
      kept.sort((a, b) => b.score - a.score);
      ranked = kept.slice(0, 10).map((entry) => entry.id);
    }
  } catch {
    ranked = [];
  }

  try {
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(
      path.join(outDir, caseId + '.out'),
      JSON.stringify({ ranked }),
      'utf8'
    );
  } catch {
    // Nothing more we can do; still exit cleanly.
  }
}

try {
  main();
} catch {
  // Never throw.
}
process.exit(0);
