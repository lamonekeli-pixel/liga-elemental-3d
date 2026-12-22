import {
  AccountRole,
  ALL_FIGHTER_IDS,
  DEFAULT_STADIUM_ID,
  DEFAULT_UCL_PROGRESS,
  DEVELOPER_EMAIL,
  FIGHTER_CONFIGS,
  FighterId,
  INITIAL_COINS,
  PLAYER_STARTER_IDS,
  StadiumId,
  UclProgress,
} from './types';

export const STORAGE_ACCOUNTS_KEY = 'liga_elemental_accounts_v1';
export const STORAGE_ACTIVE_SESSION_KEY = 'liga_elemental_active_session_v1';

export interface StoredAccount {
  id: string;
  username: string;
  displayName: string;
  role: AccountRole;
  createdAt: string;
  coins: number;
  unlockedIds: FighterId[];
  stadiumId: StadiumId;
  uclProgress: UclProgress;
  tutorialDone: boolean;
}

export type PublicAccount = StoredAccount;

function normalizeKey(usernameOrEmail: string): string {
  return usernameOrEmail.trim().toLowerCase();
}

function loadStore(): Record<string, StoredAccount> {
  try {
    const raw = window.localStorage.getItem(STORAGE_ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, StoredAccount>;
    }
  } catch {
    // Ignore parse errors
  }
  return {};
}

function saveStore(store: Record<string, StoredAccount>): void {
  try {
    window.localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveSessionAccount(): PublicAccount | null {
  try {
    const id = window.localStorage.getItem(STORAGE_ACTIVE_SESSION_KEY);
    if (!id) return null;
    const store = loadStore();
    const acc = store[id];
    return acc ? sanitizeAccount(acc) : null;
  } catch {
    return null;
  }
}

function sanitizeAccount(acc: StoredAccount): PublicAccount {
  const validUnlocked = Array.isArray(acc.unlockedIds)
    ? acc.unlockedIds.filter((id) => id in FIGHTER_CONFIGS)
    : [];
  const ensuredUnlocked =
    acc.role === 'developer'
      ? ALL_FIGHTER_IDS
      : validUnlocked.length > 0
      ? validUnlocked
      : [...PLAYER_STARTER_IDS];
  return {
    id: acc.id,
    username: acc.username,
    displayName: acc.displayName,
    role: acc.role,
    createdAt: acc.createdAt,
    coins: typeof acc.coins === 'number' && Number.isFinite(acc.coins) ? acc.coins : INITIAL_COINS,
    unlockedIds: ensuredUnlocked,
    stadiumId: acc.stadiumId ?? DEFAULT_STADIUM_ID,
    uclProgress: {
      ...DEFAULT_UCL_PROGRESS,
      ...(acc.uclProgress ?? {}),
    },
    tutorialDone: !!acc.tutorialDone,
  };
}

export function setActiveSession(accountId: string | null): void {
  try {
    if (accountId) {
      window.localStorage.setItem(STORAGE_ACTIVE_SESSION_KEY, accountId);
    } else {
      window.localStorage.removeItem(STORAGE_ACTIVE_SESSION_KEY);
    }
  } catch {
    // Ignore quota errors
  }
}

export function hasDeveloperAccount(): boolean {
  const store = loadStore();
  return Object.values(store).some((acc) => acc.role === 'developer');
}

export function listPlayerAccounts(): PublicAccount[] {
  const store = loadStore();
  return Object.values(store)
    .filter((acc) => acc.role === 'player')
    .map(sanitizeAccount)
    .sort((a, b) => b.uclProgress.wins - a.uclProgress.wins);
}

export interface AuthResult {
  ok: boolean;
  account?: PublicAccount;
  error?: string;
}

export function registerPlayerAccount(params: {
  username: string;
  displayName: string;
}): AuthResult {
  const username = params.username.trim();
  const key = normalizeKey(username);
  const displayName = params.displayName.trim();

  if (key === normalizeKey(DEVELOPER_EMAIL)) {
    return {
      ok: false,
      error: 'Email ini khusus untuk Akun Developer. Gunakan tab Developer.',
    };
  }
  if (key.length < 3 || key.length > 32) {
    return { ok: false, error: 'Username harus terdiri dari 3–32 karakter.' };
  }
  if (displayName.length < 2 || displayName.length > 20) {
    return { ok: false, error: 'Nama pemain harus 2–20 karakter.' };
  }

  const store = loadStore();
  if (store[key]) {
    return { ok: false, error: 'Username ini sudah terdaftar. Silakan Masuk.' };
  }

  const newAcc: StoredAccount = {
    id: key,
    username,
    displayName,
    role: 'player',
    createdAt: new Date().toISOString(),
    coins: INITIAL_COINS,
    unlockedIds: [...PLAYER_STARTER_IDS], // Starts strictly with Rare 1: VfB Stuttgart
    stadiumId: DEFAULT_STADIUM_ID,
    uclProgress: { ...DEFAULT_UCL_PROGRESS },
    tutorialDone: false,
  };

  store[key] = newAcc;
  saveStore(store);
  setActiveSession(newAcc.id);
  return { ok: true, account: sanitizeAccount(newAcc) };
}

export function loginPlayerAccount(params: { username: string }): AuthResult {
  const key = normalizeKey(params.username);
  const store = loadStore();
  const acc = store[key];
  if (!acc) {
    return { ok: false, error: 'Akun pemain tidak ditemukan.' };
  }
  if (acc.role === 'developer') {
    return {
      ok: false,
      error: 'Akun ini adalah Akun Developer. Masuk lewat tab Developer.',
    };
  }
  setActiveSession(acc.id);
  return { ok: true, account: sanitizeAccount(acc) };
}

export function setupOrLoginDeveloperAccount(params: {
  email: string;
  displayName?: string;
}): AuthResult {
  const key = normalizeKey(params.email);
  if (key !== normalizeKey(DEVELOPER_EMAIL)) {
    return {
      ok: false,
      error: `Tab Developer khusus untuk email pemilik (${DEVELOPER_EMAIL}).`,
    };
  }

  const store = loadStore();
  const existing = store[key];

  if (existing) {
    setActiveSession(existing.id);
    return { ok: true, account: sanitizeAccount(existing) };
  }

  const devAcc: StoredAccount = {
    id: key,
    username: DEVELOPER_EMAIL,
    displayName: (params.displayName ?? 'Developer').trim() || 'Developer',
    role: 'developer',
    createdAt: new Date().toISOString(),
    coins: 999999,
    unlockedIds: [...ALL_FIGHTER_IDS],
    stadiumId: DEFAULT_STADIUM_ID,
    uclProgress: { ...DEFAULT_UCL_PROGRESS },
    tutorialDone: true,
  };
  store[key] = devAcc;
  saveStore(store);
  setActiveSession(devAcc.id);
  return { ok: true, account: sanitizeAccount(devAcc) };
}

export function saveAccountProgress(
  accountId: string,
  patch: Partial<
    Pick<
      StoredAccount,
      'coins' | 'unlockedIds' | 'stadiumId' | 'uclProgress' | 'tutorialDone' | 'displayName'
    >
  >
): void {
  const store = loadStore();
  const existing = store[accountId];
  if (!existing) return;
  store[accountId] = {
    ...existing,
    ...patch,
    id: existing.id,
    role: existing.role,
  };
  saveStore(store);
}
