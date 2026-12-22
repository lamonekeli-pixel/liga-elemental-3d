import React, { useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Coins,
  Crosshair,
  Home,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import {
  BattleSnapshot,
  FIGHTER_CONFIGS,
  formatIdNumber,
  STADIUM_CONFIGS,
} from '../game/types';
import { ElementIcon } from './TitleDock';

interface BattleHudProps {
  snapshot: BattleSnapshot;
  muted: boolean;
  controlsHidden: boolean;
  onToggleHideControls: () => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onCycleCamera: () => void;
  onCycleTarget: () => void;
  onAttack: () => void;
  onDash: () => void;
  onGuardChange: (active: boolean) => void;
  onUltimate: () => void;
  onMoveInput: (x: number, z: number) => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const BattleHud: React.FC<BattleHudProps> = ({
  snapshot,
  muted,
  controlsHidden,
  onToggleHideControls,
  onToggleMute,
  onTogglePause,
  onCycleCamera,
  onCycleTarget,
  onAttack,
  onDash,
  onGuardChange,
  onUltimate,
  onMoveInput,
  onRestart,
  onReturnTitle,
}) => {
  const [padActive, setPadActive] = useState<string | null>(null);
  const player = snapshot.fighters.find((f) => f.isPlayer);
  const enemies = snapshot.fighters.filter((f) => !f.isPlayer);
  const ultimateReady = !!player && player.energy >= player.maxEnergy && player.alive;

  const displaySec =
    snapshot.mode === 'ucl' && snapshot.uclTimeLeftSec !== undefined
      ? snapshot.uclTimeLeftSec
      : snapshot.timerSec;
  const mins = Math.floor(displaySec / 60);
  const secs = Math.floor(displaySec % 60);
  const timeText = `${mins}:${secs.toString().padStart(2, '0')}`;

  const camLabel =
    snapshot.cameraMode === 'dynamic'
      ? 'Kamera: Aksi'
      : snapshot.cameraMode === 'arena'
      ? 'Kamera: Arena'
      : 'Kamera: Dekat';

  const handlePad = (dir: string | null, x: number, z: number) => {
    setPadActive(dir);
    onMoveInput(x, z);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* Top Health & Elemental Energy Bars */}
      <header className="flex w-full items-start justify-between gap-3 px-3 pt-3 sm:px-5 sm:pt-4">
        {/* Player Status */}
        {player && (
          <div className="w-[42%] max-w-md rounded-lg border border-white/15 bg-[#0a101d]/88 p-2.5 sm:p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <img
                  src={FIGHTER_CONFIGS[player.id].imageUrl}
                  alt={player.name}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 shrink-0 rounded bg-white/95 object-contain p-0.5 sm:h-10 sm:w-10"
                />
                <div className="min-w-0">
                  <div className="font-display truncate text-lg font-bold leading-none text-white sm:text-xl">
                    {player.name}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                    <span>Lv {player.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{player.rank}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className="inline-flex items-center gap-0.5 font-semibold"
                      style={{ color: FIGHTER_CONFIGS[player.id].primaryHex }}
                    >
                      <ElementIcon element={player.element} className="h-3 w-3" />
                      {player.elementLabel}
                    </span>
                  </div>
                </div>
              </div>
              {player.combo >= 2 && (
                <div className="font-display shrink-0 text-right text-lg font-extrabold text-amber-300">
                  {player.combo}×
                </div>
              )}
            </div>

            {/* HP Bar */}
            <div className="mt-2">
              <div className="h-3 w-full overflow-hidden rounded-sm bg-slate-800">
                <div
                  className="h-full origin-left transition-transform duration-150"
                  style={{
                    backgroundColor:
                      player.hp / player.maxHp > 0.35
                        ? FIGHTER_CONFIGS[player.id].primaryHex
                        : '#ef4444',
                    transform: `scaleX(${Math.max(0, player.hp / player.maxHp)})`,
                  }}
                />
              </div>
              <div className="font-mono-num mt-1 flex items-center justify-between text-[11px] text-slate-200">
                <span>
                  HP {formatIdNumber(player.hp)} / {formatIdNumber(player.maxHp)}
                </span>
                <span className={ultimateReady ? 'font-bold text-amber-300' : 'text-sky-300'}>
                  {ultimateReady ? 'JURUS SIAP' : `Energi ${player.energy}%`}
                </span>
              </div>
            </div>

            {/* Ultimate Energy Gauge */}
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-sm bg-slate-800">
              <div
                className="h-full origin-left transition-transform duration-100"
                style={{
                  backgroundColor: ultimateReady ? '#fde047' : '#38bdf8',
                  transform: `scaleX(${Math.min(1, player.energy / player.maxEnergy)})`,
                }}
              />
            </div>
          </div>
        )}

        {/* Match Round, Score (1-100) & Timer Center */}
        <div className="flex shrink-0 flex-col items-center rounded-lg border border-white/15 bg-[#0a101d]/90 px-3 py-1.5 text-center sm:px-4">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
            <span>
              Ronde {snapshot.currentRound}/{snapshot.totalRounds}
            </span>
          </div>
          <div className="font-display mt-0.5 flex items-center gap-2 text-lg font-extrabold leading-none text-white sm:text-xl">
            <span className="text-amber-300">{snapshot.playerRoundsWon}</span>
            <span className="text-xs text-slate-400">—</span>
            <span className="text-rose-300">{snapshot.enemyRoundsWon}</span>
          </div>
          <div className="font-mono-num mt-0.5 text-[10px] font-bold text-sky-300">
            Skor {snapshot.matchScore}/100 · {timeText}
          </div>
          <span className="text-[9px] font-semibold tracking-wide text-slate-400">
            {snapshot.mode === 'ucl'
              ? 'UCL PvP · P1 vs P2'
              : snapshot.mode === 'royale'
              ? 'ROYALE'
              : 'DUEL'}{' '}
            · {STADIUM_CONFIGS[snapshot.stadiumId].shortName}
          </span>
        </div>

        {/* Opponent Status Panel(s) */}
        <div className={`flex w-[42%] max-w-md flex-col ${enemies.length >= 3 ? 'gap-1.5' : 'gap-2'}`}>
          {enemies.map((enemy) => {
            const cfg = FIGHTER_CONFIGS[enemy.id];
            const isLocked = snapshot.targetId === enemy.id && enemies.length > 1;
            const compact = enemies.length >= 3;
            return (
              <div
                key={enemy.id}
                className={`rounded-lg border bg-[#0a101d]/88 ${compact ? 'p-1.5 sm:px-2.5 sm:py-1.5' : 'p-2 sm:p-2.5'} ${
                  isLocked ? 'border-amber-400' : 'border-white/15'
                } ${!enemy.alive ? 'opacity-50' : ''}`}
              >
                <div className="flex flex-row-reverse items-center gap-2">
                  <img
                    src={cfg.imageUrl}
                    alt={enemy.name}
                    referrerPolicy="no-referrer"
                    className={`${compact ? 'h-6 w-6 sm:h-7 sm:w-7' : 'h-8 w-8 sm:h-9 sm:w-9'} shrink-0 rounded bg-white/95 object-contain p-0.5`}
                  />
                  <div className="min-w-0 flex-1 text-right">
                    <div className={`font-display truncate font-bold leading-none text-white ${compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'}`}>
                      {snapshot.mode === 'ucl' && (
                        <span className="mr-1 rounded bg-sky-400 px-1 py-0.5 align-middle font-sans text-[9px] font-extrabold text-slate-950">
                          P2
                        </span>
                      )}
                      {enemy.name}
                    </div>
                    <div className="mt-0.5 flex items-center justify-end gap-1.5 text-[10px] font-medium text-slate-300 sm:text-[11px]">
                      <span
                        className="inline-flex items-center gap-0.5 font-semibold"
                        style={{ color: cfg.primaryHex }}
                      >
                        <ElementIcon element={enemy.element} className="h-3 w-3" />
                        {enemy.elementLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Lv {enemy.level}</span>
                      {!enemy.alive && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-rose-400">KO</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className={`${compact ? 'mt-1 h-2' : 'mt-1.5 h-2.5'} w-full overflow-hidden rounded-sm bg-slate-800`}>
                  <div
                    className="ml-auto h-full origin-right transition-transform duration-150"
                    style={{
                      backgroundColor: cfg.primaryHex,
                      transform: `scaleX(${Math.max(0, enemy.hp / enemy.maxHp)})`,
                    }}
                  />
                </div>
                <div className="font-mono-num mt-0.5 flex items-center justify-between text-[10px] text-slate-200 sm:text-[11px]">
                  <span className="text-sky-300">Energi {enemy.energy}%</span>
                  <span>
                    {formatIdNumber(enemy.hp)} / {formatIdNumber(enemy.maxHp)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </header>

      {/* Projected Floating Combat Damage Numbers */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {snapshot.floatingTexts.map((ft) => (
          <div
            key={ft.id}
            className="damage-pop fixed z-20 flex flex-col items-center whitespace-nowrap text-center"
            style={{ left: `${ft.x}px`, top: `${ft.y}px` }}
          >
            <span
              className={`font-display font-extrabold leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] ${
                ft.isUltimate
                  ? 'text-4xl sm:text-5xl'
                  : ft.isCrit || ft.isSuper
                  ? 'text-3xl sm:text-4xl'
                  : 'text-2xl sm:text-3xl'
              }`}
              style={{ color: ft.color }}
            >
              {ft.text}
            </span>
            {ft.subText && (
              <span className="mt-0.5 text-[10px] font-bold tracking-wider text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {ft.subText}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Signature Skill Cinematic Banner */}
      {snapshot.skillBanner && (
        <div
          key={snapshot.skillBanner.id}
          className="skill-banner pointer-events-none fixed left-1/2 top-28 z-30 w-max max-w-[92vw] rounded-lg border border-white/20 bg-[#070b14]/92 px-6 py-3 text-center"
          style={{
            boxShadow: `0 0 28px ${snapshot.skillBanner.accentHex}55`,
          }}
        >
          <div className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
            {snapshot.skillBanner.fighterName} · Elemen {snapshot.skillBanner.elementLabel}
          </div>
          <div
            className="font-display mt-0.5 text-3xl font-extrabold tracking-tight uppercase sm:text-4xl"
            style={{ color: snapshot.skillBanner.accentHex }}
          >
            {snapshot.skillBanner.skillName}
          </div>
        </div>
      )}

      {/* Intro Countdown */}
      {snapshot.phase === 'intro' && snapshot.countdownText && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center">
          <div className="font-display mb-1 text-2xl font-bold uppercase tracking-widest text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-3xl">
            Ronde {snapshot.currentRound} / {snapshot.totalRounds}
          </div>
          <div className="font-display text-7xl font-extrabold text-amber-300 drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)] sm:text-8xl">
            {snapshot.countdownText}
          </div>
        </div>
      )}

      {/* Between-Round Banner */}
      {snapshot.phase === 'playing' && snapshot.roundBanner && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center px-4">
          <div className="rounded-xl border border-amber-400/55 bg-[#070b14]/92 px-7 py-4 text-center shadow-2xl">
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-300">
              Skor Sementara {snapshot.playerRoundsWon} — {snapshot.enemyRoundsWon}
            </div>
            <div className="font-display mt-1 text-4xl font-extrabold uppercase text-amber-300 sm:text-5xl">
              {snapshot.roundBanner}
            </div>
            <div className="font-mono-num mt-1 text-xs font-semibold text-sky-300">
              Skor Pertandingan: {snapshot.matchScore}/100 · Lanjut ke Ronde{' '}
              {Math.min(snapshot.totalRounds, snapshot.currentRound + 1)}
            </div>
          </div>
        </div>
      )}

      {/* Touch / Compact Virtual D-Pad (shown on small screens only) */}
      {snapshot.phase === 'playing' && !controlsHidden && (
        <div className="pointer-events-auto fixed bottom-28 left-4 z-20 grid grid-cols-3 gap-1 sm:hidden">
          <div />
          <button
            type="button"
            aria-label="Gerak Atas"
            onPointerDown={() => handlePad('u', 0, -1)}
            onPointerUp={() => handlePad(null, 0, 0)}
            onPointerLeave={() => handlePad(null, 0, 0)}
            className={`flex h-11 w-11 items-center justify-center rounded border border-white/20 text-white ${
              padActive === 'u' ? 'bg-amber-500/80 text-slate-950' : 'bg-[#0a101d]/80'
            }`}
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            aria-label="Gerak Kiri"
            onPointerDown={() => handlePad('l', -1, 0)}
            onPointerUp={() => handlePad(null, 0, 0)}
            onPointerLeave={() => handlePad(null, 0, 0)}
            className={`flex h-11 w-11 items-center justify-center rounded border border-white/20 text-white ${
              padActive === 'l' ? 'bg-amber-500/80 text-slate-950' : 'bg-[#0a101d]/80'
            }`}
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="Gerak Bawah"
            onPointerDown={() => handlePad('d', 0, 1)}
            onPointerUp={() => handlePad(null, 0, 0)}
            onPointerLeave={() => handlePad(null, 0, 0)}
            className={`flex h-11 w-11 items-center justify-center rounded border border-white/20 text-white ${
              padActive === 'd' ? 'bg-amber-500/80 text-slate-950' : 'bg-[#0a101d]/80'
            }`}
          >
            ▼
          </button>
          <button
            type="button"
            aria-label="Gerak Kanan"
            onPointerDown={() => handlePad('r', 1, 0)}
            onPointerUp={() => handlePad(null, 0, 0)}
            onPointerLeave={() => handlePad(null, 0, 0)}
            className={`flex h-11 w-11 items-center justify-center rounded border border-white/20 text-white ${
              padActive === 'r' ? 'bg-amber-500/80 text-slate-950' : 'bg-[#0a101d]/80'
            }`}
          >
            ▶
          </button>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      {(snapshot.phase === 'playing' || snapshot.phase === 'intro') && (
        <div
          className="pointer-events-auto fixed bottom-3 left-1/2 z-20 flex w-max max-w-[96vw] flex-col items-center transition-transform duration-200"
          style={{
            transform: controlsHidden
              ? 'translate(-50%, calc(100% - 34px))'
              : 'translate(-50%, 0)',
          }}
        >
          <button
            type="button"
            onClick={onToggleHideControls}
            className="flex items-center gap-1 rounded-t-md border border-b-0 border-white/15 bg-[#0a101d]/90 px-3 py-1 text-[11px] font-medium text-slate-200 hover:text-white"
          >
            {controlsHidden ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Tampilkan Kontrol (H)
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                Sembunyikan Kontrol (H)
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#0a101d]/92 px-2.5 py-2 sm:gap-2 sm:px-3">
            <button
              type="button"
              onClick={onAttack}
              className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-md bg-white/12 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/22"
            >
              <Swords className="h-4 w-4 text-amber-300" />
              Serang <span className="hidden text-[10px] font-normal text-slate-300 sm:inline">(J)</span>
            </button>

            <button
              type="button"
              onClick={onDash}
              className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-md bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Wind className="h-4 w-4 text-sky-300" />
              Dash <span className="hidden text-[10px] font-normal text-slate-300 sm:inline">(Shift)</span>
            </button>

            <button
              type="button"
              onPointerDown={() => onGuardChange(true)}
              onPointerUp={() => onGuardChange(false)}
              onPointerLeave={() => onGuardChange(false)}
              className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-md bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Shield className="h-4 w-4 text-emerald-300" />
              Tangkis <span className="hidden text-[10px] font-normal text-slate-300 sm:inline">(K)</span>
            </button>

            <button
              type="button"
              onClick={onUltimate}
              disabled={!ultimateReady}
              className={`flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-bold transition-colors ${
                ultimateReady
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'cursor-not-allowed bg-white/5 text-slate-400'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Jurus Utama <span className="hidden text-[10px] font-normal sm:inline">(L)</span>
            </button>

            <span className="mx-0.5 hidden h-5 w-px bg-white/15 sm:inline-block" aria-hidden="true" />

            {snapshot.mode === 'royale' && enemies.filter((e) => e.alive).length > 1 && (
              <button
                type="button"
                onClick={onCycleTarget}
                className="flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                title="Ganti Target (Q)"
              >
                <Crosshair className="h-4 w-4" />
                <span className="hidden md:inline">Target</span>
              </button>
            )}

            <button
              type="button"
              onClick={onCycleCamera}
              className="flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
              title="Ganti Kamera (C)"
            >
              <Camera className="h-4 w-4" />
              <span className="hidden md:inline">{camLabel}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="flex min-h-[40px] items-center justify-center rounded-md px-2.5 py-2 text-slate-200 hover:bg-white/10"
              aria-label={muted ? 'Nyalakan Suara' : 'Matikan Suara'}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              className="flex min-h-[40px] items-center justify-center rounded-md px-2.5 py-2 text-slate-200 hover:bg-white/10"
              aria-label="Jeda"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {snapshot.phase === 'paused' && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#060911]/72 p-4">
          <div className="w-full max-w-sm rounded-xl border border-white/15 bg-[#0b1120] p-6 text-center">
            <h2 className="font-display text-4xl font-extrabold uppercase text-white">
              Pertarungan Dijeda
            </h2>
            <p className="mt-2 text-xs text-slate-300">
              {snapshot.mode === 'ucl'
                ? 'P1: WASD · J Serang · Shift Dash · K Tangkis · L Jurus | P2: Panah · Enter · M · N · O'
                : 'Gerak: WASD / Panah · Serang: J / Spasi · Dash: Shift · Tangkis: K · Jurus: L'}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onTogglePause}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
              >
                <Play className="h-4 w-4 fill-current" />
                Lanjutkan
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
              >
                <RotateCcw className="h-4 w-4" />
                Ulangi Pertarungan
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                <Home className="h-4 w-4" />
                Pilih Karakter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Match Result Overlay */}
      {snapshot.phase === 'ended' && snapshot.matchResult && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#060911]/74 p-4">
          {(() => {
            const res = snapshot.matchResult;
            const winner = FIGHTER_CONFIGS[res.winnerId];
            return (
              <div className="w-full max-w-md rounded-xl border border-white/15 bg-[#0b1120] p-6 text-center">
                <div className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  {res.playerWon ? 'Kemenangan Telak' : 'Pertarungan Berakhir'}
                </div>
                <h2
                  className="font-display mt-1 text-5xl font-extrabold uppercase"
                  style={{ color: res.playerWon ? '#fde047' : '#fb7185' }}
                >
                  {res.playerWon ? 'Menang!' : 'Kalah'}
                </h2>
                {res.isUcl && (
                  <div className="mt-1.5 flex items-center justify-center gap-1.5">
                    <span className="rounded bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-300">
                      UCL PvP · Rank 1–20 Diperbarui
                    </span>
                    {res.mvpPlayer && (
                      <span className="rounded bg-cyan-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-950">
                        MVP!
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-col items-center gap-2">
                  <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-white/95 p-1.5">
                    <img
                      src={winner.imageUrl}
                      alt={winner.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="font-display text-2xl font-bold text-white">
                    Juara: {winner.name}
                  </div>
                  <div className="text-xs text-slate-300">
                    Lv {winner.level} · {winner.rank} · Elemen {winner.elementLabel} · {winner.skillName}
                  </div>
                  {res.coinsEarned !== undefined && (
                    <div className="mt-1 flex flex-col items-center gap-1">
                      <div className="font-mono-num inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-sm font-bold text-amber-300">
                        <Coins className="h-4 w-4 text-amber-400" />
                        +{formatIdNumber(res.coinsEarned)} Koin
                      </div>
                      <span className="text-[11px] text-slate-400">
                        Hadiah Tier {res.playerRank}: {formatIdNumber(res.tierRewardBase)} Koin/menang
                      </span>
                    </div>
                  )}
                </div>

                {/* 3-Round Summary & 1-100 Score Bar */}
                <div className="mt-3.5 rounded-lg border border-white/10 bg-[#070b14] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">
                      Skor Pertandingan
                    </span>
                    <span className="font-mono-num text-base font-extrabold text-sky-300">
                      {res.matchScore} / 100
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full origin-left bg-amber-400 transition-transform duration-300"
                      style={{ transform: `scaleX(${Math.max(0.01, res.matchScore / 100)})` }}
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                    {Array.from({ length: res.totalRounds }, (_, i) => {
                      const rw = res.roundWinners[i];
                      if (!rw) return null;
                      const won = rw === 'player';
                      return (
                        <span
                          key={i}
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            won
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                          }`}
                        >
                          R{i + 1}: {won ? 'P1' : res.isUcl ? 'P2' : 'Kalah'}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="font-mono-num mt-4 grid grid-cols-2 gap-3 border-y border-white/10 py-3.5 text-left text-xs">
                  <div>
                    <div className="text-slate-400">Durasi</div>
                    <div className="mt-0.5 text-sm font-bold text-white">{res.durationSec} dtk</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Damage Terbesar</div>
                    <div className="mt-0.5 text-sm font-bold text-amber-300">
                      {formatIdNumber(res.biggestHit)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Total Damage</div>
                    <div className="mt-0.5 text-sm font-bold text-white">
                      {formatIdNumber(res.damageDealt)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Kombo Maksimal</div>
                    <div className="mt-0.5 text-sm font-bold text-white">{res.maxCombo}×</div>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={onRestart}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Main Lagi
                  </button>
                  <button
                    type="button"
                    onClick={onReturnTitle}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    <Home className="h-4 w-4" />
                    Pilih Karakter
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
