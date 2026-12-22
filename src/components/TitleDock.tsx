import React, { useEffect, useState } from 'react';
import { PWAInstallButton } from './PWAInstallButton';
import {
  Bot,
  Coins,
  Crown,
  Flame,
  Flower2,
  Globe2,
  HelpCircle,
  Lock,
  LogOut,
  MapPin,
  Mountain,
  Play,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  User,
  Users,
  Zap,
} from 'lucide-react';
import {
  AccountRole,
  ElementType,
  FIGHTER_CONFIGS,
  FIGHTER_LIST,
  FighterConfig,
  FighterId,
  formatIdNumber,
  GameMode,
  PACK_SHOP_PRICE,
  STADIUM_LIST,
  StadiumId,
  UCL_MAX_ROUNDS,
  UCL_MIN_ROUNDS,
} from '../game/types';

type RegionFilter = 'all' | 'indonesia' | 'eropa';
type RosterFilter =
  | 'all'
  | 'owned'
  | 'robot'
  | 'exclusive'
  | 'mythic'
  | 'epic'
  | 'rare';

interface TitleDockProps {
  playerChoice: FighterId;
  rivalChoice: FighterId;
  mode: GameMode;
  stadiumId: StadiumId;
  coins: number;
  unlockedIds: FighterId[];
  uclRounds: number;
  accountName: string;
  accountRole: AccountRole;
  onSelectPlayer: (id: FighterId) => void;
  onSelectRival: (id: FighterId) => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectStadium: (id: StadiumId) => void;
  onSelectUclRounds: (rounds: number) => void;
  onOpenShop: () => void;
  onOpenUclSpin: () => void;
  onOpenUclRank: () => void;
  onOpenDevPanel: () => void;
  onOpenTutorial: () => void;
  onLogout: () => void;
  onStart: () => void;
}

export function ElementIcon({
  element,
  className = 'w-4 h-4',
}: {
  element: ElementType;
  className?: string;
}) {
  if (element === 'api') return <Flame className={className} />;
  if (element === 'petir') return <Zap className={className} />;
  if (element === 'tanah') return <Mountain className={className} />;
  if (element === 'cahaya') return <Sun className={className} />;
  return <Flower2 className={className} />;
}

export function getRankBadgeClass(rank: FighterConfig['rank']): string {
  if (rank === 'Exclusive') return 'bg-amber-400 text-slate-950';
  if (rank === 'Legendary') return 'bg-orange-500 text-slate-950';
  if (rank === 'Mythic') return 'bg-cyan-400 text-slate-950';
  if (rank === 'Epic') return 'bg-purple-500 text-white';
  return 'bg-sky-500 text-slate-950';
}

export const TitleDock: React.FC<TitleDockProps> = ({
  playerChoice,
  rivalChoice,
  mode,
  stadiumId,
  coins,
  unlockedIds,
  uclRounds,
  accountName,
  accountRole,
  onSelectPlayer,
  onSelectRival,
  onSelectMode,
  onSelectStadium,
  onSelectUclRounds,
  onOpenShop,
  onOpenUclSpin,
  onOpenUclRank,
  onOpenDevPanel,
  onOpenTutorial,
  onLogout,
  onStart,
}) => {
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('all');

  useEffect(() => {
    if (mode === 'ucl') {
      setRegionFilter('eropa');
    }
  }, [mode]);

  const effectiveRegion: RegionFilter = mode === 'ucl' ? 'eropa' : regionFilter;
  const selected = FIGHTER_CONFIGS[playerChoice];
  const rivalPool =
    mode === 'ucl'
      ? FIGHTER_LIST.filter((f) => f.region === 'eropa')
      : FIGHTER_LIST;
  const rivalOptions = rivalPool.filter((f) => f.id !== playerChoice);
  const effectiveRival =
    rivalChoice === playerChoice ||
    (mode === 'ucl' && FIGHTER_CONFIGS[rivalChoice].region !== 'eropa')
      ? (rivalOptions[0]?.id ?? 'eu_dortmund')
      : rivalChoice;

  const regionRoster = FIGHTER_LIST.filter((f) => {
    if (effectiveRegion === 'eropa') return f.region === 'eropa';
    if (effectiveRegion === 'indonesia') return f.region !== 'eropa';
    return true;
  });

  const filteredRoster = regionRoster.filter((f) => {
    if (rosterFilter === 'owned') return unlockedIds.includes(f.id);
    if (rosterFilter === 'robot') return !!f.isRobot;
    if (rosterFilter === 'exclusive') return f.rank === 'Exclusive';
    if (rosterFilter === 'mythic') return f.rank === 'Mythic';
    if (rosterFilter === 'epic') return f.rank === 'Epic';
    if (rosterFilter === 'rare') return f.rank === 'Rare';
    return true;
  });

  const filters: { id: RosterFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Semua', count: regionRoster.length },
    {
      id: 'owned',
      label: 'Dimiliki',
      count: regionRoster.filter((f) => unlockedIds.includes(f.id)).length,
    },
    {
      id: 'robot',
      label: 'Robot',
      count: regionRoster.filter((f) => f.isRobot).length,
    },
    {
      id: 'exclusive',
      label: 'Exclusive',
      count: regionRoster.filter((f) => f.rank === 'Exclusive').length,
    },
    {
      id: 'mythic',
      label: 'Mythic',
      count: regionRoster.filter((f) => f.rank === 'Mythic').length,
    },
    {
      id: 'epic',
      label: 'Epic',
      count: regionRoster.filter((f) => f.rank === 'Epic').length,
    },
    {
      id: 'rare',
      label: 'Rare',
      count: regionRoster.filter((f) => f.rank === 'Rare').length,
    },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
      {/* Compact Top Header */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-white uppercase drop-shadow sm:text-5xl">
            Liga Elemental 3D
          </h1>
          <p className="mt-0.5 text-xs font-medium tracking-wide text-slate-200/90 sm:text-sm">
            {mode === 'ucl'
              ? `Update UCL PvP · ${uclRounds} Ronde · 20 Menit · 36 Skin Eropa`
              : 'Indonesia & Eropa · 3 Ronde · Api > Alam > Tanah > Petir > Api'}
          </p>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {/* Active Account Pill */}
          <div
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
              accountRole === 'developer'
                ? 'border-cyan-400/50 bg-[#0b1926]/92 text-cyan-200'
                : 'border-white/20 bg-[#0b1120]/92 text-white'
            }`}
          >
            {accountRole === 'developer' ? (
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
            ) : (
              <User className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span className="max-w-[110px] truncate">{accountName}</span>
            {accountRole === 'developer' && (
              <span className="rounded bg-cyan-400 px-1 py-0.5 text-[9px] font-extrabold leading-none text-slate-950">
                DEV
              </span>
            )}
          </div>

          {accountRole === 'developer' && (
            <button
              type="button"
              onClick={onOpenDevPanel}
              className="flex items-center gap-1 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-bold text-cyan-200 transition-colors hover:bg-cyan-500/25"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Panel Dev</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenTutorial}
            title="Tutorial"
            aria-label="Buka Tutorial"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#0b1120]/92 text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Keluar Akun"
            aria-label="Keluar Akun"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-400/35 bg-[#1b0f18]/92 text-rose-200 transition-colors hover:bg-rose-500/25 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>

          {/* PWA Install Button for Android / Desktop / iOS */}
          <PWAInstallButton />

          {/* Coin Balance + Shop Trigger */}
          <button
            type="button"
            onClick={onOpenShop}
            className="flex items-center gap-2 rounded-lg border border-amber-400/45 bg-[#0b1120]/92 px-3 py-1.5 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-500/20"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-amber-400" />
            <span>Toko</span>
            <span className="h-3.5 w-px bg-amber-400/30" aria-hidden="true" />
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono-num">{formatIdNumber(coins)}</span>
          </button>

          {/* UCL Spin & Rank 1-20 Buttons */}
          <button
            type="button"
            onClick={onOpenUclSpin}
            className="flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-[#0b172c]/92 px-3 py-1.5 text-xs font-bold text-sky-300 transition-colors hover:bg-sky-500/20"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Spin UCL</span>
          </button>
          <button
            type="button"
            onClick={onOpenUclRank}
            className="flex items-center gap-1.5 rounded-lg border border-blue-400/50 bg-[#0b172c]/92 px-3 py-1.5 text-xs font-bold text-blue-200 transition-colors hover:bg-blue-500/20"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span>Rank 1–20</span>
          </button>

          {/* Mode Segmented Switcher */}
          <div className="flex items-center gap-1 rounded-lg border border-white/15 bg-[#0b1120]/90 p-1">
            <button
              type="button"
              onClick={() => onSelectMode('duel')}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'duel'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              Duel 1v1
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('royale')}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'royale'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Battle Royale
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('ucl')}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                mode === 'ucl'
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-sky-200 hover:bg-sky-500/20'
              }`}
            >
              <Trophy className="h-3.5 w-3.5" />
              UCL PvP
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Character Selection Dock — single horizontal strip keeps 3D showcase clear */}
      <section className="pointer-events-auto mx-auto w-full max-w-7xl rounded-xl border border-white/15 bg-[#0a101d]/92 p-3 sm:p-3.5">
        {/* Region Switcher + Roster Filter Pills */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {/* Region Switcher (locked to Eropa in UCL mode) */}
            {mode === 'ucl' ? (
              <div className="mr-1 flex shrink-0 items-center gap-1 rounded-md border border-sky-400/50 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-200">
                <Globe2 className="h-3 w-3 text-sky-300" />
                Khusus Klub Eropa
              </div>
            ) : (
              <div className="mr-1 flex shrink-0 items-center gap-0.5 rounded-md border border-white/12 bg-[#060b16] p-0.5">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'indonesia', label: 'Indo' },
                    { id: 'eropa', label: 'Eropa' },
                  ] as { id: RegionFilter; label: string }[]
                ).map((rg) => (
                  <button
                    key={rg.id}
                    type="button"
                    onClick={() => setRegionFilter(rg.id)}
                    className={`flex items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-[10px] font-bold transition-colors ${
                      effectiveRegion === rg.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {rg.id === 'eropa' && <Globe2 className="h-2.5 w-2.5" />}
                    {rg.label}
                  </button>
                ))}
              </div>
            )}

            {filters.map((item) => {
              const active = rosterFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRosterFilter(item.id)}
                  className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? item.id === 'robot'
                        ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                        : 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {item.id === 'robot' && <Bot className="h-3 w-3" />}
                  <span>{item.label}</span>
                  <span className="font-mono-num text-[10px] opacity-80">
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="hidden shrink-0 text-[10px] font-medium text-slate-400 md:inline">
            Geser ke kanan ({filteredRoster.length}/{FIGHTER_LIST.length} klub)
          </span>
        </div>

        {/* Single Horizontal Scrollable Roster Row */}
        <div className="flex gap-2 overflow-x-auto pb-1.5">
          {filteredRoster.map((f) => {
            const isUnlocked = unlockedIds.includes(f.id);
            const isSelected = f.id === playerChoice && isUnlocked;
            const isLocked = !isUnlocked;
            const price = f.price ?? PACK_SHOP_PRICE;

            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  if (isUnlocked) {
                    onSelectPlayer(f.id);
                  } else if (f.unlockSource === 'spin') {
                    onOpenUclSpin();
                  } else if (f.unlockSource === 'mvp') {
                    onOpenUclRank();
                  } else {
                    onOpenShop();
                  }
                }}
                className={`group relative flex min-w-[202px] shrink-0 items-center gap-2.5 rounded-lg border p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 sm:min-w-[216px] ${
                  isSelected
                    ? 'border-amber-400 bg-white/12'
                    : isLocked && f.isRobot
                    ? 'border-cyan-400/55 bg-cyan-500/[0.08] hover:bg-cyan-500/[0.15]'
                    : isLocked && f.isExclusive
                    ? 'border-amber-400/50 bg-amber-500/[0.07] hover:bg-amber-500/[0.14]'
                    : isLocked && f.rank === 'Mythic'
                    ? 'border-cyan-400/35 bg-cyan-500/[0.05] hover:bg-cyan-500/[0.11]'
                    : isLocked && f.rank === 'Epic'
                    ? 'border-purple-400/40 bg-purple-500/[0.06] hover:bg-purple-500/[0.12]'
                    : isLocked && f.rank === 'Rare'
                    ? 'border-sky-400/35 bg-sky-500/[0.05] hover:bg-sky-500/[0.11]'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.08]'
                }`}
              >
                {/* Character Thumbnail */}
                <div
                  className="relative flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white/95 p-1"
                  style={{
                    boxShadow: isSelected
                      ? `inset 0 0 0 2px ${f.primaryHex}`
                      : undefined,
                  }}
                >
                  <img
                    src={f.imageUrl}
                    alt={f.name}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className={`h-full w-full object-contain ${isLocked ? 'opacity-65' : ''}`}
                  />
                  {isLocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#060a14]/45">
                      <Lock className="h-4 w-4 text-amber-300" />
                    </div>
                  )}
                </div>

                {/* Slim Stats */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display truncate text-base font-bold leading-none text-white">
                      {f.shortName}
                    </span>
                    <span
                      className="flex shrink-0 items-center gap-0.5 text-[10px] font-semibold"
                      style={{ color: f.primaryHex }}
                    >
                      <ElementIcon element={f.element} className="h-3 w-3" />
                      {f.elementLabel}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-1 text-[10px]">
                    <span
                      className={`inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[9px] font-extrabold uppercase leading-none ${getRankBadgeClass(
                        f.rank
                      )}`}
                    >
                      {f.isExclusive && <Crown className="h-2.5 w-2.5" />}
                      {f.rank}
                    </span>
                    {f.isRobot && (
                      <span
                        className="inline-flex items-center rounded bg-cyan-500/20 px-1 py-0.5 text-[9px] font-bold text-cyan-200"
                        title="Robot Exclusive"
                      >
                        <Bot className="h-2.5 w-2.5" />
                      </span>
                    )}
                    <span className="font-medium text-slate-300">
                      Lv {f.level}
                    </span>
                  </div>

                  {isLocked ? (
                    <div className="font-mono-num mt-1 flex items-center gap-1 text-[11px] font-bold text-amber-300">
                      {f.unlockSource === 'spin' ? (
                        <>
                          <Sparkles className="h-3 w-3 text-amber-400" />
                          Spin 300.000
                        </>
                      ) : f.unlockSource === 'mvp' ? (
                        <>
                          <Zap className="h-3 w-3 text-cyan-300" />
                          <span className="text-cyan-300">Hadiah MVP UCL</span>
                        </>
                      ) : (
                        <>
                          <Coins className="h-3 w-3 text-amber-400" />
                          {formatIdNumber(price)} Koin
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="font-mono-num mt-1 flex items-center gap-2 text-[10px] text-slate-200">
                      <span>
                        <span className="text-slate-400">HP </span>
                        {formatIdNumber(f.maxHp)}
                      </span>
                      <span>
                        <span className="text-slate-400">ATK </span>
                        {formatIdNumber(f.atk)}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Compact 5-Stadium Selector Bar */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2">
          <div className="mr-1 flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            <span>Stadion</span>
          </div>
          <div className="flex flex-1 flex-wrap items-center gap-1.5">
            {STADIUM_LIST.map((st) => {
              const active = st.id === stadiumId;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelectStadium(st.id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'border-amber-400 bg-white/14 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/40"
                    style={{
                      background: `linear-gradient(135deg, ${st.accentHex} 50%, ${st.secondaryHex} 50%)`,
                    }}
                    aria-hidden="true"
                  />
                  <span>
                    {st.order}. {st.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* UCL PvP Round Selector (5-10) & Key Hints */}
        {mode === 'ucl' && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-400/35 bg-[#0c1a30]/90 px-3 py-1.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-sky-300">Ronde UCL:</span>
              {Array.from(
                { length: UCL_MAX_ROUNDS - UCL_MIN_ROUNDS + 1 },
                (_, i) => UCL_MIN_ROUNDS + i
              ).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onSelectUclRounds(r)}
                  className={`font-mono-num rounded px-2 py-0.5 font-bold transition-colors ${
                    uclRounds === r
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {r}
                </button>
              ))}
              <span className="ml-1 font-semibold text-amber-300">· Waktu 20:00 · Wajib PvP</span>
            </div>
            <div className="text-[10px] text-slate-300">
              <span className="font-bold text-amber-300">P1:</span> WASD · J/Shift/K/L ·{' '}
              <span className="font-bold text-sky-300">P2:</span> Panah · Enter/M/N/O
            </div>
          </div>
        )}

        {/* Selected Skill Summary + Opponent Switcher + Start Action */}
        <div className="mt-2 flex flex-col gap-2.5 border-t border-white/10 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-200">
              <span className="font-semibold text-white">Jurus Utama:</span>
              <span
                className="font-semibold"
                style={{ color: selected.primaryHex }}
              >
                {selected.skillName}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="truncate text-slate-300">
                {selected.skillDesc}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {(mode === 'duel' || mode === 'ucl') && (
              <div className="flex max-w-[260px] items-center gap-1 overflow-x-auto rounded-md border border-white/12 bg-white/[0.04] p-0.5 sm:max-w-[360px]">
                <span className="shrink-0 px-2 text-[11px] font-medium text-slate-400">
                  {mode === 'ucl' ? 'Lawan P2' : 'Lawan'}
                </span>
                {rivalOptions.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSelectRival(r.id)}
                    className={`shrink-0 whitespace-nowrap rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                      effectiveRival === r.id
                        ? 'bg-white text-slate-950'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {r.shortName}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={onStart}
              className={`flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-6 py-2.5 text-sm font-bold text-slate-950 transition-colors focus-visible:outline-2 focus-visible:outline-white ${
                mode === 'ucl'
                  ? 'bg-sky-400 hover:bg-sky-300'
                  : 'bg-amber-500 hover:bg-amber-400'
              }`}
            >
              <Play className="h-4 w-4 fill-current" />
              {mode === 'ucl' ? 'Mulai UCL PvP' : 'Mulai Bertarung'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
