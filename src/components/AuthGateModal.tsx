import React, { useState } from 'react';
import {
  LogIn,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import {
  hasDeveloperAccount,
  loginPlayerAccount,
  PublicAccount,
  registerPlayerAccount,
  setupOrLoginDeveloperAccount,
} from '../game/accounts';
import { DEVELOPER_EMAIL, FIGHTER_CONFIGS } from '../game/types';

interface AuthGateModalProps {
  onAuthenticated: (account: PublicAccount, isNewPlayer: boolean) => void;
}

export const AuthGateModal: React.FC<AuthGateModalProps> = ({
  onAuthenticated,
}) => {
  const [accountType, setAccountType] = useState<'player' | 'developer'>('player');
  const [playerMode, setPlayerMode] = useState<'login' | 'register'>('register');
  const [devExists] = useState<boolean>(() => hasDeveloperAccount());

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [devEmail, setDevEmail] = useState(DEVELOPER_EMAIL);
  const [devName, setDevName] = useState('Developer');

  const [error, setError] = useState<string | null>(null);

  const stuttgart = FIGHTER_CONFIGS.eu_stuttgart;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (accountType === 'player') {
      if (playerMode === 'register') {
        const res = registerPlayerAccount({ username, displayName });
        if (!res.ok || !res.account) {
          setError(res.error ?? 'Pendaftaran gagal.');
          return;
        }
        onAuthenticated(res.account, true);
      } else {
        const res = loginPlayerAccount({ username });
        if (!res.ok || !res.account) {
          setError(res.error ?? 'Login gagal.');
          return;
        }
        onAuthenticated(res.account, false);
      }
    } else {
      const res = setupOrLoginDeveloperAccount({
        email: devEmail,
        displayName: devName,
      });
      if (!res.ok || !res.account) {
        setError(res.error ?? 'Login Developer gagal.');
        return;
      }
      onAuthenticated(res.account, false);
    }
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050811]/86 p-3 sm:p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#0b1120] shadow-2xl">
        {/* Top Hero Banner */}
        <div className="border-b border-white/10 bg-[#0f172a] px-5 py-4 text-center">
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-white">
            Liga Elemental 3D
          </h1>
          <p className="mt-0.5 text-xs text-slate-300">
            Masuk tanpa password · Data tersimpan di perangkat ini
          </p>
        </div>

        {/* Account Separation Tabs: Player vs Developer */}
        <div className="grid grid-cols-2 border-b border-white/10 bg-[#080d19] p-1.5">
          <button
            type="button"
            onClick={() => {
              setAccountType('player');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors ${
              accountType === 'player'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Akun Pemain
          </button>
          <button
            type="button"
            onClick={() => {
              setAccountType('developer');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors ${
              accountType === 'developer'
                ? 'bg-cyan-400 text-slate-950'
                : 'text-cyan-200 hover:bg-cyan-500/15'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Akun Developer
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
          {accountType === 'player' ? (
            <>
              {/* Player Login / Register Toggle */}
              <div className="flex gap-1.5 rounded-lg bg-[#080d19] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setPlayerMode('register');
                    setError(null);
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold transition-colors ${
                    playerMode === 'register'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Daftar Baru
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlayerMode('login');
                    setError(null);
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold transition-colors ${
                    playerMode === 'login'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Masuk
                </button>
              </div>

              {playerMode === 'register' && (
                <>
                  {/* Starter Rare 1: VfB Stuttgart Highlight */}
                  <div className="flex items-center gap-3 rounded-xl border border-sky-400/35 bg-sky-500/10 p-2.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/95 p-1">
                      <img
                        src={stuttgart.imageUrl}
                        alt={stuttgart.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-sky-300">
                        <Sparkles className="h-3 w-3" />
                        Clubball Awal · Rare 1
                      </div>
                      <div className="font-display text-lg font-bold leading-tight text-white">
                        {stuttgart.name}
                      </div>
                      <div className="text-[10px] text-slate-300">
                        +10.000 Koin &amp; Tutorial Langkah demi Langkah
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-200">
                      Nama Pemain (Tampil di Game &amp; Rank)
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Contoh: BimaFC"
                      maxLength={20}
                      required
                      className="w-full rounded-lg border border-white/15 bg-[#070b14] px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-200">
                  Username / Email Pemain
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: bima123"
                  required
                  className="w-full rounded-lg border border-white/15 bg-[#070b14] px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400"
                />
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-3 py-2.5 text-xs text-cyan-100">
                <div className="flex items-center gap-1.5 font-bold text-cyan-300">
                  <ShieldCheck className="h-4 w-4" />
                  Akses Terpisah Khusus Developer
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-300">
                  Terpisah dari akun pemain biasa. Langsung masuk tanpa password
                  untuk mengakses semua 63 klub &amp; Panel Developer.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-200">
                  Email Developer
                </label>
                <input
                  type="email"
                  value={devEmail}
                  onChange={(e) => setDevEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-white/15 bg-[#070b14] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              {!devExists && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-200">
                    Nama Developer
                  </label>
                  <input
                    type="text"
                    value={devName}
                    onChange={(e) => setDevName(e.target.value)}
                    placeholder="Developer"
                    maxLength={20}
                    className="w-full rounded-lg border border-white/15 bg-[#070b14] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </div>
              )}
            </>
          )}

          {error && (
            <div className="rounded-lg border border-rose-400/45 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 transition-colors ${
              accountType === 'developer'
                ? 'bg-cyan-400 hover:bg-cyan-300'
                : 'bg-amber-400 hover:bg-amber-300'
            }`}
          >
            {accountType === 'developer'
              ? devExists
                ? 'Masuk sebagai Developer'
                : 'Aktifkan & Masuk Developer'
              : playerMode === 'register'
              ? 'Daftar & Mulai Tutorial'
              : 'Masuk ke Arena'}
          </button>
        </form>
      </div>
    </div>
  );
};
