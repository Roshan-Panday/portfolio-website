// Shared utilities for unlimited playground entrants, uniform RNG, storage, CSV/TXT I/O, and duration parsing.

const SAFE_PALETTE = [
  '#38BDF8', '#FACC15', '#34D399', '#F472B6', '#A78BFA', '#FB923C',
  '#2DD4BF', '#F87171', '#60A5FA', '#E879F9', '#4ADE80', '#FBBF24',
];

export function getEntrantColor(index) {
  if (index < SAFE_PALETTE.length) return SAFE_PALETTE[index];
  const hue = Math.round((index * 137.508) % 360);
  return `hsl(${hue}, 82%, 62%)`;
}

export function createEntrant(label, index = 0, extra = {}) {
  const clean = String(label ?? '').trim();
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `ent_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}_${index}`;
  return {
    id,
    name: clean,
    color: getEntrantColor(index),
    eliminated: false,
    ...extra,
  };
}

export function normalizeEntrants(list = []) {
  return list
    .map((item, idx) => {
      if (typeof item === 'string' || typeof item === 'number') {
        const clean = String(item).trim();
        return clean ? createEntrant(clean, idx) : null;
      }
      if (item && typeof item === 'object') {
        const clean = String(item.name ?? item.label ?? '').trim();
        if (!clean) return null;
        return {
          id: item.id || createEntrant(clean, idx).id,
          name: clean,
          color: item.color || getEntrantColor(idx),
          eliminated: Boolean(item.eliminated),
        };
      }
      return null;
    })
    .filter(Boolean);
}

/**
 * Unbiased uniform integer in [0, max) using crypto.getRandomValues when available.
 */
export function cryptoRandomInt(max) {
  if (!Number.isFinite(max) || max <= 1) return 0;
  const n = Math.floor(max);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const array = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / n) * n;
    let rand;
    do {
      crypto.getRandomValues(array);
      rand = array[0];
    } while (rand >= limit);
    return rand % n;
  }
  return Math.floor(Math.random() * n);
}

export function cryptoRandomFloat() {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    return array[0] / 0x100000000;
  }
  return Math.random();
}

export function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Pick `count` unique items uniformly at random from `items` without mutating input.
 */
export function pickUniformSample(items, count = 1) {
  const safeCount = Math.max(0, Math.min(items.length, Math.floor(count)));
  if (safeCount === 0 || items.length === 0) return [];
  if (safeCount === 1) {
    return [items[cryptoRandomInt(items.length)]];
  }
  // Partial Fisher-Yates for O(safeCount) speed even on 10,000+ items
  const pool = [...items];
  const out = [];
  for (let i = 0; i < safeCount; i++) {
    const j = i + cryptoRandomInt(pool.length - i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
    out.push(pool[i]);
  }
  return out;
}

/**
 * Parse newlines, commas, semicolons, tabs, or Excel/Sheets/Discord pasted rows.
 */
export function parseBulkText(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];
  return rawText
    .split(/[\r\n,;\t]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

/**
 * Parse CSV/TXT file text safely (handles quoted CSV cells + multi-column rows).
 */
export function parseImportedFileText(text) {
  if (!text || typeof text !== 'string') return [];
  const tokens = [];
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;
    // Split on comma/semicolon/tab outside quotes
    const cells = trimmedLine.split(/[,;\t]+/);
    for (let cell of cells) {
      cell = cell.trim();
      if (cell.startsWith('"') && cell.endsWith('"') && cell.length >= 2) {
        cell = cell.slice(1, -1).replace(/""/g, '"').trim();
      }
      if (cell) tokens.push(cell);
    }
  }
  return tokens;
}

/**
 * Generate number range (ascending or descending) with optional prefix and zero-padding.
 */
export function generateNumberRange({
  start = 1,
  end = 50,
  step = 1,
  prefix = '',
  padZero = false,
}) {
  const s = Math.trunc(Number(start));
  const e = Math.trunc(Number(end));
  const st = Math.max(1, Math.trunc(Number(step) || 1));
  if (!Number.isFinite(s) || !Number.isFinite(e)) {
    return { items: [], error: 'Enter valid start and end integers.' };
  }
  const span = Math.abs(e - s);
  const count = Math.floor(span / st) + 1;
  if (count > 25000) {
    return {
      items: [],
      error: `Range has ${count.toLocaleString()} items. Keep single-click range generation at or below 25,000 items to protect browser memory.`,
    };
  }
  const dir = e >= s ? 1 : -1;
  const maxDigits = Math.max(String(Math.abs(s)).length, String(Math.abs(e)).length);
  const cleanPrefix = String(prefix ?? '');
  const items = [];
  for (let i = 0; i < count; i++) {
    const val = s + i * dir * st;
    const numStr = padZero
      ? (val < 0 ? '-' : '') + String(Math.abs(val)).padStart(maxDigits, '0')
      : String(val);
    items.push(`${cleanPrefix}${numStr}`);
  }
  return { items, error: null };
}

export function dedupeEntrantObjects(entrants) {
  const seen = new Set();
  const out = [];
  for (const item of entrants) {
    const key = String(item.name || '').trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function safeStorageLoad(key, fallback = null) {
  if (!key || typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function safeStorageSave(key, value) {
  if (!key || typeof window === 'undefined') return { ok: false, quotaExceeded: false };
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true, quotaExceeded: false };
  } catch (err) {
    const isQuota =
      err &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22);
    return { ok: false, quotaExceeded: Boolean(isQuota) };
  }
}

export function parseDurationSeconds(input, unit = 's') {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return 10;
    const mult = unit === 'm' ? 60 : unit === 'h' ? 3600 : 1;
    return Math.max(1, Number((input * mult).toFixed(2)));
  }
  const str = String(input ?? '').trim().toLowerCase();
  if (!str) return 10;

  // Support mm:ss or hh:mm:ss
  if (str.includes(':')) {
    const parts = str.split(':').map((p) => Number(p.trim()));
    if (parts.every((p) => Number.isFinite(p) && p >= 0)) {
      if (parts.length === 2) {
        return Math.max(1, Number((parts[0] * 60 + parts[1]).toFixed(2)));
      }
      if (parts.length === 3) {
        return Math.max(1, Number((parts[0] * 3600 + parts[1] * 60 + parts[2]).toFixed(2)));
      }
    }
  }

  // Support "1h 2m 30s" or "3m" or "15.5s"
  const compoundRegex = /(\d+(?:\.\d+)?)\s*(h|hr|hrs|m|min|mins|s|sec|secs)?/g;
  let total = 0;
  let matchedAny = false;
  let m;
  while ((m = compoundRegex.exec(str)) !== null) {
    if (!m[0]) break;
    const num = Number(m[1]);
    if (!Number.isFinite(num)) continue;
    matchedAny = true;
    const u = m[2];
    if (u && u.startsWith('h')) total += num * 3600;
    else if (u && u.startsWith('m')) total += num * 60;
    else if (u && u.startsWith('s')) total += num;
    else {
      const mult = unit === 'm' ? 60 : unit === 'h' ? 3600 : 1;
      total += num * mult;
    }
  }
  if (!matchedAny || !Number.isFinite(total)) return 10;
  return Math.max(1, Number(total.toFixed(2)));
}

export function formatDuration(totalSeconds) {
  const safe = Math.max(0, Number.isFinite(Number(totalSeconds)) ? Number(totalSeconds) : 0);
  if (safe >= 3600) {
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = Math.round(safe % 60);
    return `${h}h ${m}m${s > 0 ? ` ${s}s` : ''}`;
  }
  if (safe >= 60) {
    const m = Math.floor(safe / 60);
    const rem = Number((safe % 60).toFixed(1));
    return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
  }
  const rounded = Number(safe.toFixed(1));
  return `${rounded}s`;
}

export async function copyTextToClipboard(text) {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export function toCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}
