import React, { useState } from 'react';
import {
  Bot,
  Check,
  Coins,
  Crown,
  Globe2,
  Lock,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EURO_EXCLUSIVE_PRICE,
  EXCLUSIVE_SHOP_PRICE,
  FIGHTER_CONFIGS,
  FIGHTER_LIST,
  FighterConfig,
  FighterId,
  formatIdNumber,
  MYTHIC_SHOP_PRICE,
  PACK_SHOP_PRICE,
  ROBOT_SHOP_PRICE,
} from '../game/types';
import { ElementIcon, getRankBadgeClass } from './TitleDock';

type RegionFilter = 'all' | 'indonesia' | 'eropa';
type ShopFilter = 'all' | 'robot' | 'exclusive' | 'mythic' | 'epic' | 'rare';

interface ShopModalProps {
  coins: number;
  unlockedIds: FighterId[];
  onClose: () => void;
  onBuyExclusive: (id: FighterId) => void;
  onEquipExclusive: (id: FighterId) => void;
  onOpenUclSpin?: () => void;
  onOpenUclRank?: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  coins,
  unlockedIds,
  onClose,
  onBuyExclusive,
  onEquipExclusive,
  onOpenUclSpin,
  onOpenUclRank,
}) => {
  const [region, setRegion] = useState<RegionFilter>('all');
  const [filter, setFilter] = useState<ShopFilter>('all');

  const barito = FIGHTER_CONFIGS.barito;
  const inRegion = (f: FighterConfig) => {
    if (region === 'eropa') return f.region === 'eropa';
    if (region === 'indonesia') return f.region !== 'eropa';
    return true;
  };

  const robotFighters = FIGHTER_LIST.filter((f) => f.isRobot && inRegion(f));
  const euroExclusiveFighters = FIGHTER_LIST.filter(
    (f) => f.region === 'eropa' && f.isExclusive && !f.isRobot && inRegion(f)
  );
  const mythicShopFighters = FIGHTER_LIST.filter(
    (f) =>
      !f.isExclusive &&
      f.rank === 'Mythic' &&
      f.price !== undefined &&
      inRegion(f)
  );
  const packFighters = FIGHTER_LIST.filter(
    (f) =>
      !f.isExclusive &&
      (f.rank === 'Epic' || f.rank === 'Rare') &&
      f.price !== undefined &&
      inRegion(f)
  );
  const epicFighters = packFighters.filter((f) => f.rank === 'Epic');
  const rareFighters = packFighters.filter((f) => f.rank === 'Rare');

  const showBarito =
    region !== 'eropa' && (filter === 'all' || filter === 'exclusive');
  const showRobots =
    robotFighters.length > 0 &&
    (filter === 'all' || filter === 'robot' || filter === 'exclusive');
  const showEuroExclusive =
    euroExclusiveFighters.length > 0 &&
    (filter === 'all' || filter === 'exclusive');
  const showMythic =
    mythicShopFighters.length > 0 && (filter === 'all' || filter === 'mythic');
  const showPack =
    filter === 'all' || filter === 'epic' || filter === 'rare';
  const visiblePack =
    filter === 'epic'
      ? epicFighters
      : filter === 'rare'
      ? rareFighters
      : packFighters;

  const allShopCount =
    robotFighters.length +
    euroExclusiveFighters.length +
    (region !== 'eropa' ? 1 : 0) +
    mythicShopFighters.length +
    packFighters.length;

  const tabs: { id: ShopFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Semua', count: allShopCount },
    { id: 'robot', label: 'Robot', count: robotFighters.length },
    {
      id: 'exclusive',
      label: 'Exclusive',
      count:
        euroExclusiveFighters.length +
        (region !== 'eropa' ? 1 : 0) +
        robotFighters.length,
    },
    { id: 'mythic', label: 'Mythic', count: mythicShopFighters.length },
    { id: 'epic', label: 'Epic', count: epicFighters.length },
    { id: 'rare', label: 'Rare', count: rareFighters.length },
  ];

  const isBaritoUnlocked = unlockedIds.includes(barito.id);
  const baritoPrice = barito.price ?? EXCLUSIVE_SHOP_PRICE;
  const baritoCanAfford = coins >= baritoPrice;
  const baritoProgress = Math.min(1, coins / baritoPrice);
  const baritoShortfall = Math.max(0, baritoPrice - coins);

  const renderCard = (f: FighterConfig) => {
    const unlocked = unlockedIds.includes(f.id);
    const price = f.price ?? PACK_SHOP_PRICE;
    const canAfford = coins >= price;
    const progress = Math.min(1, coins / price);
    const shortfall = Math.max(0, price - coins);

    const cardFrame = f.isRobot
      ? 'border-cyan-400/50 bg-[#0e192b]'
      : f.isExclusive
      ? 'border-amber-400/45 bg-[#16192c]'
      : f.rank === 'Mythic'
      ? 'border-cyan-400/30 bg-[#0f1829]'
      : f.rank === 'Epic'
      ? 'border-purple-400/35 bg-[#12162b]'
      : 'border-sky-400/35 bg-[#0f1729]';

    return (
      <div
        key={f.id}
        className={`flex flex-col gap-3 rounded-xl border p-3.5 ${cardFrame}`}
      >
        <div className="flex items-start gap-3">
          {/* Artwork */}
          <div
            className={`relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white/95 p-1.5 ${
              f.isRobot
                ? 'border-cyan-400/80'
                : f.isExclusive
                ? 'border-amber-400/80'
                : 'border-white/25'
            }`}
          >
            <img
              src={f.imageUrl}
              alt={f.name}
              referrerPolicy="no-referrer"
              loading="lazy"
              className={`h-full w-full object-contain ${unlocked ? '' : 'opacity-90'}`}
            />
            {!unlocked && (
              <div className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#060a14]/80 text-amber-300">
                <Lock className="h-3 w-3" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1">
                <span
                  className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${getRankBadgeClass(
                    f.rank
                  )}`}
                >
                  {f.isExclusive && <Crown className="h-2.5 w-2.5" />}
                  {f.rank}
                </span>
                {f.isRobot && (
                  <span className="inline-flex items-center gap-0.5 rounded border border-cyan-400/40 bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-cyan-200">
                    <Bot className="h-2.5 w-2.5" />
                    Robot
                  </span>
                )}
                {f.region === 'eropa' && (
                  <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-blue-200">
                    Eropa
                  </span>
                )}
              </div>
              <span className="font-mono-num flex items-center gap-1 text-xs font-extrabold text-amber-300">
                {f.unlockSource === 'mvp' ? (
                  <span className="text-cyan-300">MVP UCL</span>
                ) : f.unlockSource === 'spin' ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    Spin {formatIdNumber(price)}
                  </>
                ) : (
                  <>
                    <Coins className="h-3.5 w-3.5 text-amber-400" />
                    {formatIdNumber(price)}
                  </>
                )}
              </span>
            </div>

            <div className="font-display mt-1 truncate text-xl font-bold leading-none text-white">
              {f.name}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300">
              <span>Lv {f.level}</span>
              <span aria-hidden="true">·</span>
              <span
                className="inline-flex items-center gap-1 font-semibold"
                style={{ color: f.primaryHex }}
              >
                <ElementIcon element={f.element} className="h-3 w-3" />
                {f.elementLabel}
              </span>
            </div>

            <div className="font-mono-num mt-1.5 grid grid-cols-4 gap-1 text-[10px] text-slate-200">
              <div>
                <span className="block text-[9px] text-slate-400">HP</span>
                <span className="font-semibold">{formatIdNumber(f.maxHp)}</span>
              </div>
              <div>
                <span className="block text-[9px] text-slate-400">ATK</span>
                <span className="font-semibold">{formatIdNumber(f.atk)}</span>
              </div>
              <div>
                <span className="block text-[9px] text-slate-400">DEF</span>
                <span className="font-semibold">{formatIdNumber(f.def)}</span>
              </div>
              <div>
                <span className="block text-[9px] text-slate-400">SPD</span>
                <span className="font-semibold">{formatIdNumber(f.spd)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-[11px] leading-snug text-slate-300">
          <span className="font-semibold text-white">{f.skillName}:</span>{' '}
          {f.skillDesc}
        </div>

        {!unlocked && !f.unlockSource && (
          <div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full origin-left transition-transform duration-200 ${
                  f.isRobot ? 'bg-cyan-400' : 'bg-amber-400'
                }`}
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>
            <div className="font-mono-num mt-1 flex items-center justify-between text-[10px] text-slate-400">
              <span>{formatIdNumber(coins)} Koin</span>
              <span>
                {canAfford
                  ? 'Cukup untuk membeli'
                  : `Kurang ${formatIdNumber(shortfall)}`}
              </span>
            </div>
          </div>
        )}

        <div className="mt-auto">
          {unlocked ? (
            <button
              type="button"
              onClick={() => onEquipExclusive(f.id)}
              className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <Check className="h-3.5 w-3.5" />
              Dimiliki · Pakai
            </button>
          ) : f.unlockSource === 'spin' ? (
            <button
              type="button"
              onClick={() => onOpenUclSpin?.()}
              className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Spin Khusus UCL ({formatIdNumber(price)})
            </button>
          ) : f.unlockSource === 'mvp' ? (
            <button
              type="button"
              onClick={() => onOpenUclRank?.()}
              className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Raih MVP UCL (3×)
            </button>
          ) : (
            <button
              type="button"
              disabled={!canAfford}
              onClick={() => onBuyExclusive(f.id)}
              className={`flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                canAfford
                  ? f.isRobot
                    ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                    : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              {canAfford ? (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Beli — {formatIdNumber(price)} Koin
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Butuh {formatIdNumber(price)} Koin
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050811]/90 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-modal-title"
    >
      <div className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-[#0b1120] shadow-2xl">
        {/* Top Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0f172a] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="shop-modal-title"
                className="font-display text-2xl font-extrabold uppercase leading-none text-white"
              >
                Toko Klub Indonesia &amp; Eropa
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                Koleksi 63 karakter total (26 Indonesia + 36 Klub Eropa + Arsenal Mode Petir)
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
              aria-label="Tutup Toko"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Region + Tier Filter Bars */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0c1324] px-4 py-2 sm:px-5">
          {/* Region Switcher */}
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#080d1a] p-0.5">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'indonesia', label: 'Indonesia (22)' },
                { id: 'eropa', label: 'Eropa (36)' },
              ] as { id: RegionFilter; label: string }[]
            ).map((rg) => (
              <button
                key={rg.id}
                type="button"
                onClick={() => setRegion(rg.id)}
                className={`flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  region === rg.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {rg.id === 'eropa' && <Globe2 className="h-3 w-3" />}
                {rg.label}
              </button>
            ))}
          </div>

          {/* Tier Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? tab.id === 'robot'
                        ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                        : 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {tab.id === 'robot' && <Bot className="h-3 w-3" />}
                  <span>{tab.label}</span>
                  <span className="font-mono-num text-[10px] opacity-80">
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Shop Items */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {/* Robot Exclusive Section */}
          {showRobots && (
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display flex items-center gap-1.5 text-lg font-bold uppercase tracking-wide text-cyan-300">
                  <Bot className="h-5 w-5" />
                  Robot Exclusive Mecha
                </h3>
                <span className="font-mono-num text-xs font-semibold text-amber-300">
                  Indo {formatIdNumber(ROBOT_SHOP_PRICE)} · Eropa {formatIdNumber(EURO_EXCLUSIVE_PRICE)}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {robotFighters.map(renderCard)}
              </div>
            </div>
          )}

          {/* European Giants Exclusive Section */}
          {showEuroExclusive && (
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display flex items-center gap-1.5 text-lg font-bold uppercase tracking-wide text-amber-300">
                  <Crown className="h-5 w-5" />
                  Klub Raksasa Eropa (Exclusive)
                </h3>
                <span className="font-mono-num text-xs font-semibold text-amber-300">
                  {formatIdNumber(EURO_EXCLUSIVE_PRICE)} Koin / klub
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {euroExclusiveFighters.map(renderCard)}
              </div>
            </div>
          )}

          {/* Featured Exclusive Barito Putera (67.000 Koin) */}
          {showBarito && (
            <div className="flex flex-col gap-4 rounded-xl border border-amber-400/40 bg-[#141a2e] p-4 sm:flex-row sm:items-center">
              <div className="relative mx-auto flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-amber-400/70 bg-white/95 p-2 sm:mx-0">
                <img
                  src={barito.imageUrl}
                  alt={barito.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
                <div className="absolute left-2 top-2 flex items-center gap-1 rounded bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950">
                  <Crown className="h-3 w-3" />
                  Exclusive
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-3xl font-extrabold leading-none text-amber-300">
                      {barito.name}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                      <span>Lv {barito.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-amber-300">
                        {barito.rank}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-yellow-300">
                        <ElementIcon
                          element={barito.element}
                          className="h-3.5 w-3.5"
                        />
                        {barito.elementLabel}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Harga
                    </div>
                    <div className="font-mono-num flex items-center justify-end gap-1 text-xl font-extrabold text-amber-300">
                      <Coins className="h-4 w-4 text-amber-400" />
                      {formatIdNumber(baritoPrice)}
                    </div>
                  </div>
                </div>

                <div className="font-mono-num mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1 rounded-lg bg-[#0b1120]/75 p-2.5 text-xs text-slate-200 sm:grid-cols-4">
                  <div>
                    <span className="block text-[10px] text-slate-400">HP</span>
                    <span className="font-bold text-white">
                      {formatIdNumber(barito.maxHp)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">ATK</span>
                    <span className="font-bold text-white">
                      {formatIdNumber(barito.atk)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">DEF</span>
                    <span className="font-bold text-white">
                      {formatIdNumber(barito.def)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">SPD</span>
                    <span className="font-bold text-white">
                      {formatIdNumber(barito.spd)}
                    </span>
                  </div>
                </div>

                <div className="mt-2 text-xs leading-relaxed text-slate-300">
                  <span className="font-semibold text-yellow-300">
                    {barito.skillName}:
                  </span>{' '}
                  {barito.skillDesc}{' '}
                  <span className="text-amber-200/90">
                    Unggul atas Tanah &amp; Petir, kebal kelemahan elemen.
                  </span>
                </div>

                {!isBaritoUnlocked && (
                  <div className="mt-2.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full origin-left bg-amber-400 transition-transform duration-200"
                        style={{ transform: `scaleX(${baritoProgress})` }}
                      />
                    </div>
                    <div className="font-mono-num mt-1 flex items-center justify-between text-[11px] text-slate-300">
                      <span>Terkumpul {formatIdNumber(coins)}</span>
                      <span>
                        {baritoCanAfford
                          ? 'Koin cukup untuk membeli!'
                          : `Kurang ${formatIdNumber(baritoShortfall)} Koin`}
                      </span>
                    </div>
                  </div>
                )}

                <div className="mt-3">
                  {isBaritoUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onEquipExclusive(barito.id)}
                      className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
                    >
                      <Check className="h-4 w-4" />
                      Dimiliki · Pilih Karakter
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!baritoCanAfford}
                      onClick={() => onBuyExclusive(barito.id)}
                      className={`flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                        baritoCanAfford
                          ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                          : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-400'
                      }`}
                    >
                      {baritoCanAfford ? (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Beli Sekarang — {formatIdNumber(baritoPrice)} Koin
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4" />
                          Butuh {formatIdNumber(baritoPrice)} Koin
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Mythic Section (30.000 Koin) */}
          {showMythic && (
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-cyan-200">
                  Klub Mythic {region === 'eropa' ? 'Eropa' : region === 'indonesia' ? 'Indonesia' : 'Indonesia & Eropa'}
                </h3>
                <span className="font-mono-num text-xs text-slate-400">
                  Harga {formatIdNumber(MYTHIC_SHOP_PRICE)} Koin / karakter
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {mythicShopFighters.map(renderCard)}
              </div>
            </div>
          )}

          {/* Epic & Rare Section */}
          {showPack && visiblePack.length > 0 && (
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-slate-100">
                  {filter === 'epic'
                    ? 'Karakter Epic'
                    : filter === 'rare'
                    ? 'Karakter Rare'
                    : 'Karakter Epic & Rare'}
                </h3>
                <span className="font-mono-num text-xs text-slate-400">
                  Epic {formatIdNumber(PACK_SHOP_PRICE)} · Rare {region === 'eropa' ? '15.000' : '15.000–20.000'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {visiblePack.map(renderCard)}
              </div>
            </div>
          )}
        </div>

        {/* Fixed Coin-Earning Footer Strip */}
        <div className="grid shrink-0 grid-cols-1 gap-2 border-t border-white/10 bg-[#0f172a] px-4 py-3 text-xs text-slate-300 sm:grid-cols-3 sm:px-5">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0b1120] px-3 py-1.5">
            <span className="text-slate-300">Rare / Epic (Menang 3 Ronde)</span>
            <span className="font-mono-num font-bold text-sky-300">+6.000</span>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0b1120] px-3 py-1.5">
            <span className="text-slate-300">Mythic / Legendary</span>
            <span className="font-mono-num font-bold text-cyan-300">+10.000</span>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0b1120] px-3 py-1.5">
            <span className="text-slate-300">Exclusive (Menang 3 Ronde)</span>
            <span className="font-mono-num font-bold text-amber-300">+30.000</span>
          </div>
        </div>
      </div>
    </div>
  );
};
