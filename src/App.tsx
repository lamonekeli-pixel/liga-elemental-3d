/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { AuthGateModal } from './components/AuthGateModal';
import { BattleHud } from './components/BattleHud';
import { DevPanelModal } from './components/DevPanelModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ShopModal } from './components/ShopModal';
import { TitleDock } from './components/TitleDock';
import { TutorialOverlay } from './components/TutorialOverlay';
import { UclModal, UclSpinResult, UclTab } from './components/UclModal';
import {
  getActiveSessionAccount,
  PublicAccount,
  saveAccountProgress,
  setActiveSession,
} from './game/accounts';
import { BattleEngine } from './game/battleEngine';
import { initCrazyGamesSdk } from './game/crazyGames';
import {
  ALL_FIGHTER_IDS,
  BattleSnapshot,
  DEFAULT_STADIUM_ID,
  DEFAULT_UCL_PROGRESS,
  DEFAULT_UNLOCKED_IDS,
  EURO_EXCLUSIVE_NON_MADRID_IDS,
  EURO_SKIN_IDS,
  EXCLUSIVE_SHOP_PRICE,
  FIGHTER_CONFIGS,
  FighterId,
  GameMode,
  INITIAL_COINS,
  StadiumId,
  TOTAL_ROUNDS,
  UCL_CONSOLATION_COINS,
  UCL_MIN_ROUNDS,
  UCL_MVP_UNLOCK_COUNT,
  UCL_SPIN_DUPLICATE_CASHBACK,
  UCL_SPIN_PITY_LIMIT,
  UCL_SPIN_PRICE,
  UclProgress,
} from './game/types';

function pickInitialRival(playerId: FighterId): FighterId {
  if (playerId === 'eu_dortmund') return 'eu_arsenal';
  return 'eu_dortmund';
}

export default function App() {
  const initialAcc = useRef<PublicAccount | null | undefined>(undefined);
  if (initialAcc.current === undefined) {
    initialAcc.current = getActiveSessionAccount();
  }
  const bootAcc = initialAcc.current;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BattleEngine | null>(null);
  const rewardedResultRef = useRef<object | null>(null);
  const shopOpenRef = useRef(false);
  const uclOpenRef = useRef(false);
  const modalBlockingRef = useRef(true);
  const modeRef = useRef<GameMode>('duel');

  const [activeAccount, setActiveAccount] = useState<PublicAccount | null>(bootAcc);
  const [playerChoice, setPlayerChoice] = useState<FighterId>(
    bootAcc?.unlockedIds[0] ?? 'eu_stuttgart'
  );
  const [rivalChoice, setRivalChoice] = useState<FighterId>(
    pickInitialRival(bootAcc?.unlockedIds[0] ?? 'eu_stuttgart')
  );
  const [mode, setMode] = useState<GameMode>('duel');
  const [uclRounds, setUclRounds] = useState<number>(UCL_MIN_ROUNDS);
  const [stadiumId, setStadiumId] = useState<StadiumId>(
    bootAcc?.stadiumId ?? DEFAULT_STADIUM_ID
  );
  const [muted, setMuted] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(false);
  const [coins, setCoins] = useState<number>(bootAcc?.coins ?? INITIAL_COINS);
  const [unlockedIds, setUnlockedIds] = useState<FighterId[]>(
    bootAcc?.unlockedIds ?? [...DEFAULT_UNLOCKED_IDS]
  );
  const [uclProgress, setUclProgress] = useState<UclProgress>(
    bootAcc?.uclProgress ?? { ...DEFAULT_UCL_PROGRESS }
  );
  const [shopOpen, setShopOpen] = useState(false);
  const [uclOpen, setUclOpen] = useState(false);
  const [uclTab, setUclTab] = useState<UclTab>('spin');
  const [devPanelOpen, setDevPanelOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(
    !!bootAcc && bootAcc.role === 'player' && !bootAcc.tutorialDone
  );

  const [snapshot, setSnapshot] = useState<BattleSnapshot>({
    phase: 'title',
    mode: 'duel',
    timerSec: 0,
    fighters: [],
    floatingTexts: [],
    skillBanner: null,
    cameraMode: 'dynamic',
    stadiumId: bootAcc?.stadiumId ?? DEFAULT_STADIUM_ID,
    targetId: null,
    matchResult: null,
    countdownText: null,
    currentRound: 1,
    totalRounds: TOTAL_ROUNDS,
    playerRoundsWon: 0,
    enemyRoundsWon: 0,
    roundBanner: null,
    matchScore: 1,
  });

  useEffect(() => {
    shopOpenRef.current = shopOpen;
  }, [shopOpen]);

  useEffect(() => {
    uclOpenRef.current = uclOpen;
  }, [uclOpen]);

  useEffect(() => {
    modalBlockingRef.current =
      !activeAccount || tutorialOpen || devPanelOpen || shopOpen || uclOpen;
  }, [activeAccount, tutorialOpen, devPanelOpen, shopOpen, uclOpen]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Persist account-scoped state changes
  useEffect(() => {
    if (!activeAccount) return;
    saveAccountProgress(activeAccount.id, { coins });
  }, [activeAccount, coins]);

  useEffect(() => {
    if (activeAccount) {
      saveAccountProgress(activeAccount.id, { unlockedIds });
    }
    engineRef.current?.setUnlockedIds(unlockedIds);
  }, [activeAccount, unlockedIds]);

  useEffect(() => {
    if (activeAccount) {
      saveAccountProgress(activeAccount.id, { stadiumId });
    }
    engineRef.current?.setStadium(stadiumId);
  }, [activeAccount, stadiumId]);

  useEffect(() => {
    if (!activeAccount) return;
    saveAccountProgress(activeAccount.id, { uclProgress });
  }, [activeAccount, uclProgress]);

  useEffect(() => {
    engineRef.current?.setUclRounds(uclRounds);
  }, [uclRounds]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    initCrazyGamesSdk();

    const engine = new BattleEngine(container, (snap) => {
      setSnapshot(snap);
      if (snap.phase === 'ended' && snap.matchResult) {
        if (rewardedResultRef.current !== snap.matchResult) {
          rewardedResultRef.current = snap.matchResult;
          const res = snap.matchResult;
          if (res.coinsEarned) {
            setCoins((prev) => prev + (res.coinsEarned ?? 0));
          }
          if (res.isUcl) {
            setUclProgress((prev) => ({
              ...prev,
              wins: prev.wins + (res.playerWon ? 1 : 0),
              losses: prev.losses + (res.playerWon ? 0 : 1),
              mvpCount: prev.mvpCount + (res.mvpPlayer ? 1 : 0),
            }));
          }
        }
      }
    });
    engine.setUnlockedIds(bootAcc?.unlockedIds ?? [...DEFAULT_UNLOCKED_IDS]);
    engine.setStadium(bootAcc?.stadiumId ?? DEFAULT_STADIUM_ID);
    engine.setUclRounds(UCL_MIN_ROUNDS);
    const startP1 = bootAcc?.unlockedIds[0] ?? 'eu_stuttgart';
    engine.setSelection(startP1, pickInitialRival(startP1), 'duel');
    engineRef.current = engine;

    const pressed = new Set<string>();
    const syncMove = () => {
      if (modalBlockingRef.current) {
        engine.setInput({ moveX: 0, moveZ: 0, guard: false });
        engine.setP2Input({ moveX: 0, moveZ: 0, guard: false });
        return;
      }
      const isUcl = modeRef.current === 'ucl';
      const mx =
        (pressed.has('KeyD') || (!isUcl && pressed.has('ArrowRight')) ? 1 : 0) -
        (pressed.has('KeyA') || (!isUcl && pressed.has('ArrowLeft')) ? 1 : 0);
      const mz =
        (pressed.has('KeyS') || (!isUcl && pressed.has('ArrowDown')) ? 1 : 0) -
        (pressed.has('KeyW') || (!isUcl && pressed.has('ArrowUp')) ? 1 : 0);
      engine.setInput({
        moveX: mx,
        moveZ: mz,
        guard: pressed.has('KeyK'),
      });

      if (isUcl) {
        const p2x =
          (pressed.has('ArrowRight') ? 1 : 0) - (pressed.has('ArrowLeft') ? 1 : 0);
        const p2z =
          (pressed.has('ArrowDown') ? 1 : 0) - (pressed.has('ArrowUp') ? 1 : 0);
        engine.setP2Input({
          moveX: p2x,
          moveZ: p2z,
          guard:
            pressed.has('KeyN') ||
            pressed.has('Period') ||
            pressed.has('Numpad3'),
        });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (uclOpenRef.current) {
          setUclOpen(false);
          return;
        }
        if (shopOpenRef.current) {
          setShopOpen(false);
          return;
        }
      }
      if (modalBlockingRef.current) {
        return;
      }
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
          e.code
        )
      ) {
        e.preventDefault();
      }
      if (
        e.repeat &&
        [
          'KeyJ',
          'Space',
          'KeyL',
          'KeyE',
          'ShiftLeft',
          'ShiftRight',
          'Enter',
          'Numpad1',
          'KeyM',
          'Slash',
          'Numpad2',
          'KeyO',
          'Comma',
          'Numpad0',
          'KeyC',
          'KeyH',
          'KeyQ',
          'KeyP',
          'Escape',
        ].includes(e.code)
      ) {
        return;
      }
      pressed.add(e.code);
      syncMove();

      const isUcl = modeRef.current === 'ucl';
      if (e.code === 'KeyJ' || e.code === 'Space') {
        engine.triggerPlayerAttack();
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        engine.triggerPlayerDash();
      } else if (e.code === 'KeyL' || e.code === 'KeyE') {
        engine.triggerPlayerUltimate();
      } else if (isUcl && (e.code === 'Enter' || e.code === 'Numpad1')) {
        engine.triggerP2Attack();
      } else if (
        isUcl &&
        (e.code === 'KeyM' || e.code === 'Slash' || e.code === 'Numpad2')
      ) {
        engine.triggerP2Dash();
      } else if (
        isUcl &&
        (e.code === 'KeyO' || e.code === 'Comma' || e.code === 'Numpad0')
      ) {
        engine.triggerP2Ultimate();
      } else if (e.code === 'KeyC') {
        engine.cycleCamera();
      } else if (e.code === 'KeyQ' || e.code === 'Tab') {
        e.preventDefault();
        engine.cycleTarget();
      } else if (e.code === 'KeyH') {
        setControlsHidden((prev) => !prev);
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        engine.togglePause();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressed.delete(e.code);
      syncMove();
    };

    const onBlur = () => {
      pressed.clear();
      engine.setInput({ moveX: 0, moveZ: 0, guard: false });
      engine.setP2Input({ moveX: 0, moveZ: 0, guard: false });
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleAuthenticated = (account: PublicAccount, isNewPlayer: boolean) => {
    const nextUnlocked =
      account.role === 'developer'
        ? [...ALL_FIGHTER_IDS]
        : account.unlockedIds.length > 0
        ? [...account.unlockedIds]
        : ['eu_stuttgart' as FighterId];
    const nextPlayer = nextUnlocked.includes(playerChoice)
      ? playerChoice
      : nextUnlocked[0];
    const nextRival =
      rivalChoice !== nextPlayer ? rivalChoice : pickInitialRival(nextPlayer);

    setActiveAccount(account);
    setCoins(account.coins);
    setUnlockedIds(nextUnlocked);
    setStadiumId(account.stadiumId);
    setUclProgress({ ...DEFAULT_UCL_PROGRESS, ...account.uclProgress });
    setPlayerChoice(nextPlayer);
    setRivalChoice(nextRival);
    setShopOpen(false);
    setUclOpen(false);
    setDevPanelOpen(false);
    setTutorialOpen(isNewPlayer || (account.role === 'player' && !account.tutorialDone));

    engineRef.current?.returnToTitle();
    engineRef.current?.setUnlockedIds(nextUnlocked);
    engineRef.current?.setStadium(account.stadiumId);
    engineRef.current?.setSelection(nextPlayer, nextRival, mode);
  };

  const handleCompleteTutorial = () => {
    setTutorialOpen(false);
    if (activeAccount && activeAccount.role === 'player' && !activeAccount.tutorialDone) {
      saveAccountProgress(activeAccount.id, { tutorialDone: true });
      setActiveAccount((prev) => (prev ? { ...prev, tutorialDone: true } : prev));
    }
  };

  const handleLogout = () => {
    setActiveSession(null);
    engineRef.current?.returnToTitle();
    setShopOpen(false);
    setUclOpen(false);
    setDevPanelOpen(false);
    setTutorialOpen(false);
    setActiveAccount(null);
  };

  const handleDevAddCoins = () => {
    if (activeAccount?.role !== 'developer') return;
    setCoins((prev) => prev + 100000);
    engineRef.current?.playPurchaseSound();
  };

  const handleDevUnlockAll = () => {
    if (activeAccount?.role !== 'developer') return;
    const all = [...ALL_FIGHTER_IDS];
    setUnlockedIds(all);
    engineRef.current?.setUnlockedIds(all);
    engineRef.current?.playPurchaseSound();
  };

  const handleSelectPlayer = (id: FighterId) => {
    if (!unlockedIds.includes(id)) {
      setShopOpen(true);
      return;
    }
    const nextRival = rivalChoice === id ? pickInitialRival(id) : rivalChoice;
    setPlayerChoice(id);
    setRivalChoice(nextRival);
    engineRef.current?.setSelection(id, nextRival, mode);
  };

  const handleSelectRival = (id: FighterId) => {
    setRivalChoice(id);
    engineRef.current?.setSelection(playerChoice, id, mode);
  };

  const handleSelectMode = (nextMode: GameMode) => {
    setMode(nextMode);
    if (nextMode === 'ucl') {
      const euroUnlocked = unlockedIds.filter(
        (id) => FIGHTER_CONFIGS[id].region === 'eropa'
      );
      const nextP1 =
        FIGHTER_CONFIGS[playerChoice].region === 'eropa' &&
        unlockedIds.includes(playerChoice)
          ? playerChoice
          : (euroUnlocked[0] ?? 'eu_stuttgart');
      const nextP2 =
        FIGHTER_CONFIGS[rivalChoice].region === 'eropa' &&
        rivalChoice !== nextP1
          ? rivalChoice
          : nextP1 === 'eu_dortmund'
          ? 'eu_arsenal'
          : 'eu_dortmund';
      setPlayerChoice(nextP1);
      setRivalChoice(nextP2);
      engineRef.current?.setSelection(nextP1, nextP2, nextMode);
      return;
    }
    engineRef.current?.setSelection(playerChoice, rivalChoice, nextMode);
  };

  const handleSelectStadium = (nextStadium: StadiumId) => {
    setStadiumId(nextStadium);
    engineRef.current?.setStadium(nextStadium);
  };

  const handleBuyExclusive = (id: FighterId) => {
    const cfg = FIGHTER_CONFIGS[id];
    const price = cfg.price ?? EXCLUSIVE_SHOP_PRICE;
    if (unlockedIds.includes(id) || coins < price) return;
    setCoins((prev) => Math.max(0, prev - price));
    const nextUnlocked = [...unlockedIds, id];
    setUnlockedIds(nextUnlocked);
    engineRef.current?.setUnlockedIds(nextUnlocked);
    engineRef.current?.playPurchaseSound();
    setPlayerChoice(id);
    const nextRival = rivalChoice === id ? pickInitialRival(id) : rivalChoice;
    setRivalChoice(nextRival);
    engineRef.current?.setSelection(id, nextRival, mode);
  };

  const handleEquipExclusive = (id: FighterId) => {
    if (!unlockedIds.includes(id)) return;
    setShopOpen(false);
    setUclOpen(false);
    handleSelectPlayer(id);
  };

  const handleOpenUcl = (nextTab: UclTab) => {
    setShopOpen(false);
    setUclTab(nextTab);
    setUclOpen(true);
  };

  const handleExecuteUclSpin = (): UclSpinResult | null => {
    if (coins < UCL_SPIN_PRICE) return null;
    const ownsMadrid = unlockedIds.includes('eu_real_madrid');
    const nextPity = uclProgress.spinPity + 1;
    let rolledId: FighterId;
    let wasPity = false;

    if (!ownsMadrid && nextPity >= UCL_SPIN_PITY_LIMIT) {
      rolledId = 'eu_real_madrid';
      wasPity = true;
    } else {
      const r = Math.random();
      if (r < 0.12 && !ownsMadrid) {
        rolledId = 'eu_real_madrid';
      } else if (r < 0.34) {
        const exclPool = EURO_EXCLUSIVE_NON_MADRID_IDS;
        rolledId = exclPool[Math.floor(Math.random() * exclPool.length)];
      } else {
        const regularPool = EURO_SKIN_IDS.filter(
          (id) =>
            id !== 'eu_real_madrid' && !EURO_EXCLUSIVE_NON_MADRID_IDS.includes(id)
        );
        rolledId = regularPool[Math.floor(Math.random() * regularPool.length)];
      }
    }

    const isDuplicate = unlockedIds.includes(rolledId);
    const cashback = isDuplicate ? UCL_SPIN_DUPLICATE_CASHBACK : 0;

    setCoins((prev) => Math.max(0, prev - UCL_SPIN_PRICE + cashback));
    if (!isDuplicate) {
      const nextUnlocked = [...unlockedIds, rolledId];
      setUnlockedIds(nextUnlocked);
      engineRef.current?.setUnlockedIds(nextUnlocked);
    }
    setUclProgress((prev) => ({
      ...prev,
      spinsDone: prev.spinsDone + 1,
      spinPity: rolledId === 'eu_real_madrid' ? 0 : nextPity,
    }));
    engineRef.current?.playPurchaseSound();

    return { id: rolledId, isDuplicate, cashback, wasPity };
  };

  const handleClaimRankExclusive = (id: FighterId) => {
    if (
      uclProgress.claimedRankExclusive ||
      !EURO_EXCLUSIVE_NON_MADRID_IDS.includes(id)
    ) {
      return;
    }
    if (!unlockedIds.includes(id)) {
      const nextUnlocked = [...unlockedIds, id];
      setUnlockedIds(nextUnlocked);
      engineRef.current?.setUnlockedIds(nextUnlocked);
    }
    setUclProgress((prev) => ({ ...prev, claimedRankExclusive: true }));
    engineRef.current?.playPurchaseSound();
  };

  const handleClaimConsolation = () => {
    if (uclProgress.claimedConsolation || uclProgress.losses <= uclProgress.wins) {
      return;
    }
    setCoins((prev) => prev + UCL_CONSOLATION_COINS);
    setUclProgress((prev) => ({ ...prev, claimedConsolation: true }));
    engineRef.current?.playPurchaseSound();
  };

  const handleClaimArsenalMvp = () => {
    if (
      uclProgress.mvpCount < UCL_MVP_UNLOCK_COUNT ||
      unlockedIds.includes('eu_arsenal_petir')
    ) {
      return;
    }
    const nextUnlocked: FighterId[] = [...unlockedIds, 'eu_arsenal_petir'];
    setUnlockedIds(nextUnlocked);
    engineRef.current?.setUnlockedIds(nextUnlocked);
    setUclProgress((prev) => ({ ...prev, claimedArsenalMvp: true }));
    engineRef.current?.playPurchaseSound();
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    engineRef.current?.unlockAudio();
    engineRef.current?.setMuted(next);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b101d]">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {!activeAccount ? (
        <AuthGateModal onAuthenticated={handleAuthenticated} />
      ) : snapshot.phase === 'title' ? (
        <>
          <TitleDock
            playerChoice={playerChoice}
            rivalChoice={rivalChoice}
            mode={mode}
            stadiumId={stadiumId}
            coins={coins}
            unlockedIds={unlockedIds}
            uclRounds={uclRounds}
            accountName={activeAccount.displayName}
            accountRole={activeAccount.role}
            onSelectPlayer={handleSelectPlayer}
            onSelectRival={handleSelectRival}
            onSelectMode={handleSelectMode}
            onSelectStadium={handleSelectStadium}
            onSelectUclRounds={setUclRounds}
            onOpenShop={() => setShopOpen(true)}
            onOpenUclSpin={() => handleOpenUcl('spin')}
            onOpenUclRank={() => handleOpenUcl('rank')}
            onOpenDevPanel={() => setDevPanelOpen(true)}
            onOpenTutorial={() => setTutorialOpen(true)}
            onLogout={handleLogout}
            onStart={() => engineRef.current?.startBattle(playerChoice, rivalChoice, mode)}
          />
          {shopOpen && (
            <ShopModal
              coins={coins}
              unlockedIds={unlockedIds}
              onClose={() => setShopOpen(false)}
              onBuyExclusive={handleBuyExclusive}
              onEquipExclusive={handleEquipExclusive}
              onOpenUclSpin={() => handleOpenUcl('spin')}
              onOpenUclRank={() => handleOpenUcl('rank')}
            />
          )}
          {uclOpen && (
            <UclModal
              initialTab={uclTab}
              coins={coins}
              unlockedIds={unlockedIds}
              progress={uclProgress}
              playerName={activeAccount.displayName}
              isDeveloper={activeAccount.role === 'developer'}
              onClose={() => setUclOpen(false)}
              onExecuteSpin={handleExecuteUclSpin}
              onClaimRankExclusive={handleClaimRankExclusive}
              onClaimConsolation={handleClaimConsolation}
              onClaimArsenalMvp={handleClaimArsenalMvp}
              onEquipFighter={handleEquipExclusive}
            />
          )}
          {devPanelOpen && activeAccount.role === 'developer' && (
            <DevPanelModal
              account={activeAccount}
              onClose={() => setDevPanelOpen(false)}
              onAddDevCoins={handleDevAddCoins}
              onUnlockAll={handleDevUnlockAll}
              onPreviewTutorial={() => {
                setDevPanelOpen(false);
                setTutorialOpen(true);
              }}
              onLogout={handleLogout}
            />
          )}
          {tutorialOpen && (
            <TutorialOverlay
              playerName={activeAccount.displayName}
              onComplete={handleCompleteTutorial}
            />
          )}
        </>
      ) : (
        <BattleHud
          snapshot={snapshot}
          muted={muted}
          controlsHidden={controlsHidden}
          onToggleHideControls={() => setControlsHidden((p) => !p)}
          onToggleMute={handleToggleMute}
          onTogglePause={() => engineRef.current?.togglePause()}
          onCycleCamera={() => engineRef.current?.cycleCamera()}
          onCycleTarget={() => engineRef.current?.cycleTarget()}
          onAttack={() => engineRef.current?.triggerPlayerAttack()}
          onDash={() => engineRef.current?.triggerPlayerDash()}
          onGuardChange={(active) => engineRef.current?.setInput({ guard: active })}
          onUltimate={() => engineRef.current?.triggerPlayerUltimate()}
          onMoveInput={(x, z) => engineRef.current?.setInput({ moveX: x, moveZ: z })}
          onRestart={() => engineRef.current?.startBattle(playerChoice, rivalChoice, mode)}
          onReturnTitle={() => engineRef.current?.returnToTitle()}
        />
      )}
      <OfflineIndicator />
    </div>
  );
}
