import { GameState, SAVE_VERSION, newGame } from './state';

// Versioned save/load with checksums, a rolling backup and migrations.
// The storage backend is injected so the same code runs in the browser
// (localStorage, later Capacitor Preferences) and in node tests.

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class MemoryStorage implements StorageAdapter {
  private m = new Map<string, string>();
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
}

const PRIMARY = 'eternal-veil.save.primary';
const BACKUP = 'eternal-veil.save.backup';

interface Envelope { v: number; sum: string; at: number; data: string }

/** FNV-1a 32-bit checksum — integrity, not security. */
export function checksum(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

// Each migration upgrades a raw object from version N to N+1.
type Migration = (raw: any) => any;
export const MIGRATIONS: Record<number, Migration> = {
  1: (raw) => ({ ...raw, version: 2, mochi: { treats: raw.mochi?.treats ?? 0, assists: raw.mochi?.assists ?? 0, discoveries: [] } }),
  2: (raw) => ({ ...raw, version: 3, forge: { mode: raw.forge?.mode ?? 'adaptive', log: raw.forge?.log ?? [], crafted: [] }, minigamesDone: raw.minigamesDone ?? {} }),
  // v4 (Phase 2): active companion, companion progression, aspects, personal quests, the Lantern.
  3: (raw) => ({
    ...raw, version: 4,
    companions: { recruited: raw.companions?.recruited ?? ['mochi'], active: null },
    companionXp: {}, aspects: [], quests: {}, lantern: { visits: 0, seen: [] },
  }),
};

export function migrate(raw: any): GameState {
  let cur = raw;
  let guard = 0;
  while ((cur.version ?? 1) < SAVE_VERSION && guard++ < 50) {
    const from = cur.version ?? 1;
    const m = MIGRATIONS[from];
    if (!m) throw new Error(`No migration from save version ${from}`);
    cur = m(cur);
  }
  if (cur.version > SAVE_VERSION) throw new Error(`Save version ${cur.version} is newer than this build (${SAVE_VERSION})`);
  return fillDefaults(cur);
}

/** Defensive: fill any missing top-level fields from a fresh game so old/partial saves load. */
function fillDefaults(s: any): GameState {
  const base = newGame(s.seed ?? 1);
  for (const k of Object.keys(base) as (keyof GameState)[]) {
    if (s[k] === undefined) s[k] = base[k];
  }
  s.settings = { ...base.settings, ...s.settings };
  return s as GameState;
}

function validate(s: any): s is GameState {
  return s && typeof s === 'object' && s.player && Array.isArray(s.deck) && s.location && s.archive && s.inventory && s.equipment;
}

function decode(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const env = JSON.parse(raw) as Envelope;
    if (checksum(env.data) !== env.sum) return null;
    const parsed = JSON.parse(env.data);
    const state = migrate(parsed);
    return validate(state) ? state : null;
  } catch {
    return null;
  }
}

export class SaveSystem {
  constructor(private storage: StorageAdapter) {}

  save(state: GameState): void {
    state.updatedAt = Date.now();
    const data = JSON.stringify(state);
    const env: Envelope = { v: SAVE_VERSION, sum: checksum(data), at: state.updatedAt, data };
    // Keep the last known-good save as a backup before overwriting.
    const prev = this.storage.getItem(PRIMARY);
    if (prev && decode(prev)) this.storage.setItem(BACKUP, prev);
    this.storage.setItem(PRIMARY, JSON.stringify(env));
  }

  /** Returns the saved game (recovering from the backup if the primary is corrupt). */
  load(): { state: GameState | null; recovered: boolean } {
    const primary = decode(this.storage.getItem(PRIMARY));
    if (primary) return { state: primary, recovered: false };
    const backup = decode(this.storage.getItem(BACKUP));
    if (backup) return { state: backup, recovered: true };
    return { state: null, recovered: false };
  }

  hasSave(): boolean {
    return this.load().state !== null;
  }

  wipe(): void {
    this.storage.removeItem(PRIMARY);
    this.storage.removeItem(BACKUP);
  }

  /** Raw access for tests and the diagnostics panel. */
  rawPrimary(): string | null { return this.storage.getItem(PRIMARY); }
  corruptPrimaryForTest(): void { this.storage.setItem(PRIMARY, '{"v":3,"sum":"bad","data":"{}"}'); }
}
