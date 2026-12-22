import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  Coins,
  Crown,
  Gift,
  Lock,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  buildUclLeaderboard,
  EURO_EXCLUSIVE_NON_MADRID_IDS,
  EURO_SKIN_IDS,
  FIGHTER_CONFIGS,
  FighterId,
  formatIdNumber,
  UCL_CONSOLATION_COINS,
  UCL_MVP_UNLOCK_COUNT,
  UCL_SPIN_DUPLICATE_CASHBACK,
  UCL_SPIN_PITY_LIMIT,
  UCL_SPIN_PRICE,
  UclProgress,
} from '../game/types';
import { ElementIcon, getRankBadgeClass } from './TitleDock';

export type UclTab = 'spin' | 'rank' | 'skins';

export interface UclSpinResult {
  id: FighterId;
  isDuplicate: boolean;
  cashback: number;
  wasPity: boolean;
}

interface UclModalProps {
  initialTab?: UclTab;
  coins: number;
  unlockedIds: FighterId[];
  progress: UclProgress;
  playerName?: string;
  isDeveloper?: boolean;
  onClose: () => void;
  onExecuteSpin: () => UclSpinResult | null;
  onClaimRankExclusive: (id: FighterId) => void;
  onClaimConsolation: () => void;
  onClaimArsenalMvp: () => void;
  onEquipFighter: (id: FighterId) => void;
}

export const UclModal: React.FC<UclModalProps> = ({
  initialTab = 'spin',
  coins,
  unlockedIds,
  progress,
  playerName,
  isDeveloper = false,
  onClose,
  onExecuteSpin,
  onClaimRankExclusive,
  onClaimConsolation,
  onClaimArsenalMvp,
  onEquipFighter,
}) => {
  const [tab, setTab] = useState<UclTab>(initialTab);
  const [spinning, setSpinning] = useState(false);
  const [reelIndex, setReelIndex] = useState(0);
  const [lastSpin, setLastSpin] = useState<UclSpinResult | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  const leaderboard = buildUclLeaderboard(progress);
  const playerRow = leaderboard.find((r) => r.isPlayer) ?? leaderboard[leaderboard.length - 1];
  const ownedEuroCount = EURO_SKIN_IDS.filter((id) => unlockedIds.includes(id)).length;
  const realMadrid = FIGHTER_CONFIGS.eu_real_madrid;
  const ownsRealMadrid = unlockedIds.includes('eu_real_madrid');
  const arsenalPetir = FIGHTER_CONFIGS.eu_arsenal_petir;
  const ownsArsenalPetir = unlockedIds.includes('eu_arsenal_petir');

  const canSpin = !spinning && coins >= UCL_SPIN_PRICE;
  const isRank1 = playerRow.rank === 1;
  const hasManyLosses = progress.losses > progress.wins;
  const canClaimArsenal = progress.mvpCount >= UCL_MVP_UNLOCK_COUNT && !ownsArsenalPetir;
  const availableExclusivePrizes = EURO_EXCLUSIVE_NON_MADRID_IDS.filter(
    (id) => !unlockedIds.includes(id)
  );

  const handleSpinClick = () => {
    if (!canSpin) return;
    const outcome = onExecuteSpin();
    if (!outcome) return;

    setSpinning(true);
    setLastSpin(null);

    let step = 0;
    const totalSteps = 18;
    const runStep = () => {
      step++;
      if (step < totalSteps) {
        setReelIndex(Math.floor(Math.random() * EURO_SKIN_IDS.length));
        const delay = 55 + Math.floor((step / totalSteps) * 165);
        spinTimerRef.current = window.setTimeout(runStep, delay);
      } else {
        const landedIdx = EURO_SKIN_IDS.indexOf(outcome.id);
        setReelIndex(landedIdx >= 0 ? landedIdx : 0);
        setSpinning(false);
        setLastSpin(outcome);
      }
    };
    spinTimerRef.current = window.setTimeout(runStep, 55);
  };

  const reelPreviewIds = [
    EURO_SKIN_IDS[(reelIndex - 2 + EURO_SKIN_IDS.length) % EURO_SKIN_IDS.length],
    EURO_SKIN_IDS[(reelIndex - 1 + EURO_SKIN_IDS.length) % EURO_SKIN_IDS.length],
    EURO_SKIN_IDS[reelIndex % EURO_SKIN_IDS.length],
    EURO_SKIN_IDS[(reelIndex + 1) % EURO_SKIN_IDS.length],
    EURO_SKIN_IDS[(reelIndex + 2) % EURO_SKIN_IDS.length],
  ];

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050811]/92 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ucl-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-blue-400/40 bg-[#0b1120] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0f172a] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/20 text-sky-300">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="ucl-modal-title"
                className="font-display text-2xl font-extrabold uppercase leading-none text-white"
              >
                Update UCL Eropa
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                Wajib PvP (P1 vs P2) · 5–10 Ronde · 20 Menit · 36 Skin UCL
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="font-mono-num flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/12 px-3 py-1.5 text-sm font-bold text-amber-300">
              <Coins className="h-4 w-4 text-amber-400" />
              {formatIdNumber(coins)}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Panel UCL"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex shrink-0 items-center gap-1.5 border-b border-white/10 bg-[#0c1324] px-4 py-2 sm:px-5">
          <button
            type="button"
            onClick={() => setTab('spin')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
              tab === 'spin'
                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Spin Khusus (300.000)
          </button>
          <button
            type="button"
            onClick={() => setTab('rank')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
              tab === 'rank'
                ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Rank 1–20 (#{playerRow.rank})
          </button>
          <button
            type="button"
            onClick={() => setTab('skins')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
              tab === 'skins'
                ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
            36 Skin UCL ({ownedEuroCount}/36)
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'spin' && (
            <div className="space-y-4">
              {/* Featured Real Madrid Mecha Prize Banner */}
              <div className="flex flex-col gap-4 rounded-xl border border-amber-400/45 bg-[#121a2e] p-4 sm:flex-row sm:items-center">
                <div className="relative mx-auto flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-amber-400/80 bg-white/95 p-1.5 sm:mx-0">
                  <img
                    src={realMadrid.imageUrl}
                    alt={realMadrid.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                  <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-slate-950">
                    <Crown className="h-2.5 w-2.5" />
                    Eksklusif Spin
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-3xl font-extrabold leading-none text-amber-300">
                        {realMadrid.name}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-300">
                        <span>Lv {realMadrid.level}</span>
                        <span>·</span>
                        <span className="font-semibold text-cyan-300">Robot Mecha Mahkota</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-amber-300">
                          <ElementIcon element={realMadrid.element} className="h-3 w-3" />
                          {realMadrid.elementLabel}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Biaya Spin</div>
                      <div className="font-mono-num flex items-center justify-end gap-1 text-xl font-extrabold text-amber-300">
                        <Coins className="h-4 w-4 text-amber-400" />
                        {formatIdNumber(UCL_SPIN_PRICE)}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-300">
                    Real Madrid hanya bisa didapatkan dari Spin Khusus UCL. Dijamin pasti dapat pada
                    spin ke-{UCL_SPIN_PITY_LIMIT} (pity {progress.spinPity}/{UCL_SPIN_PITY_LIMIT}).
                  </p>
                  {ownsRealMadrid && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300">
                      <Check className="h-3.5 w-3.5" />
                      Sudah Dimiliki!
                    </div>
                  )}
                </div>
              </div>

              {/* Animated Roulette Strip */}
              <div className="rounded-xl border border-blue-400/35 bg-[#080d19] p-4">
                <div className="mb-2 text-center text-[11px] font-bold uppercase tracking-wider text-sky-300">
                  {spinning ? 'Memutar Spin Khusus UCL...' : 'Area Hadiah Spin UCL'}
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {reelPreviewIds.map((id, idx) => {
                    const f = FIGHTER_CONFIGS[id];
                    const center = idx === 2;
                    return (
                      <div
                        key={`${id}-${idx}`}
                        className={`flex flex-col items-center rounded-lg border p-2 transition-colors ${
                          center
                            ? 'scale-105 border-amber-400 bg-amber-500/15'
                            : 'border-white/10 bg-white/[0.03] opacity-65'
                        }`}
                      >
                        <div className="flex h-14 w-14 items-center justify-center rounded bg-white/95 p-1">
                          <img
                            src={f.imageUrl}
                            alt={f.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <span className="mt-1 w-full truncate text-center text-[10px] font-bold text-white">
                          {f.shortName}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Result Banner */}
                {lastSpin && (() => {
                  const won = FIGHTER_CONFIGS[lastSpin.id];
                  return (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-400/45 bg-emerald-500/10 px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={won.imageUrl}
                          alt={won.name}
                          referrerPolicy="no-referrer"
                          className="h-11 w-11 rounded bg-white/95 object-contain p-0.5"
                        />
                        <div>
                          <div className="text-[10px] font-bold uppercase text-emerald-300">
                            {lastSpin.isDuplicate
                              ? `Duplikat — Cashback +${formatIdNumber(lastSpin.cashback)} Koin`
                              : lastSpin.wasPity
                              ? 'Jaminan Pity! Skin Baru'
                              : 'Berhasil Didapatkan!'}
                          </div>
                          <div className="font-display text-xl font-extrabold text-white">
                            {won.name}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onEquipFighter(won.id)}
                        className="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-300"
                      >
                        Pakai Sekarang
                      </button>
                    </div>
                  );
                })()}

                {/* Spin Button + Pity Progress */}
                <div className="mt-4 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    disabled={!canSpin}
                    onClick={handleSpinClick}
                    className={`flex min-h-[44px] w-full max-w-sm items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide transition-colors ${
                      canSpin
                        ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-400'
                    }`}
                  >
                    <Sparkles className="h-4 w-4" />
                    {spinning
                      ? 'Sedang Memutar...'
                      : coins >= UCL_SPIN_PRICE
                      ? `Putar Spin — ${formatIdNumber(UCL_SPIN_PRICE)} Koin`
                      : `Butuh ${formatIdNumber(UCL_SPIN_PRICE)} Koin`}
                  </button>
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                    <span>Real Madrid: 12% (Pasti di {UCL_SPIN_PITY_LIMIT}× spin)</span>
                    <span>Exclusive Eropa: 22%</span>
                    <span>Klub Eropa: 66%</span>
                    <span>Duplikat: +{formatIdNumber(UCL_SPIN_DUPLICATE_CASHBACK)} Koin</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'rank' && (
            <div className="space-y-4">
              {/* Reward Claim Cards */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {/* 1. Rank #1 Reward */}
                <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-amber-400/40 bg-[#141b2e] p-3.5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-amber-300">
                      <Crown className="h-4 w-4" />
                      Hadiah Rank #1
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Menang paling banyak → pilih 1 skin Exclusive Eropa GRATIS (kecuali Real Madrid).
                    </p>
                  </div>
                  {progress.claimedRankExclusive ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                      <Check className="h-3.5 w-3.5" />
                      Sudah Diklaim
                    </span>
                  ) : isRank1 && availableExclusivePrizes.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {availableExclusivePrizes.map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onClaimRankExclusive(id)}
                          className="rounded-md bg-amber-400 px-2 py-1 text-[10px] font-bold text-slate-950 hover:bg-amber-300"
                        >
                          {FIGHTER_CONFIGS[id].shortName}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400">
                      Saat ini Rank #{playerRow.rank} (butuh &gt;12 menang)
                    </span>
                  )}
                </div>

                {/* 2. Consolation Reward */}
                <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-500/35 bg-[#111829] p-3.5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-slate-200">
                      <Gift className="h-4 w-4 text-sky-300" />
                      Hiburan Kalah Banyak
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Jika total kalah lebih banyak dari menang, dapat {formatIdNumber(UCL_CONSOLATION_COINS)} Koin.
                    </p>
                  </div>
                  {progress.claimedConsolation ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                      <Check className="h-3.5 w-3.5" />
                      60.000 Koin Diklaim
                    </span>
                  ) : hasManyLosses ? (
                    <button
                      type="button"
                      onClick={onClaimConsolation}
                      className="rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-300"
                    >
                      Klaim {formatIdNumber(UCL_CONSOLATION_COINS)} Koin
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400">
                      Rekor kamu: {progress.wins}M – {progress.losses}K
                    </span>
                  )}
                </div>

                {/* 3. MVP Reward — Arsenal Mode Petir */}
                <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-cyan-400/45 bg-[#0e1c2e] p-3.5">
                  <div className="flex items-start gap-2.5">
                    <img
                      src={arsenalPetir.imageUrl}
                      alt={arsenalPetir.name}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 shrink-0 rounded-lg border border-cyan-400/70 bg-white/95 object-contain p-0.5"
                    />
                    <div>
                      <div className="flex items-center gap-1 text-xs font-extrabold uppercase text-cyan-300">
                        <Zap className="h-3.5 w-3.5" />
                        Arsenal Mode Petir
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-300">
                        Sering MVP ({progress.mvpCount}/{UCL_MVP_UNLOCK_COUNT}× MVP UCL)
                      </p>
                    </div>
                  </div>
                  {ownsArsenalPetir ? (
                    <button
                      type="button"
                      onClick={() => onEquipFighter('eu_arsenal_petir')}
                      className="flex items-center justify-center gap-1 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-300"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Dimiliki · Pakai
                    </button>
                  ) : canClaimArsenal ? (
                    <button
                      type="button"
                      onClick={onClaimArsenalMvp}
                      className="rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                    >
                      Klaim Gratis Sekarang!
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400">
                      Butuh {Math.max(0, UCL_MVP_UNLOCK_COUNT - progress.mvpCount)}× MVP lagi
                    </span>
                  )}
                </div>
              </div>

              {/* Developer separation note */}
              {isDeveloper && (
                <div className="rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-2 text-[11px] font-medium text-cyan-200">
                  Akun Developer terpisah dari peringkat pemain.
                </div>
              )}

              {/* Leaderboard Table 1-20 */}
              <div className="overflow-hidden rounded-xl border border-white/12 bg-[#080d19]">
                <div className="grid grid-cols-[46px_1fr_72px_72px_64px] border-b border-white/10 bg-[#0f172a] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span>Rank</span>
                  <span>Pemain</span>
                  <span className="text-center">Menang</span>
                  <span className="text-center">Kalah</span>
                  <span className="text-center">MVP</span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
                  {leaderboard.map((row) => (
                    <div
                      key={`${row.rank}-${row.name}`}
                      className={`grid grid-cols-[46px_1fr_72px_72px_64px] items-center px-3 py-2 text-xs ${
                        row.isPlayer
                          ? 'bg-amber-400/15 font-bold text-amber-200'
                          : row.rank === 1
                          ? 'bg-amber-500/8 text-white'
                          : 'text-slate-200'
                      }`}
                    >
                      <span className="font-mono-num flex items-center gap-1 font-extrabold">
                        {row.rank === 1 && <Crown className="h-3.5 w-3.5 text-amber-400" />}
                        #{row.rank}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate">
                          {row.isPlayer && playerName ? `${playerName} (Kamu)` : row.name}
                        </div>
                        <div className="text-[10px] font-normal text-slate-400">
                          {row.clubLabel}
                        </div>
                      </div>
                      <span className="font-mono-num text-center text-emerald-300">
                        {row.wins}
                      </span>
                      <span className="font-mono-num text-center text-rose-300">
                        {row.losses}
                      </span>
                      <span className="font-mono-num text-center text-cyan-300">
                        {row.mvpCount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'skins' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-white">
                  Koleksi 36 Skin UCL Eropa ({ownedEuroCount}/36)
                </div>
                <div className="h-2 w-48 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full origin-left bg-sky-400 transition-transform"
                    style={{ transform: `scaleX(${ownedEuroCount / 36})` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
                {EURO_SKIN_IDS.map((id) => {
                  const f = FIGHTER_CONFIGS[id];
                  const owned = unlockedIds.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        if (owned) onEquipFighter(id);
                        else if (f.unlockSource === 'spin') setTab('spin');
                      }}
                      className={`relative flex flex-col items-center rounded-xl border p-2 text-center transition-colors ${
                        owned
                          ? 'border-emerald-400/50 bg-emerald-500/10 hover:bg-emerald-500/18'
                          : f.id === 'eu_real_madrid'
                          ? 'border-amber-400/45 bg-amber-500/8 hover:bg-amber-500/14'
                          : 'border-white/10 bg-white/[0.03]'
                      }`}
                    >
                      <div className="relative flex h-16 w-16 items-center justify-center rounded-lg bg-white/95 p-1">
                        <img
                          src={f.imageUrl}
                          alt={f.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className={`h-full w-full object-contain ${owned ? '' : 'opacity-65'}`}
                        />
                        {!owned && (
                          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-[#050811]/45">
                            <Lock className="h-4 w-4 text-amber-300" />
                          </div>
                        )}
                      </div>
                      <span className="mt-1.5 w-full truncate text-[11px] font-bold text-white">
                        {f.shortName}
                      </span>
                      <span
                        className={`mt-1 rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${getRankBadgeClass(
                          f.rank
                        )}`}
                      >
                        {f.id === 'eu_real_madrid' ? 'Spin UCL' : f.rank}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
