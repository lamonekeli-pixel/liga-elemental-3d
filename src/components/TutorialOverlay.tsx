import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  Flame,
  Mountain,
  Play,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { FIGHTER_CONFIGS } from '../game/types';

interface TutorialOverlayProps {
  playerName: string;
  onComplete: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
  playerName,
  onComplete,
}) => {
  const [step, setStep] = useState(0);
  const stuttgart = FIGHTER_CONFIGS.eu_stuttgart;
  const totalSteps = 4;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050811]/88 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-amber-400/45 bg-[#0b1120] shadow-2xl">
        {/* Progress Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0f172a] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Sparkles className="h-4 w-4" />
            Tutorial · Langkah {step + 1} / {totalSteps}
          </div>
          <button
            type="button"
            onClick={onComplete}
            aria-label="Lewati Tutorial"
            className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >
            Lewati
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Step Dots */}
        <div className="flex gap-1.5 bg-[#080d19] px-5 py-2">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= step ? 'bg-amber-400' : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6">
          {step === 0 && (
            <div className="text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-sky-400/70 bg-white/95 p-2 shadow-lg">
                <img
                  src={stuttgart.imageUrl}
                  alt={stuttgart.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>
              <h2
                id="tutorial-title"
                className="font-display mt-3 text-3xl font-extrabold uppercase text-white"
              >
                Selamat Datang, {playerName}!
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Perjalananmu dimulai dari{' '}
                <strong className="text-sky-300">Rare 1 — VfB Stuttgart</strong>{' '}
                (Elemen Tanah). Kumpulkan koin dari setiap pertandingan untuk
                membuka klub Epic, Mythic, Robot, dan 36 Klub Eropa!
              </p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-amber-400/35 bg-amber-500/12 px-3 py-1.5 text-xs font-bold text-amber-300">
                <Coins className="h-4 w-4" />
                Bonus Awal Akun: 10.000 Koin
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2
                id="tutorial-title"
                className="font-display text-3xl font-extrabold uppercase text-white"
              >
                Cara Bertarung
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Gunakan keyboard (atau tombol layar di HP) untuk mengalahkan
                lawan:
              </p>
              <div className="mt-3.5 grid grid-cols-2 gap-2.5 text-xs">
                <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#080d19] p-2.5">
                  <Swords className="h-4 w-4 shrink-0 text-amber-300" />
                  <div>
                    <div className="font-bold text-white">J / Spasi</div>
                    <div className="text-[11px] text-slate-400">Serang</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#080d19] p-2.5">
                  <Wind className="h-4 w-4 shrink-0 text-sky-300" />
                  <div>
                    <div className="font-bold text-white">Shift</div>
                    <div className="text-[11px] text-slate-400">Dash Cepat</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#080d19] p-2.5">
                  <Shield className="h-4 w-4 shrink-0 text-emerald-300" />
                  <div>
                    <div className="font-bold text-white">K (Tahan)</div>
                    <div className="text-[11px] text-slate-400">Tangkis</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#080d19] p-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-yellow-300" />
                  <div>
                    <div className="font-bold text-white">L / E</div>
                    <div className="text-[11px] text-slate-400">Jurus Utama</div>
                  </div>
                </div>
              </div>
              <div className="mt-3 rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-[11px] text-sky-200">
                <strong>Gerak P1:</strong> WASD (di UCL PvP,{' '}
                <strong>P2</strong> pakai Panah + Enter / M / N / O).
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2
                id="tutorial-title"
                className="font-display text-3xl font-extrabold uppercase text-white"
              >
                Elemen &amp; Mode UCL Eropa
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg border border-orange-400/30 bg-orange-500/10 p-2.5">
                  <Flame className="mx-auto h-5 w-5 text-orange-400" />
                  <div className="mt-1 font-bold text-white">Api</div>
                  <div className="text-[10px] text-slate-300">Kuat vs Alam</div>
                </div>
                <div className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 p-2.5">
                  <Zap className="mx-auto h-5 w-5 text-cyan-300" />
                  <div className="mt-1 font-bold text-white">Petir</div>
                  <div className="text-[10px] text-slate-300">Kuat vs Api</div>
                </div>
                <div className="rounded-lg border border-amber-400/30 bg-amber-500/10 p-2.5">
                  <Mountain className="mx-auto h-5 w-5 text-amber-300" />
                  <div className="mt-1 font-bold text-white">Tanah</div>
                  <div className="text-[10px] text-slate-300">Kuat vs Petir</div>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                <strong className="text-white">Duel &amp; Battle Royale</strong>{' '}
                berlangsung 3 ronde dengan skor 1–100. Di{' '}
                <strong className="text-sky-300">Mode UCL PvP</strong>, hanya
                klub Eropa yang bisa bertarung (5–10 ronde, waktu 20 menit,
                wajib Player vs Player).
              </p>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2
                id="tutorial-title"
                className="font-display text-3xl font-extrabold uppercase text-white"
              >
                Koin, Spin UCL &amp; Rank 1–20
              </h2>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-lg bg-[#080d19] px-3 py-2">
                  <span className="text-slate-300">Menang pakai Rare / Epic</span>
                  <span className="font-mono-num font-bold text-sky-300">
                    +6.000 Koin
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-[#080d19] px-3 py-2">
                  <span className="text-slate-300">Menang pakai Mythic</span>
                  <span className="font-mono-num font-bold text-cyan-300">
                    +10.000 Koin
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-[#080d19] px-3 py-2">
                  <span className="text-slate-300">Menang pakai Exclusive</span>
                  <span className="font-mono-num font-bold text-amber-300">
                    +30.000 Koin
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-blue-400/35 bg-blue-500/10 p-2.5 text-[11px] text-slate-200">
                <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Gunakan koin di <strong>Toko</strong> atau{' '}
                  <strong>Spin Khusus UCL (300.000)</strong> untuk Real Madrid.
                  Raih Rank #1 untuk Exclusive gratis, atau 3× MVP UCL untuk{' '}
                  <strong>Arsenal Mode Petir</strong>!
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#0f172a] px-5 py-3.5">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </button>

          {step < totalSteps - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
              className="flex items-center gap-1 rounded-lg bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
            >
              Lanjut
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-400 px-5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Mulai Main!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
