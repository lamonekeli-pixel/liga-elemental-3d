interface CrazyGamesGameApi {
  gameplayStart: () => void;
  gameplayStop: () => void;
  happytime: () => void;
}

interface CrazyGamesSdkGlobal {
  init?: () => Promise<void>;
  game?: Partial<CrazyGamesGameApi>;
}

declare global {
  interface Window {
    CrazyGames?: {
      SDK?: CrazyGamesSdkGlobal;
    };
  }
}

let initialized = false;
let initAttempted = false;

export function initCrazyGamesSdk(): void {
  if (initAttempted || typeof window === 'undefined') return;
  initAttempted = true;
  const sdk = window.CrazyGames?.SDK;
  if (!sdk || typeof sdk.init !== 'function') return;
  try {
    void sdk
      .init()
      .then(() => {
        initialized = true;
      })
      .catch(() => {
        // Safely ignored outside CrazyGames host environment
      });
  } catch {
    // Safely ignored outside CrazyGames host environment
  }
}

export function notifyGameplayStart(): void {
  if (!initialized) initCrazyGamesSdk();
  try {
    window.CrazyGames?.SDK?.game?.gameplayStart?.();
  } catch {
    // No-op when not hosted on CrazyGames
  }
}

export function notifyGameplayStop(): void {
  try {
    window.CrazyGames?.SDK?.game?.gameplayStop?.();
  } catch {
    // No-op when not hosted on CrazyGames
  }
}

export function notifyHappyTime(): void {
  try {
    window.CrazyGames?.SDK?.game?.happytime?.();
  } catch {
    // No-op when not hosted on CrazyGames
  }
}
