import React from 'react';
import {
  Coins,
  Crown,
  HelpCircle,
  LogOut,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { listPlayerAccounts, PublicAccount } from '../game/accounts';
import { FIGHTER_LIST, formatIdNumber } from '../game/types';

interface DevPanelModalProps {
  account: PublicAccount;
  onClose: () => void;
  onAddDevCoins: () => void;
  onUnlockAll: () => void;
  onPreviewTutorial: () => void;
  onLogout: () => void;
}

export const DevPanelModal: React.FC<DevPanelModalProps> = ({
  account,
  onClose,
  onAddDevCoins,
  onUnlockAll,
  onPreviewTutorial,
  onLogout,
}) => {
  const players = listPlayerAccounts();

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050811]/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dev-panel-title"
    >
      <div className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-cyan-400/50 bg-[#0b1120] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0f172a] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="dev-panel-title"
                className="font-display text-2xl font-extrabold uppercase leading-none text-cyan-300"
              >
                Panel Developer
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                {account.displayName} · {account.username} (Terpisah dari Akun
                Pemain)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Developer"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Quick Developer Tools */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={onAddDevCoins}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
            >
              <Coins className="h-4 w-4" />
              +100.000 Koin Dev
            </button>
            <button
              type="button"
              onClick={onUnlockAll}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-3 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
            >
              <Crown className="h-4 w-4" />
              Buka Semua ({FIGHTER_LIST.length})
            </button>
            <button
              type="button"
              onClick={onPreviewTutorial}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-3 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
            >
              <HelpCircle className="h-4 w-4" />
              Uji Tutorial Pemain
            </button>
          </div>

          {/* Registered Player Accounts List */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300">
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-amber-400" />
                Daftar Akun Pemain Terpisah ({players.length})
              </span>
              <span className="text-[10px] font-normal text-slate-400">
                Pemain mulai dari Rare 1: VfB Stuttgart
              </span>
            </div>

            {players.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#080d19] p-4 text-center text-xs text-slate-400">
                Belum ada akun pemain yang terdaftar di perangkat ini. Keluar
                dan daftar lewat tab Akun Pemain untuk mengujinya.
              </div>
            ) : (
              <div className="divide-y divide-white/5 overflow-hidden rounded-xl border border-white/12 bg-[#080d19]">
                {players.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {p.displayName}{' '}
                        <span className="font-normal text-slate-400">
                          (@{p.username})
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Klub: {p.unlockedIds.length}/{FIGHTER_LIST.length} ·
                        Tutorial: {p.tutorialDone ? 'Selesai' : 'Belum'}
                      </div>
                    </div>
                    <div className="font-mono-num flex items-center gap-3 text-[11px]">
                      <span className="text-amber-300">
                        {formatIdNumber(p.coins)} Koin
                      </span>
                      <span className="text-emerald-300">
                        {p.uclProgress.wins}M/{p.uclProgress.losses}K
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-[#0f172a] px-5 py-3">
          <span className="text-[11px] text-slate-400">
            Data akun disimpan lokal di browser perangkat ini.
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar Akun
          </button>
        </div>
      </div>
    </div>
  );
};
