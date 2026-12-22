import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ARENA_RADIUS, ArenaHandles, buildStadiumArena } from './arena';
import { SoundEngine } from './audio';
import { notifyGameplayStart, notifyGameplayStop, notifyHappyTime } from './crazyGames';
import { createFighterRig, FighterRig } from './fighterRig';
import { createGlowSpriteTexture, loadExactCharacterAsset } from './textures';
import {
  BattleSnapshot,
  CameraMode,
  DEFAULT_STADIUM_ID,
  DEFAULT_UNLOCKED_IDS,
  FIGHTER_CONFIGS,
  FIGHTER_LIST,
  FighterConfig,
  FighterHudState,
  FighterId,
  FloatingTextEvent,
  GameMode,
  GamePhase,
  getElementMultiplier,
  getTierCoinReward,
  MatchResult,
  PlayerInputState,
  SkillBannerEvent,
  STADIUM_CONFIGS,
  StadiumId,
  TOTAL_ROUNDS,
  UCL_DURATION_SEC,
  UCL_MAX_ROUNDS,
  UCL_MIN_ROUNDS,
} from './types';

// Pre-allocated scratch math helpers (zero GC in loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();

interface FighterActor {
  config: FighterConfig;
  rig: FighterRig;
  isPlayer: boolean;
  hp: number;
  energy: number;
  maxEnergy: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  facing: number;
  alive: boolean;
  koProgress: number;
  hitFlash: number;
  attackAnim: number;
  attackStep: number;
  activeAttackStep: number;
  sparkTimer: number;
  ultimateAnim: number;
  attackCooldown: number;
  maxAttackCooldown: number;
  dashCooldown: number;
  maxDashCooldown: number;
  dashTimer: number;
  dashDir: THREE.Vector3;
  guardActive: boolean;
  combo: number;
  comboTimer: number;
  aiThinkTimer: number;
  aiStrafeDir: number;
  aiPreferredRange: number;
}

interface Projectile {
  mesh: THREE.Group;
  ownerId: FighterId;
  targetId: FighterId | null;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  damage: number;
  isUltimate: boolean;
  life: number;
  element: FighterConfig['element'];
  trailTimer: number;
}

interface BurstEffect {
  mesh: THREE.Object3D;
  update: (t: number, dt: number) => void;
  age: number;
  duration: number;
  dispose: () => void;
}

interface Particle {
  sprite: THREE.Sprite;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  baseScale: number;
  gravity: number;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class BattleEngine {
  private container: HTMLElement;
  private onSnapshot: (snap: BattleSnapshot) => void;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private arena: ArenaHandles;
  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private impactLight: THREE.PointLight;
  private maxAniso: number;
  private sound = new SoundEngine();
  private isSoftwareGl: boolean;
  private glowTexture: THREE.CanvasTexture;

  private allRigs: Map<FighterId, FighterRig> = new Map();
  private actors: FighterActor[] = [];
  private projectiles: Projectile[] = [];
  private bursts: BurstEffect[] = [];
  private particles: Particle[] = [];

  private phase: GamePhase = 'title';
  private mode: GameMode = 'duel';
  private stadiumId: StadiumId = DEFAULT_STADIUM_ID;
  private playerChoice: FighterId = 'borneo';
  private rivalChoice: FighterId = 'persib';
  private unlockedIds: Set<FighterId> = new Set(DEFAULT_UNLOCKED_IDS);
  private cameraMode: CameraMode = 'dynamic';
  private targetId: FighterId | null = null;
  private input: PlayerInputState = { moveX: 0, moveZ: 0, guard: false };
  private p2Input: PlayerInputState = { moveX: 0, moveZ: 0, guard: false };
  private uclRoundsChoice = UCL_MIN_ROUNDS;
  private targetRounds = TOTAL_ROUNDS;
  private uclTimeLeftSec = UCL_DURATION_SEC;
  private baritoIdleSparkTimer = 0;

  private timerSec = 0;
  private introTimer = 0;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private ultimateCamTimer = 0;
  private ultimateFocusPos = new THREE.Vector3();
  private elapsed = 0;
  private lastTimestamp = 0;
  private frameId = 0;
  private disposed = false;
  private snapshotAccum = 0;

  private nextTextId = 1;
  private floatingTexts: FloatingTextEvent[] = [];
  private textTimers: Map<number, number> = new Map();
  private skillBanner: SkillBannerEvent | null = null;
  private skillBannerTimer = 0;
  private countdownText: string | null = null;

  private stats = {
    maxCombo: 0,
    biggestHit: 0,
    damageDealt: 0,
    ultimatesUsed: 0,
    p2MaxCombo: 0,
    p2DamageDealt: 0,
    p2UltimatesUsed: 0,
  };
  private currentRound = 1;
  private playerRoundsWon = 0;
  private enemyRoundsWon = 0;
  private roundWinners: ('player' | 'enemy')[] = [];
  private roundHpScoreAccum = 0;
  private roundBreakTimer = 0;
  private roundBanner: string | null = null;
  private matchResult: MatchResult | null = null;

  private currentLookAt = new THREE.Vector3(0, 1.3, 0);
  private width = 1280;
  private height = 720;

  private boundResize: () => void;
  private boundContextLost: (e: Event) => void;

  constructor(container: HTMLElement, onSnapshot: (snap: BattleSnapshot) => void) {
    this.container = container;
    this.onSnapshot = onSnapshot;
    this.isSoftwareGl = detectSoftwareGl();

    this.width = Math.max(320, container.clientWidth || window.innerWidth);
    this.height = Math.max(240, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.width, this.height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1325);
    this.scene.fog = new THREE.FogExp2(0x161f33, 0.011);

    // Mandatory RoomEnvironment studio reflections boosted for gleaming metallic detail
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 1.25;
    pmremGenerator.dispose();

    this.camera = new THREE.PerspectiveCamera(44, this.width / this.height, 0.2, 220);
    this.camera.position.set(0, 6.4, 17.5);
    this.camera.lookAt(0, 1.35, 0);

    // Balanced 3-point stadium lighting (warm key + cool hemisphere + crisp rim + dynamic hit flash)
    this.hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1c2b22, 0.92);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1d6, 2.45);
    this.keyLight.position.set(16, 26, 18);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 70;
    this.keyLight.shadow.camera.left = -17.5;
    this.keyLight.shadow.camera.right = 17.5;
    this.keyLight.shadow.camera.top = 17.5;
    this.keyLight.shadow.camera.bottom = -17.5;
    this.keyLight.shadow.bias = -0.00035;
    this.keyLight.shadow.normalBias = 0.018;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x60a5fa, 1.35);
    this.rimLight.position.set(-18, 12, -20);
    this.scene.add(this.rimLight);

    this.impactLight = new THREE.PointLight(0xffffff, 0, 22, 1.4);
    this.impactLight.position.set(0, 2.5, 0);
    this.scene.add(this.impactLight);

    this.maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.glowTexture = createGlowSpriteTexture();
    this.arena = buildStadiumArena(this.maxAniso, this.stadiumId);
    this.scene.add(this.arena.group);
    this.applyStadiumAtmosphere(this.stadiumId);

    this.arrangeTitleShowcase();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.boundResize = this.handleResize.bind(this);
    this.boundContextLost = (e: Event) => {
      e.preventDefault();
    };
    window.addEventListener('resize', this.boundResize);
    this.renderer.domElement.addEventListener('webglcontextlost', this.boundContextLost);

    this.emitSnapshot();
    this.lastTimestamp = performance.now();
    this.scheduleNextTick();
  }

  private scheduleNextTick(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private handleResize(): void {
    if (this.disposed) return;
    this.width = Math.max(320, this.container.clientWidth || window.innerWidth);
    this.height = Math.max(240, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
  }

  public unlockAudio(): void {
    this.sound.unlock();
  }

  public setMuted(muted: boolean): void {
    this.sound.setMuted(muted);
  }

  public playPurchaseSound(): void {
    this.sound.unlock();
    this.sound.playPurchase();
  }

  public setUnlockedIds(ids: FighterId[]): void {
    this.unlockedIds = new Set(ids);
    if (this.phase === 'title') {
      this.arrangeTitleShowcase();
    }
  }

  private applyStadiumAtmosphere(id: StadiumId): void {
    const sc = STADIUM_CONFIGS[id];
    this.scene.background = new THREE.Color(sc.bgColor);
    this.scene.fog = new THREE.FogExp2(sc.fogColor, sc.fogDensity);
    this.hemiLight.color.setHex(sc.hemiSky);
    this.hemiLight.groundColor.setHex(sc.hemiGround);
    this.hemiLight.intensity = sc.hemiIntensity;
    this.keyLight.color.setHex(sc.keyColor);
    this.keyLight.intensity = sc.keyIntensity;
    this.rimLight.color.setHex(sc.rimColor);
    this.rimLight.intensity = sc.rimIntensity * 1.18;
    this.renderer.toneMappingExposure = Math.min(1.28, sc.exposure + 0.06);
  }

  public setStadium(id: StadiumId): void {
    if (this.stadiumId === id) return;
    this.sound.unlock();
    this.sound.playSelect();
    this.stadiumId = id;
    this.scene.remove(this.arena.group);
    this.arena.dispose();
    this.arena = buildStadiumArena(this.maxAniso, id);
    this.scene.add(this.arena.group);
    this.applyStadiumAtmosphere(id);
    this.emitSnapshot();
  }

  public setSelection(player: FighterId, rival: FighterId, mode: GameMode): void {
    this.sound.unlock();
    this.sound.playSelect();
    this.playerChoice = player;
    this.rivalChoice = rival === player ? (FIGHTER_LIST.find((f) => f.id !== player)?.id ?? 'persib') : rival;
    this.mode = mode;
    if (this.phase === 'title') {
      this.arrangeTitleShowcase();
      this.allRigs.get(player)?.triggerBlinkNow();
    }
    this.emitSnapshot();
  }

  public setInput(next: Partial<PlayerInputState>): void {
    if (next.moveX !== undefined) this.input.moveX = next.moveX;
    if (next.moveZ !== undefined) this.input.moveZ = next.moveZ;
    if (next.guard !== undefined) this.input.guard = next.guard;
  }

  public setP2Input(next: Partial<PlayerInputState>): void {
    if (next.moveX !== undefined) this.p2Input.moveX = next.moveX;
    if (next.moveZ !== undefined) this.p2Input.moveZ = next.moveZ;
    if (next.guard !== undefined) this.p2Input.guard = next.guard;
  }

  public setUclRounds(rounds: number): void {
    this.uclRoundsChoice = Math.max(UCL_MIN_ROUNDS, Math.min(UCL_MAX_ROUNDS, Math.round(rounds)));
    if (this.mode === 'ucl' && this.phase === 'title') {
      this.targetRounds = this.uclRoundsChoice;
      this.emitSnapshot();
    }
  }

  public cycleCamera(): void {
    const order: CameraMode[] = ['dynamic', 'arena', 'chase'];
    const idx = order.indexOf(this.cameraMode);
    this.cameraMode = order[(idx + 1) % order.length];
    this.emitSnapshot();
  }

  public cycleTarget(): void {
    if (this.phase !== 'playing') return;
    const aliveEnemies = this.actors.filter((a) => !a.isPlayer && a.alive);
    if (aliveEnemies.length <= 1) return;
    const currentIdx = aliveEnemies.findIndex((a) => a.config.id === this.targetId);
    this.targetId = aliveEnemies[(currentIdx + 1) % aliveEnemies.length].config.id;
    this.sound.playSelect();
    this.emitSnapshot();
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.emitSnapshot();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.lastTimestamp = performance.now();
      this.emitSnapshot();
    }
  }

  public returnToTitle(): void {
    notifyGameplayStop();
    this.clearCombatEntities();
    this.phase = 'title';
    this.matchResult = null;
    this.skillBanner = null;
    this.floatingTexts = [];
    this.textTimers.clear();
    this.countdownText = null;
    this.currentRound = 1;
    this.playerRoundsWon = 0;
    this.enemyRoundsWon = 0;
    this.roundWinners = [];
    this.roundHpScoreAccum = 0;
    this.roundBreakTimer = 0;
    this.roundBanner = null;
    this.arrangeTitleShowcase();
    this.emitSnapshot();
  }

  public startBattle(playerId?: FighterId, rivalId?: FighterId, mode?: GameMode): void {
    this.sound.unlock();
    this.sound.playSelect();
    if (playerId) this.playerChoice = playerId;
    if (rivalId) this.rivalChoice = rivalId;
    if (mode) this.mode = mode;

    this.clearCombatEntities();
    this.floatingTexts = [];
    this.textTimers.clear();
    this.skillBanner = null;
    this.matchResult = null;
    this.timerSec = 0;
    this.introTimer = 1.9;
    this.countdownText = '3';
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;
    this.ultimateCamTimer = 0;
    this.stats = {
      maxCombo: 0,
      biggestHit: 0,
      damageDealt: 0,
      ultimatesUsed: 0,
      p2MaxCombo: 0,
      p2DamageDealt: 0,
      p2UltimatesUsed: 0,
    };
    this.targetRounds = this.mode === 'ucl' ? this.uclRoundsChoice : TOTAL_ROUNDS;
    this.uclTimeLeftSec = UCL_DURATION_SEC;
    this.currentRound = 1;
    this.playerRoundsWon = 0;
    this.enemyRoundsWon = 0;
    this.roundWinners = [];
    this.roundHpScoreAccum = 0;
    this.roundBreakTimer = 0;
    this.roundBanner = null;
    this.p2Input = { moveX: 0, moveZ: 0, guard: false };

    const allIds = FIGHTER_LIST.map((f) => f.id);
    const ownedIds = allIds.filter((id) => this.unlockedIds.has(id));
    const euroOwnedIds = ownedIds.filter(
      (id) => FIGHTER_CONFIGS[id].region === 'eropa'
    );
    const modePool =
      this.mode === 'ucl'
        ? allIds.filter((id) => FIGHTER_CONFIGS[id].region === 'eropa')
        : allIds;
    const playerPool =
      this.mode === 'ucl' && euroOwnedIds.length > 0
        ? euroOwnedIds
        : ownedIds.length > 0
        ? ownedIds
        : ['eu_stuttgart' as FighterId];

    const safePlayer = playerPool.includes(this.playerChoice)
      ? this.playerChoice
      : playerPool[0];
    const rivalPool = modePool.filter((id) => id !== safePlayer);
    const fallbackRival =
      rivalPool.find((id) => id === 'eu_dortmund') ??
      rivalPool.find((id) => id === 'eu_arsenal') ??
      rivalPool[0] ??
      'eu_dortmund';
    const safeRival =
      this.rivalChoice !== safePlayer && modePool.includes(this.rivalChoice)
        ? this.rivalChoice
        : fallbackRival;
    this.playerChoice = safePlayer;
    this.rivalChoice = safeRival;
    notifyGameplayStart();

    const rosterIds: FighterId[] =
      this.mode === 'royale'
        ? [safePlayer, ...rivalPool.slice(0, 3)]
        : [safePlayer, safeRival];

    // Ensure rigs exist lazily for active fighters only
    rosterIds.forEach((id) => this.ensureRig(id));

    // Toggle rig visibility
    for (const [id, rig] of this.allRigs.entries()) {
      rig.root.visible = rosterIds.includes(id);
    }

    // Create actors positioned cleanly around center pitch
    this.actors = rosterIds.map((id, idx) => {
      const cfg = FIGHTER_CONFIGS[id];
      const rig = this.ensureRig(id);
      const isPlayer = idx === 0;
      const spawnPos = new THREE.Vector3();
      if (this.mode === 'duel' || this.mode === 'ucl') {
        spawnPos.set(idx === 0 ? -6.2 : 6.2, 0, idx === 0 ? 1.0 : -1.0);
      } else {
        const angle = Math.PI * 0.5 + (idx * Math.PI * 2) / rosterIds.length;
        const r = rosterIds.length >= 4 ? 8.2 : 7.4;
        spawnPos.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
      }
      rig.root.position.copy(spawnPos);
      rig.bodyGroup.rotation.set(0, 0, 0);

      const spdFactor = cfg.spd / 9500;
      return {
        config: cfg,
        rig,
        isPlayer,
        hp: cfg.maxHp,
        energy: 35,
        maxEnergy: 100,
        pos: spawnPos,
        vel: new THREE.Vector3(),
        facing: idx === 0 ? Math.PI / 2 : -Math.PI / 2,
        alive: true,
        koProgress: 0,
        hitFlash: 0,
        attackAnim: 0,
        attackStep: 0,
        activeAttackStep: 0,
        sparkTimer: 0,
        ultimateAnim: 0,
        attackCooldown: 0,
        maxAttackCooldown: 0.62 / spdFactor,
        dashCooldown: 0,
        maxDashCooldown: 1.55 / spdFactor,
        dashTimer: 0,
        dashDir: new THREE.Vector3(),
        guardActive: false,
        combo: 0,
        comboTimer: 0,
        aiThinkTimer: 0.2 + Math.random() * 0.4,
        aiStrafeDir: Math.random() > 0.5 ? 1 : -1,
        aiPreferredRange: cfg.id === 'persib' ? 6.8 : cfg.id === 'borneo' ? 5.8 : 6.2,
      };
    });

    this.targetId = this.actors[1]?.config.id ?? null;
    this.phase = 'intro';
    this.emitSnapshot();
  }

  public triggerPlayerAttack(): void {
    if (this.phase !== 'playing' || this.roundBreakTimer > 0) return;
    const player = this.actors.find((a) => a.isPlayer);
    if (!player || !player.alive) return;
    this.sound.unlock();
    this.performAttack(player);
  }

  public triggerPlayerDash(): void {
    if (this.phase !== 'playing' || this.roundBreakTimer > 0) return;
    const player = this.actors.find((a) => a.isPlayer);
    if (!player || !player.alive) return;
    this.sound.unlock();
    this.performDash(player, this.input.moveX, this.input.moveZ);
  }

  public triggerPlayerUltimate(): void {
    if (this.phase !== 'playing' || this.roundBreakTimer > 0) return;
    const player = this.actors.find((a) => a.isPlayer);
    if (!player || !player.alive) return;
    this.sound.unlock();
    this.performUltimate(player);
  }

  public triggerP2Attack(): void {
    if (this.mode !== 'ucl' || this.phase !== 'playing' || this.roundBreakTimer > 0) return;
    const p2 = this.actors[1];
    if (!p2 || !p2.alive) return;
    this.sound.unlock();
    this.performAttack(p2);
  }

  public triggerP2Dash(): void {
    if (this.mode !== 'ucl' || this.phase !== 'playing' || this.roundBreakTimer > 0) return;
    const p2 = this.actors[1];
    if (!p2 || !p2.alive) return;
    this.sound.unlock();
    this.performDash(p2, this.p2Input.moveX, this.p2Input.moveZ);
  }

  public triggerP2Ultimate(): void {
    if (this.mode !== 'ucl' || this.phase !== 'playing' || this.roundBreakTimer > 0) return;
    const p2 = this.actors[1];
    if (!p2 || !p2.alive) return;
    this.sound.unlock();
    this.performUltimate(p2);
  }

  private ensureRig(id: FighterId): FighterRig {
    const existing = this.allRigs.get(id);
    if (existing) return existing;
    const cfg = FIGHTER_CONFIGS[id];
    const rig = createFighterRig(cfg, this.maxAniso);
    this.allRigs.set(id, rig);
    this.scene.add(rig.root);

    void loadExactCharacterAsset(cfg.id, cfg.imageUrl, this.maxAniso)
      .then((asset) => {
        if (!this.disposed) {
          rig.setAsset(asset);
        } else {
          asset.texture.dispose();
          asset.overlayTexture.dispose();
          asset.swords?.left.texture.dispose();
          asset.swords?.right.texture.dispose();
          asset.psisSword?.texture.dispose();
          asset.baritoSword?.texture.dispose();
        }
      })
      .catch(() => {
        // Graceful fallback keeps metallic plinth + halo alive
      });

    return rig;
  }

  private arrangeTitleShowcase(): void {
    const visibleIds = FIGHTER_LIST.map((f) => f.id).filter((id) => this.unlockedIds.has(id));
    const safePlayer = this.unlockedIds.has(this.playerChoice) ? this.playerChoice : visibleIds[0];
    // Always feature the selected fighter front-center + up to 4 companions so the stadium stays spacious
    const order: FighterId[] = [
      safePlayer,
      ...visibleIds.filter((id) => id !== safePlayer),
    ].slice(0, 5);
    // Ensure only the 4-5 showcase fighters allocate WebGL rigs & load textures
    order.forEach((id) => this.ensureRig(id));

    // Wide unobstructed 4- or 5-fighter shallow stadium arc so every visible character reads clearly
    const slots4 = [
      new THREE.Vector3(-1.35, 0, 2.25),
      new THREE.Vector3(-4.95, 0, -0.35),
      new THREE.Vector3(2.25, 0, 0.45),
      new THREE.Vector3(5.6, 0, -0.75),
    ];
    const slots5 = [
      new THREE.Vector3(0.0, 0, 2.45),
      new THREE.Vector3(-3.35, 0, 0.8),
      new THREE.Vector3(3.35, 0, 0.8),
      new THREE.Vector3(-6.45, 0, -1.05),
      new THREE.Vector3(6.45, 0, -1.05),
    ];
    const slots1 = [new THREE.Vector3(0.0, 0, 2.45)];
    const slots = order.length === 1 ? slots1 : order.length >= 5 ? slots5 : slots4;

    for (const [id, rig] of this.allRigs.entries()) {
      rig.root.visible = order.includes(id);
    }
    order.forEach((id, idx) => {
      const rig = this.ensureRig(id);
      if (!slots[idx]) return;
      rig.root.visible = true;
      rig.root.position.copy(slots[idx]);
      rig.bodyGroup.rotation.set(
        0,
        slots[idx].x < -0.5 ? 0.24 : slots[idx].x > 0.5 ? -0.24 : 0,
        0
      );
    });
  }

  private clearCombatEntities(): void {
    for (const p of this.projectiles) {
      this.scene.remove(p.mesh);
      this.disposeObjectTree(p.mesh);
    }
    this.projectiles = [];

    for (const b of this.bursts) {
      this.scene.remove(b.mesh);
      b.dispose();
    }
    this.bursts = [];

    for (const pt of this.particles) {
      this.scene.remove(pt.sprite);
      (pt.sprite.material as THREE.SpriteMaterial).dispose();
    }
    this.particles = [];
  }

  private disposeObjectTree(obj: THREE.Object3D): void {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
  }

  private getTargetFor(actor: FighterActor): FighterActor | null {
    const enemies = this.actors.filter((a) => a.config.id !== actor.config.id && a.alive);
    if (enemies.length === 0) return null;
    if (actor.isPlayer && this.targetId) {
      const locked = enemies.find((e) => e.config.id === this.targetId);
      if (locked) return locked;
    }
    // Nearest alive enemy
    let best = enemies[0];
    let bestDistSq = actor.pos.distanceToSquared(best.pos);
    for (let i = 1; i < enemies.length; i++) {
      const d = actor.pos.distanceToSquared(enemies[i].pos);
      if (d < bestDistSq) {
        bestDistSq = d;
        best = enemies[i];
      }
    }
    if (actor.isPlayer) {
      this.targetId = best.config.id;
    }
    return best;
  }

  private performDash(actor: FighterActor, dirX: number, dirZ: number): void {
    if (actor.dashCooldown > 0 || actor.dashTimer > 0) return;
    _v1.set(dirX, 0, dirZ);
    if (_v1.lengthSq() < 0.04) {
      const target = this.getTargetFor(actor);
      if (target) {
        _v1.subVectors(target.pos, actor.pos).setY(0).normalize();
      } else {
        _v1.set(Math.sin(actor.facing), 0, Math.cos(actor.facing));
      }
    } else {
      _v1.normalize();
    }
    actor.dashDir.copy(_v1);
    actor.dashTimer = 0.22;
    actor.dashCooldown = actor.maxDashCooldown;
    actor.guardActive = false;
    this.sound.playDash();
    this.spawnElementParticles(actor.pos.x, 1.0, actor.pos.z, actor.config.accentColor, 10, 4.5);
  }

  private performAttack(actor: FighterActor): void {
    if (actor.attackCooldown > 0) return;
    const target = this.getTargetFor(actor);
    if (!target) return;

    actor.attackCooldown = actor.maxAttackCooldown;
    actor.attackAnim = 1.0;
    const currentStep = actor.attackStep;
    actor.activeAttackStep = currentStep;
    actor.attackStep = (actor.attackStep + 1) % 3;
    actor.guardActive = false;
    actor.energy = Math.min(actor.maxEnergy, actor.energy + 12);

    _v1.subVectors(target.pos, actor.pos).setY(0);
    if (_v1.lengthSq() > 0.001) {
      _v1.normalize();
    } else {
      _v1.set(1, 0, 0);
    }

    // Small forward attack lunge
    actor.vel.addScaledVector(_v1, 5.2);

    const projGroup = new THREE.Group();
    const elem = actor.config.element;
    if (elem === 'api') {
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      const shell = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.62, 1),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78 })
      );
      projGroup.add(core, shell);
    } else if (elem === 'petir') {
      // Sharp 3D Electric Katana Slash Wave matched to combo step (0=Right, 1=Left, 2=Twin X-Slash!)
      const makeBladeWave = (rollZ: number, scale: number, hex: number) => {
        const wave = new THREE.Group();
        wave.rotation.z = rollZ;
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(0.92 * scale, 0.088, 8, 22, Math.PI * 0.9),
          new THREE.MeshBasicMaterial({
            color: hex,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        arc.rotation.y = -Math.PI / 2;
        arc.rotation.z = -Math.PI * 0.45;
        arc.scale.set(0.72, 1.0, 1.0);
        const edgeCore = new THREE.Mesh(
          new THREE.TorusGeometry(0.96 * scale, 0.034, 6, 22, Math.PI * 0.84),
          new THREE.MeshBasicMaterial({
            color: 0xe0f2fe,
            transparent: true,
            opacity: 0.98,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        edgeCore.rotation.y = -Math.PI / 2;
        edgeCore.rotation.z = -Math.PI * 0.42;
        edgeCore.scale.set(0.72, 1.0, 1.0);
        wave.add(arc, edgeCore);
        projGroup.add(wave);
      };
      if (currentStep === 0) {
        makeBladeWave(-0.55, 1.08, 0x38bdf8);
      } else if (currentStep === 1) {
        makeBladeWave(0.55, 1.08, 0x06b6d4);
      } else {
        // Finisher: Twin Crossing Electric X-Slash Wave!
        makeBladeWave(-0.62, 1.24, 0x38bdf8);
        makeBladeWave(0.62, 1.24, 0x7dd3fc);
      }
      // Subtle burst of electric sparks right at the slash launch
      this.spawnElementParticles(
        actor.pos.x + _v1.x * 1.45,
        1.5,
        actor.pos.z + _v1.z * 1.45,
        currentStep === 2 ? 0xe0f2fe : 0x38bdf8,
        currentStep === 2 ? 12 : 6,
        currentStep === 2 ? 7.2 : 5.2
      );
    } else if (elem === 'tanah') {
      // Sharp 3D Golden-Royal-Blue Pusaka Sword Slash Wave matched to combo step!
      const makeGoldWave = (rollZ: number, scale: number, hex: number) => {
        const wave = new THREE.Group();
        wave.rotation.z = rollZ;
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(0.9 * scale, 0.095, 8, 22, Math.PI * 0.92),
          new THREE.MeshBasicMaterial({
            color: hex,
            transparent: true,
            opacity: 0.96,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        arc.rotation.y = -Math.PI / 2;
        arc.rotation.z = -Math.PI * 0.46;
        arc.scale.set(0.7, 1.0, 1.0);
        const coreEdge = new THREE.Mesh(
          new THREE.TorusGeometry(0.94 * scale, 0.036, 6, 22, Math.PI * 0.86),
          new THREE.MeshBasicMaterial({
            color: 0xfde68a,
            transparent: true,
            opacity: 0.98,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        coreEdge.rotation.y = -Math.PI / 2;
        coreEdge.rotation.z = -Math.PI * 0.43;
        coreEdge.scale.set(0.7, 1.0, 1.0);
        wave.add(arc, coreEdge);
        projGroup.add(wave);
      };
      if (currentStep === 0) {
        makeGoldWave(Math.PI * 0.5, 1.06, 0xd97706); // Horizontal cleave wave
      } else if (currentStep === 1) {
        makeGoldWave(-0.62, 1.08, 0x3b82f6); // Rising diagonal blue-gold wave
      } else {
        // Finisher: Twin Golden Overhead Mahesa Cross Wave!
        makeGoldWave(0.0, 1.24, 0xf59e0b);
        makeGoldWave(Math.PI * 0.5, 1.12, 0x3b82f6);
      }
      this.spawnElementParticles(
        actor.pos.x + _v1.x * 1.45,
        1.45,
        actor.pos.z + _v1.z * 1.45,
        currentStep === 2 ? 0xfde68a : 0xd97706,
        currentStep === 2 ? 12 : 6,
        currentStep === 2 ? 7.2 : 5.2
      );
    } else if (elem === 'cahaya') {
      // Exclusive Barito Putera radiant golden-white lightning slash wave!
      const makeLightWave = (rollZ: number, scale: number, hex: number) => {
        const wave = new THREE.Group();
        wave.rotation.z = rollZ;
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(1.02 * scale, 0.105, 8, 24, Math.PI * 0.94),
          new THREE.MeshBasicMaterial({
            color: hex,
            transparent: true,
            opacity: 0.98,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        arc.rotation.y = -Math.PI / 2;
        arc.rotation.z = -Math.PI * 0.47;
        arc.scale.set(0.74, 1.0, 1.0);
        const coreEdge = new THREE.Mesh(
          new THREE.TorusGeometry(1.06 * scale, 0.042, 6, 24, Math.PI * 0.88),
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        coreEdge.rotation.y = -Math.PI / 2;
        coreEdge.rotation.z = -Math.PI * 0.44;
        coreEdge.scale.set(0.74, 1.0, 1.0);
        wave.add(arc, coreEdge);
        projGroup.add(wave);
      };
      if (currentStep === 0) {
        makeLightWave(Math.PI * 0.5, 1.15, 0xfacc15);
      } else if (currentStep === 1) {
        makeLightWave(-0.62, 1.18, 0xfde047);
      } else {
        makeLightWave(-0.62, 1.32, 0xfacc15);
        makeLightWave(0.62, 1.32, 0xfef9c3);
      }
      this.spawnElementParticles(
        actor.pos.x + _v1.x * 1.5,
        1.5,
        actor.pos.z + _v1.z * 1.5,
        currentStep === 2 ? 0xffffff : 0xfacc15,
        currentStep === 2 ? 14 : 8,
        currentStep === 2 ? 8.0 : 5.8
      );
    } else {
      const disc = new THREE.Mesh(
        new THREE.TorusGeometry(0.52, 0.11, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0xe11d48 })
      );
      disc.rotation.x = Math.PI / 2;
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      projGroup.add(disc, core);
    }

    const startPos = actor.pos.clone().add(new THREE.Vector3(_v1.x * 1.4, 1.45, _v1.z * 1.4));
    projGroup.position.copy(startPos);
    projGroup.lookAt(startPos.x + _v1.x, 1.45, startPos.z + _v1.z);
    this.scene.add(projGroup);

    const speed =
      elem === 'cahaya'
        ? currentStep === 2
          ? 28.5
          : 26.0
        : elem === 'petir'
        ? currentStep === 2
          ? 27.0
          : 25.0
        : elem === 'alam'
        ? 21.5
        : elem === 'tanah'
        ? currentStep === 2
          ? 24.5
          : 22.0
        : 20.0;
    const damageMult =
      (elem === 'petir' || elem === 'tanah' || elem === 'cahaya') && currentStep === 2 ? 0.92 : 0.7;
    this.projectiles.push({
      mesh: projGroup,
      ownerId: actor.config.id,
      targetId: target.config.id,
      pos: startPos,
      vel: _v1.clone().multiplyScalar(speed),
      damage: actor.config.atk * damageMult,
      isUltimate: false,
      life: 1.85,
      element: elem,
      trailTimer: 0,
    });

    this.sound.playAttack(elem);
  }

  private performUltimate(actor: FighterActor): void {
    if (actor.energy < actor.maxEnergy) return;
    const target = this.getTargetFor(actor);
    if (!target) return;

    actor.energy = 0;
    actor.guardActive = false;
    actor.attackCooldown = 0.85;
    actor.ultimateAnim = 1.0;
    actor.attackAnim = 1.0;
    if (actor.isPlayer) {
      this.stats.ultimatesUsed++;
    } else if (this.mode === 'ucl') {
      this.stats.p2UltimatesUsed++;
    }

    // Skill Banner + Cinematic Push-In
    this.skillBanner = {
      id: this.nextTextId++,
      fighterName: actor.config.name,
      skillName: actor.config.skillName,
      elementLabel: actor.config.elementLabel,
      accentHex: actor.config.primaryHex,
    };
    this.skillBannerTimer = 1.9;
    this.ultimateCamTimer = 1.15;
    this.ultimateFocusPos.copy(target.pos);
    this.arena.flashSky(actor.config.primaryColor, 0.42);
    this.hitstopTimer = 0.085;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.65);
    this.sound.playUltimate(actor.config.element);

    // Spawn signature 3D elemental Ultimate VFX directly on target(s)
    const victims = this.actors.filter((a) => a.config.id !== actor.config.id && a.alive);
    victims.forEach((victim, idx) => {
      const falloff = idx === 0 || victim.config.id === target.config.id ? 1.0 : 0.72;
      if (actor.config.element === 'api') {
        this.spawnFireFuryVfx(victim.pos);
      } else if (actor.config.element === 'petir') {
        this.spawnThunderStrikeVfx(victim.pos);
      } else if (actor.config.element === 'tanah') {
        this.spawnMahesaSlashVfx(victim.pos);
      } else if (actor.config.element === 'cahaya') {
        this.spawnAntasariBladeVfx(victim.pos);
      } else {
        this.spawnCrimsonRageVfx(victim.pos);
      }
      this.applyDamage(actor, victim, actor.config.atk * 2.55 * falloff, true);
    });
  }

  private spawnAntasariBladeVfx(pos: THREE.Vector3): void {
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);
    const disposables: Array<{ dispose: () => void }> = [];

    // Towering golden sun-lightning beam column piercing skyward
    const beamGeo = new THREE.CylinderGeometry(1.15, 1.9, 15.5, 20, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 7.75;
    group.add(beam);

    const coreGeo = new THREE.CylinderGeometry(0.45, 0.95, 15.5, 16, 1, true);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.y = 7.75;
    group.add(core);

    // 3 jagged golden sky bolts swirling around the beam
    for (let b = 0; b < 3; b++) {
      const pts: THREE.Vector3[] = [];
      const angle = (b / 3) * Math.PI * 2;
      for (let i = 0; i <= 9; i++) {
        const h = (i / 9) * 14.5;
        const r = 1.65 + (i === 0 ? 0 : (Math.random() - 0.5) * 0.85);
        pts.push(new THREE.Vector3(Math.cos(angle + i * 0.4) * r, h, Math.sin(angle + i * 0.4) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const boltGeo = new THREE.TubeGeometry(curve, 16, 0.14, 6, false);
      const boltMat = new THREE.MeshBasicMaterial({
        color: 0xfef9c3,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      group.add(new THREE.Mesh(boltGeo, boltMat));
      disposables.push(boltGeo, boltMat);
    }

    // Twin intersecting radiant golden sword slash arcs
    const slashGeo = new THREE.TorusGeometry(3.35, 0.22, 8, 32, Math.PI * 1.18);
    const slashMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const slashA = new THREE.Mesh(slashGeo, slashMat);
    slashA.position.y = 1.65;
    slashA.rotation.set(0.32, 0.25, 0.58);
    const slashB = new THREE.Mesh(slashGeo, slashMat);
    slashB.position.y = 1.65;
    slashB.rotation.set(-0.32, -0.25, -0.58);
    group.add(slashA, slashB);

    // Ground golden sun shockwave ring
    const ringGeo = new THREE.RingGeometry(1.0, 2.35, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    group.add(ring);
    disposables.push(beamGeo, beamMat, coreGeo, coreMat, slashGeo, slashMat, ringGeo, ringMat);

    this.scene.add(group);
    this.spawnElementParticles(pos.x, 2.0, pos.z, 0xfacc15, 34, 12.5);
    this.spawnElementParticles(pos.x, 2.2, pos.z, 0xffffff, 18, 9.5);

    this.bursts.push({
      mesh: group,
      age: 0,
      duration: 1.1,
      update: (t) => {
        const fade = Math.max(0, 1 - t);
        beam.scale.set(0.85 + t * 0.9, 1, 0.85 + t * 0.9);
        beamMat.opacity = fade * 0.88;
        coreMat.opacity = fade;
        slashA.rotation.z += 0.24;
        slashB.rotation.z -= 0.24;
        slashA.scale.setScalar(0.9 + t * 1.15);
        slashB.scale.setScalar(0.9 + t * 1.15);
        slashMat.opacity = fade;
        ring.scale.setScalar(0.8 + t * 3.6);
        ringMat.opacity = fade * 0.92;
      },
      dispose: () => {
        disposables.forEach((d) => d.dispose());
      },
    });
  }

  private spawnMahesaSlashVfx(pos: THREE.Vector3): void {
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);
    const disposables: Array<{ dispose: () => void }> = [];

    // Ring of erupting golden-brown Javanese earth monolith pillars
    const pillarGeo = new THREE.ConeGeometry(0.62, 3.8, 5);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x92400e,
      emissive: 0xd97706,
      emissiveIntensity: 0.72,
      roughness: 0.45,
      metalness: 0.42,
      transparent: true,
      opacity: 0.96,
    });
    disposables.push(pillarGeo, pillarMat);
    const pillars: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pm = new THREE.Mesh(pillarGeo, pillarMat);
      pm.position.set(Math.cos(a) * 2.25, 0.2, Math.sin(a) * 2.25);
      pm.rotation.set(Math.sin(a) * 0.28, a, -Math.cos(a) * 0.28);
      group.add(pm);
      pillars.push(pm);
    }

    // Massive golden pusaka horizontal slash arc tearing through the arena
    const slashGeo = new THREE.TorusGeometry(3.15, 0.2, 8, 30, Math.PI * 1.15);
    const slashMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const slash = new THREE.Mesh(slashGeo, slashMat);
    slash.position.y = 1.65;
    slash.rotation.set(0.38, 0.12, -0.55);
    group.add(slash);

    const blueRingGeo = new THREE.RingGeometry(1.0, 2.1, 32);
    const blueRingMat = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(blueRingGeo, blueRingMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    group.add(ring);

    disposables.push(slashGeo, slashMat, blueRingGeo, blueRingMat);

    this.scene.add(group);
    this.spawnElementParticles(pos.x, 1.8, pos.z, 0xd97706, 28, 10.5);
    this.spawnElementParticles(pos.x, 2.0, pos.z, 0xfde68a, 16, 8.2);
    this.spawnElementParticles(pos.x, 1.4, pos.z, 0x3b82f6, 12, 7.6);

    this.bursts.push({
      mesh: group,
      age: 0,
      duration: 1.02,
      update: (t) => {
        const fade = Math.max(0, 1 - t);
        const rise = Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5);
        pillars.forEach((pm) => {
          pm.scale.set(1, 0.2 + rise * 1.15, 1);
          pm.position.y = rise * 1.65;
        });
        pillarMat.opacity = fade * 0.96;
        slash.rotation.z += 0.22;
        slash.scale.setScalar(0.85 + t * 1.05);
        slashMat.opacity = fade;
        ring.scale.setScalar(0.75 + t * 3.1);
        blueRingMat.opacity = fade * 0.9;
      },
      dispose: () => {
        disposables.forEach((d) => d.dispose());
      },
    });
  }

  private spawnFireFuryVfx(pos: THREE.Vector3): void {
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);

    // Towering magma flame pillar
    const pillarGeo = new THREE.CylinderGeometry(1.4, 2.2, 11, 18, 1, true);
    const pillarMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.y = 5.5;
    group.add(pillar);

    // Inner bright gold flame core
    const coreGeo = new THREE.CylinderGeometry(0.65, 1.35, 10, 14, 1, true);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.y = 5.0;
    group.add(core);

    // Expanding ground magma ring
    const ringGeo = new THREE.RingGeometry(0.8, 1.9, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    group.add(ring);

    this.scene.add(group);
    this.spawnElementParticles(pos.x, 2.0, pos.z, 0xf97316, 26, 9.5);
    this.spawnElementParticles(pos.x, 1.2, pos.z, 0xfef08a, 14, 7.2);

    this.bursts.push({
      mesh: group,
      age: 0,
      duration: 1.05,
      update: (t) => {
        const s = 0.65 + t * 2.1;
        pillar.scale.set(1 + t * 0.55, 1 + Math.sin(t * Math.PI) * 0.45, 1 + t * 0.55);
        pillar.rotation.y = t * 5.2;
        core.scale.set(1 - t * 0.35, 1, 1 - t * 0.35);
        ring.scale.set(s * 2.1, s * 2.1, 1);
        const fade = Math.max(0, 1 - t);
        pillarMat.opacity = fade * 0.85;
        coreMat.opacity = fade * 0.92;
        ringMat.opacity = fade * 0.95;
      },
      dispose: () => {
        pillarGeo.dispose();
        pillarMat.dispose();
        coreGeo.dispose();
        coreMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
      },
    });
  }

  private spawnThunderStrikeVfx(pos: THREE.Vector3): void {
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);
    const disposables: Array<{ dispose: () => void }> = [];

    // 3 jagged sky-to-ground lightning bolts
    for (let b = 0; b < 3; b++) {
      const pts: THREE.Vector3[] = [];
      const ox = (b - 1) * 0.95;
      const oz = ((b % 2) * 2 - 1) * 0.55;
      for (let i = 0; i <= 10; i++) {
        const h = (i / 10) * 15.5;
        const jitter = i === 0 ? 0 : (Math.random() - 0.5) * 1.45;
        pts.push(new THREE.Vector3(ox + jitter, h, oz + (i === 0 ? 0 : (Math.random() - 0.5) * 1.45)));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const boltGeo = new THREE.TubeGeometry(curve, 18, b === 1 ? 0.22 : 0.13, 6, false);
      const boltMat = new THREE.MeshBasicMaterial({
        color: b === 1 ? 0xe0f2fe : 0x06b6d4,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      group.add(bolt);
      disposables.push(boltGeo, boltMat);
    }

    // Twin giant X-slash katana energy arcs slicing right through the target
    const slashGeo = new THREE.TorusGeometry(2.95, 0.18, 8, 30, Math.PI * 1.12);
    const slashMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const slashCoreGeo = new THREE.TorusGeometry(3.02, 0.065, 6, 30, Math.PI * 1.04);
    const slashCoreMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const slashA = new THREE.Mesh(slashGeo, slashMat);
    slashA.position.y = 1.65;
    slashA.rotation.set(0.32, 0.4, 0.65);
    const slashACore = new THREE.Mesh(slashCoreGeo, slashCoreMat);
    slashA.add(slashACore);

    const slashB = new THREE.Mesh(slashGeo, slashMat);
    slashB.position.y = 1.65;
    slashB.rotation.set(-0.32, -0.4, -0.65);
    const slashBCore = new THREE.Mesh(slashCoreGeo, slashCoreMat);
    slashB.add(slashBCore);
    group.add(slashA, slashB);

    // Glowing ground X-scar cut mark under the lightning strike
    const scarGeo = new THREE.PlaneGeometry(5.6, 0.36);
    const scarMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scarA = new THREE.Mesh(scarGeo, scarMat);
    scarA.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
    scarA.position.y = 0.12;
    const scarB = new THREE.Mesh(scarGeo, scarMat);
    scarB.rotation.set(-Math.PI / 2, 0, -Math.PI / 4);
    scarB.position.y = 0.13;
    group.add(scarA, scarB);

    const ringGeo = new THREE.RingGeometry(0.9, 1.95, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    group.add(ring);
    disposables.push(
      slashGeo,
      slashMat,
      slashCoreGeo,
      slashCoreMat,
      scarGeo,
      scarMat,
      ringGeo,
      ringMat
    );

    this.scene.add(group);
    this.spawnElementParticles(pos.x, 1.8, pos.z, 0x38bdf8, 32, 12.2);
    this.spawnElementParticles(pos.x, 2.2, pos.z, 0xe0f2fe, 18, 9.2);

    this.bursts.push({
      mesh: group,
      age: 0,
      duration: 0.96,
      update: (t) => {
        const flicker = 0.6 + Math.abs(Math.sin(t * 48)) * 0.4;
        const fade = Math.max(0, 1 - t);
        group.children.forEach((child, idx) => {
          const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          if (idx < 3) {
            m.opacity = fade * flicker;
          } else {
            m.opacity = fade;
          }
        });
        slashCoreMat.opacity = fade;
        scarA.scale.set(0.75 + t * 0.75, 1 - t * 0.55, 1);
        scarB.scale.set(0.75 + t * 0.75, 1 - t * 0.55, 1);
        slashA.rotation.z += 0.25;
        slashB.rotation.z -= 0.25;
        slashA.scale.setScalar(0.9 + t * 1.05);
        slashB.scale.setScalar(0.9 + t * 1.05);
        ring.scale.setScalar(0.8 + t * 3.3);
      },
      dispose: () => {
        disposables.forEach((d) => d.dispose());
      },
    });
  }

  private spawnCrimsonRageVfx(pos: THREE.Vector3): void {
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);
    const disposables: Array<{ dispose: () => void }> = [];

    // Swirling crimson wind vortex bands
    for (let i = 0; i < 4; i++) {
      const bandGeo = new THREE.TorusGeometry(1.3 + i * 0.52, 0.14, 8, 36);
      const bandMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xe11d48 : 0xfef08a,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const band = new THREE.Mesh(bandGeo, bandMat);
      band.position.y = 0.6 + i * 1.15;
      band.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.18 : -0.18);
      group.add(band);
      disposables.push(bandGeo, bandMat);
    }

    // Orbiting sculpted crimson petals rising in a tornado
    const petalGeo = new THREE.OctahedronGeometry(0.28, 0);
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.95,
    });
    disposables.push(petalGeo, petalMat);
    const petals: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const pm = new THREE.Mesh(petalGeo, petalMat);
      pm.scale.set(1.4, 0.35, 0.8);
      group.add(pm);
      petals.push(pm);
    }

    this.scene.add(group);
    this.spawnElementParticles(pos.x, 1.8, pos.z, 0xf43f5e, 26, 9.8);
    this.spawnElementParticles(pos.x, 2.2, pos.z, 0xfef08a, 14, 7.2);

    this.bursts.push({
      mesh: group,
      age: 0,
      duration: 1.05,
      update: (t) => {
        const fade = Math.max(0, 1 - t);
        group.rotation.y = t * 7.5;
        group.children.forEach((child, idx) => {
          if (idx < 4) {
            child.scale.setScalar(0.85 + t * 1.55);
            child.position.y = 0.5 + idx * 1.15 + t * 2.2;
            const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
            m.opacity = fade * 0.9;
          }
        });
        petals.forEach((pm, i) => {
          const a = (i / petals.length) * Math.PI * 2 + t * 6.5;
          const r = 1.1 + t * 3.8 + (i % 3) * 0.45;
          pm.position.set(Math.cos(a) * r, 0.4 + t * 5.2 + (i % 4) * 0.65, Math.sin(a) * r);
          pm.rotation.set(t * 9 + i, a, t * 7);
        });
        petalMat.opacity = fade;
      },
      dispose: () => {
        disposables.forEach((d) => d.dispose());
      },
    });
  }

  private spawnElementParticles(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count: number,
    speed: number
  ): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 180) {
        const old = this.particles.shift()!;
        this.scene.remove(old.sprite);
        (old.sprite.material as THREE.SpriteMaterial).dispose();
      }
      const mat = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: colorHex,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(x, y, z);
      const baseScale = 0.42 + Math.random() * 0.55;
      sprite.scale.setScalar(baseScale);
      this.scene.add(sprite);

      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.15) * Math.PI * 0.6;
      const sp = speed * (0.45 + Math.random() * 0.75);
      this.particles.push({
        sprite,
        vel: new THREE.Vector3(Math.cos(theta) * Math.cos(phi) * sp, Math.abs(Math.sin(phi) * sp) + 2.2, Math.sin(theta) * Math.cos(phi) * sp),
        age: 0,
        maxAge: 0.35 + Math.random() * 0.45,
        baseScale,
        gravity: 9.5,
      });
    }
  }

  private applyDamage(
    attacker: FighterActor,
    defender: FighterActor,
    rawAtk: number,
    isUltimate: boolean
  ): void {
    if (!defender.alive) return;

    const elemMatch = getElementMultiplier(attacker.config.element, defender.config.element);
    const defMitigation = 1 - defender.config.def / 25500;
    const critChance = attacker.config.spd > defender.config.spd ? 0.24 : 0.15;
    const isCrit = isUltimate ? Math.random() < 0.35 : Math.random() < critChance;
    const critMult = isCrit ? 1.42 : 1.0;
    const variance = 0.93 + Math.random() * 0.14;
    const blocked = defender.guardActive && !isUltimate;
    const guardMult = blocked ? 0.28 : defender.guardActive ? 0.62 : 1.0;

    const finalDamage = Math.max(
      1200,
      Math.round(rawAtk * defMitigation * elemMatch.multiplier * critMult * variance * guardMult)
    );

    defender.hp = Math.max(0, defender.hp - finalDamage);
    defender.hitFlash = 1.0;
    defender.energy = Math.min(defender.maxEnergy, defender.energy + (blocked ? 14 : 9));

    if (!blocked) {
      attacker.combo++;
      attacker.comboTimer = 3.2;
      attacker.energy = Math.min(attacker.maxEnergy, attacker.energy + (isUltimate ? 0 : 7));
      if (attacker.isPlayer) {
        this.stats.maxCombo = Math.max(this.stats.maxCombo, attacker.combo);
        this.stats.damageDealt += finalDamage;
        this.stats.biggestHit = Math.max(this.stats.biggestHit, finalDamage);
      } else if (this.mode === 'ucl') {
        this.stats.p2MaxCombo = Math.max(this.stats.p2MaxCombo, attacker.combo);
        this.stats.p2DamageDealt += finalDamage;
      }
    }

    // Knockback impulse
    _v2.subVectors(defender.pos, attacker.pos).setY(0);
    if (_v2.lengthSq() > 0.001) _v2.normalize();
    else _v2.set(1, 0, 0);
    defender.vel.addScaledVector(_v2, isUltimate ? 11.5 : blocked ? 2.5 : 5.4);

    // Impact juice + dynamic real-time point light illumination
    this.impactLight.color.setHex(blocked ? 0x94a3b8 : attacker.config.primaryColor);
    this.impactLight.position.set(defender.pos.x, 2.2, defender.pos.z);
    this.impactLight.intensity = isUltimate ? 46 : isCrit || elemMatch.multiplier > 1 ? 26 : 14;
    this.shakeIntensity = Math.max(
      this.shakeIntensity,
      isUltimate ? 0.72 : elemMatch.multiplier > 1 || isCrit ? 0.32 : 0.16
    );
    if (isCrit && !isUltimate) {
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.042);
    }
    this.sound.playHit(isUltimate || isCrit || elemMatch.multiplier > 1, blocked);
    this.spawnElementParticles(
      defender.pos.x,
      1.5,
      defender.pos.z,
      blocked ? 0x94a3b8 : attacker.config.primaryColor,
      isUltimate ? 20 : 9,
      isUltimate ? 8.5 : 5.2
    );

    // Project floating damage number to screen space
    const screen = this.worldToScreen(defender.pos.x, 3.1, defender.pos.z);
    const id = this.nextTextId++;
    const subParts: string[] = [];
    if (blocked) subParts.push('BERTAHAN');
    else {
      if (isUltimate) subParts.push('JURUS UTAMA');
      if (elemMatch.label === 'SUPER EFEKTIF') subParts.push('SUPER EFEKTIF');
      else if (elemMatch.label === 'KURANG EFEKTIF') subParts.push('KURANG EFEKTIF');
      if (isCrit) subParts.push('KRITIKAL');
    }

    this.floatingTexts.push({
      id,
      text: `-${finalDamage.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`,
      subText: subParts.join(' · ') || undefined,
      color: blocked
        ? '#cbd5e1'
        : isUltimate
        ? '#fef08a'
        : elemMatch.multiplier > 1
        ? '#fb923c'
        : isCrit
        ? '#fde047'
        : '#f8fafc',
      x: screen.x + (Math.random() - 0.5) * 44,
      y: screen.y + (Math.random() - 0.5) * 20,
      isCrit,
      isSuper: elemMatch.multiplier > 1,
      isUltimate,
    });
    this.textTimers.set(id, 0.92);

    // KO check
    if (defender.hp <= 0) {
      defender.alive = false;
      defender.guardActive = false;
      this.sound.playKo();
      this.hitstopTimer = 0.14;
      this.shakeIntensity = 0.9;
      this.spawnElementParticles(defender.pos.x, 1.4, defender.pos.z, defender.config.primaryColor, 34, 11);
      this.checkMatchEnd();
    }
  }

  private computeMatchScore(): number {
    const player = this.actors.find((a) => a.isPlayer);
    const enemyTotalHp = this.actors
      .filter((a) => !a.isPlayer)
      .reduce((sum, a) => sum + a.config.maxHp, 0);
    const rounds = Math.max(1, this.targetRounds);
    const expectedTotalDmg = Math.max(100000, enemyTotalHp * rounds * 0.85);
    const roundPoints = (this.playerRoundsWon / rounds) * 60;
    const damagePoints = Math.min(16, (this.stats.damageDealt / expectedTotalDmg) * 16);
    const currentHpRatio =
      this.roundBreakTimer === 0 && this.phase !== 'ended' && player && player.alive
        ? player.hp / player.config.maxHp
        : 0;
    const hpPoints = Math.min(
      12,
      ((this.roundHpScoreAccum + currentHpRatio) / rounds) * 12
    );
    const masteryPoints =
      Math.min(7, this.stats.maxCombo * 0.9) + Math.min(5, this.stats.ultimatesUsed * 1.6);
    const raw = roundPoints + damagePoints + hpPoints + masteryPoints;
    return Math.max(1, Math.min(100, Math.round(raw)));
  }

  private finalizeMatchByTimeOrRounds(): void {
    const player = this.actors.find((a) => a.isPlayer);
    const p2 = this.actors[1];
    if (!player) return;

    const matchScore = this.computeMatchScore();
    let playerWon = this.playerRoundsWon > this.enemyRoundsWon;
    if (this.playerRoundsWon === this.enemyRoundsWon && p2) {
      playerWon = player.hp / player.config.maxHp >= p2.hp / p2.config.maxHp;
    }
    const overallWinner = playerWon
      ? player
      : this.actors.find((a) => !a.isPlayer) ?? player;
    const tierRewardBase = getTierCoinReward(player.config.rank);
    const coinsEarned = playerWon
      ? tierRewardBase
      : Math.max(1000, Math.round(tierRewardBase * (matchScore / 100) * 0.35));

    const p1MvpScore =
      this.stats.damageDealt +
      this.stats.maxCombo * 4000 +
      this.stats.ultimatesUsed * 12000 +
      this.playerRoundsWon * 25000;
    const p2MvpScore =
      this.stats.p2DamageDealt +
      this.stats.p2MaxCombo * 4000 +
      this.stats.p2UltimatesUsed * 12000 +
      this.enemyRoundsWon * 25000;
    const mvpPlayer = this.mode === 'ucl' && p1MvpScore >= p2MvpScore;

    this.roundBanner = null;
    this.phase = 'ended';
    notifyGameplayStop();
    if (playerWon) {
      notifyHappyTime();
    }
    this.matchResult = {
      winnerId: overallWinner.config.id,
      playerWon,
      durationSec: Math.round(this.timerSec),
      maxCombo: this.stats.maxCombo,
      biggestHit: this.stats.biggestHit,
      damageDealt: this.stats.damageDealt,
      remainingHp: Math.round(player.hp),
      ultimatesUsed: this.stats.ultimatesUsed,
      mode: this.mode,
      coinsEarned,
      matchScore,
      playerRoundsWon: this.playerRoundsWon,
      enemyRoundsWon: this.enemyRoundsWon,
      totalRounds: this.targetRounds,
      roundWinners: [...this.roundWinners],
      tierRewardBase,
      playerRank: player.config.rank,
      isUcl: this.mode === 'ucl',
      mvpPlayer,
      p2RoundsWon: this.mode === 'ucl' ? this.enemyRoundsWon : undefined,
    };
    this.sound.playVictory(playerWon);
    this.emitSnapshot();
  }

  private resetActorsForNextRound(): void {
    this.clearCombatEntities();
    this.floatingTexts = [];
    this.textTimers.clear();
    this.skillBanner = null;
    this.skillBannerTimer = 0;
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;
    this.ultimateCamTimer = 0;

    const count = this.actors.length;
    this.actors.forEach((actor, idx) => {
      if (this.mode === 'duel' || this.mode === 'ucl') {
        actor.pos.set(idx === 0 ? -6.2 : 6.2, 0, idx === 0 ? 1.0 : -1.0);
      } else {
        const angle = Math.PI * 0.5 + (idx * Math.PI * 2) / count;
        const r = count >= 4 ? 8.2 : 7.4;
        actor.pos.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
      }
      actor.vel.set(0, 0, 0);
      actor.facing = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
      actor.hp = actor.config.maxHp;
      actor.energy = 35;
      actor.alive = true;
      actor.koProgress = 0;
      actor.hitFlash = 0;
      actor.attackAnim = 0;
      actor.ultimateAnim = 0;
      actor.attackCooldown = 0;
      actor.dashCooldown = 0;
      actor.dashTimer = 0;
      actor.guardActive = false;
      actor.combo = 0;
      actor.comboTimer = 0;
      actor.rig.root.position.copy(actor.pos);
      actor.rig.bodyGroup.rotation.set(0, actor.facing, 0);
    });

    this.targetId = this.actors[1]?.config.id ?? null;
    this.phase = 'intro';
    this.introTimer = 1.65;
    this.countdownText = '3';
    this.emitSnapshot();
  }

  private checkMatchEnd(): void {
    if (this.roundBreakTimer > 0 || this.phase === 'ended') return;
    const alive = this.actors.filter((a) => a.alive);
    const player = this.actors.find((a) => a.isPlayer);
    if (!player) return;

    if (!player.alive || alive.length <= 1) {
      const roundWinner = alive[0] ?? this.actors.find((a) => !a.isPlayer) ?? this.actors[0];
      const playerWonRound = player.alive && roundWinner.isPlayer;

      if (playerWonRound) {
        this.playerRoundsWon++;
        this.roundWinners.push('player');
        this.roundHpScoreAccum += Math.max(0.1, player.hp / player.config.maxHp);
      } else {
        this.enemyRoundsWon++;
        this.roundWinners.push('enemy');
      }

      if (this.currentRound < this.targetRounds) {
        this.roundBanner = playerWonRound
          ? `Ronde ${this.currentRound} Menang!`
          : `Ronde ${this.currentRound} Kalah`;
        this.roundBreakTimer = 1.65;
        this.sound.playVictory(playerWonRound);
        this.emitSnapshot();
        return;
      }

      // All rounds finished — compute final 1-100 match score, MVP & tier reward!
      this.finalizeMatchByTimeOrRounds();
      return;
    } else if (
      this.targetId === player.config.id ||
      !this.actors.find((a) => a.config.id === this.targetId && a.alive)
    ) {
      this.targetId = alive.find((a) => !a.isPlayer)?.config.id ?? null;
    }
  }

  private updateAi(actor: FighterActor, dt: number): void {
    const target = this.getTargetFor(actor);
    if (!target) return;

    actor.aiThinkTimer -= dt;
    if (actor.aiThinkTimer <= 0) {
      actor.aiThinkTimer = 0.35 + Math.random() * 0.45;
      if (Math.random() < 0.35) actor.aiStrafeDir *= -1;
      // Defensive reaction occasionally
      actor.guardActive = Math.random() < 0.16;
    }

    _v1.subVectors(target.pos, actor.pos).setY(0);
    const dist = _v1.length();
    if (dist > 0.001) _v1.multiplyScalar(1 / dist);

    // Move toward preferred fighting distance + strafe
    const desired = actor.aiPreferredRange;
    let forwardPush = 0;
    if (dist > desired + 1.4) forwardPush = 1;
    else if (dist < desired - 2.0) forwardPush = -0.8;

    const strafeX = -_v1.z * actor.aiStrafeDir * 0.72;
    const strafeZ = _v1.x * actor.aiStrafeDir * 0.72;

    const moveSpeed = (actor.config.spd / 9500) * 6.4;
    if (actor.dashTimer <= 0 && !actor.guardActive) {
      actor.vel.x += (_v1.x * forwardPush + strafeX) * moveSpeed * dt * 4.6;
      actor.vel.z += (_v1.z * forwardPush + strafeZ) * moveSpeed * dt * 4.6;
    }

    // Dash if enemy projectile is close
    if (actor.dashCooldown <= 0 && Math.random() < 0.015) {
      const incoming = this.projectiles.some(
        (p) => p.ownerId !== actor.config.id && p.pos.distanceToSquared(actor.pos) < 16
      );
      if (incoming) {
        this.performDash(actor, strafeX, strafeZ);
      }
    }

    // Attack rhythm
    if (actor.attackCooldown <= 0 && dist < 13.5 && Math.random() < 0.085) {
      this.performAttack(actor);
    }

    // Ultimate unleash when full
    if (actor.energy >= actor.maxEnergy && dist < 14.5 && Math.random() < 0.05) {
      this.performUltimate(actor);
    }
  }

  private tick(): void {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;

    if (this.phase !== 'paused') {
      const timeScale = this.hitstopTimer > 0 ? 0.08 : 1.0;
      if (this.hitstopTimer > 0) this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
      const dt = rawDt * timeScale;
      this.elapsed += rawDt;
      this.arena.update(this.elapsed, dt);

      if (this.phase === 'title') {
        this.updateTitleShowcase(rawDt);
      } else if (this.phase === 'intro') {
        this.introTimer -= rawDt;
        const c = this.introTimer > 1.25 ? '3' : this.introTimer > 0.65 ? '2' : this.introTimer > 0.15 ? '1' : 'MULAI!';
        if (c !== this.countdownText) {
          this.countdownText = c;
          this.emitSnapshot();
        }
        this.updateFighterTransforms(dt);
        this.updateCamera(rawDt);
        if (this.introTimer <= 0) {
          this.phase = 'playing';
          this.countdownText = null;
          this.sound.playUltimate('petir');
          this.emitSnapshot();
        }
      } else if (this.phase === 'playing') {
        if (this.roundBreakTimer > 0) {
          this.roundBreakTimer = Math.max(0, this.roundBreakTimer - rawDt);
          this.updateFighterTransforms(dt);
          this.updateProjectiles(dt);
          this.updateBurstsAndParticles(dt);
          this.updateCamera(rawDt);
          if (this.roundBreakTimer <= 0) {
            this.roundBanner = null;
            this.currentRound = Math.min(this.targetRounds, this.currentRound + 1);
            this.resetActorsForNextRound();
          }
        } else {
          this.timerSec += dt;
          if (this.mode === 'ucl') {
            this.uclTimeLeftSec = Math.max(0, this.uclTimeLeftSec - dt);
            if (this.uclTimeLeftSec <= 0) {
              this.finalizeMatchByTimeOrRounds();
            }
          }
          if (this.phase === 'playing') {
            this.updateBattle(dt, rawDt);
          }
        }
      } else if (this.phase === 'ended') {
        this.updateFighterTransforms(dt);
        this.updateProjectiles(dt);
        this.updateBurstsAndParticles(dt);
        this.updateCamera(rawDt);
      }

      this.updateFloatingTextTimers(rawDt);
    }

    this.renderer.render(this.scene, this.camera);

    this.snapshotAccum += rawDt;
    if (this.snapshotAccum >= (this.isSoftwareGl ? 0.12 : 0.05)) {
      this.snapshotAccum = 0;
      if (this.phase === 'playing' || this.phase === 'intro' || this.phase === 'ended') {
        this.emitSnapshot();
      }
    }

    this.scheduleNextTick();
  }

  private updateTitleShowcase(dt: number): void {
    // Gentle front-facing hero arc so all 4 sculpted 3D characters gleam clearly
    const camAngle = Math.sin(this.elapsed * 0.38) * 0.38;
    const targetCamX = Math.sin(camAngle) * 13.4;
    const targetCamZ = Math.cos(camAngle) * 13.4 + 1.5;
    _camGoal.set(targetCamX, 4.1, targetCamZ);
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camGoal.x, 3.2, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camGoal.y, 3.2, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camGoal.z, 3.2, dt);
    this.currentLookAt.set(0.3, 1.32, 0.3);
    this.camera.lookAt(this.currentLookAt);

    for (const cfg of FIGHTER_LIST) {
      const rig = this.allRigs.get(cfg.id);
      if (!rig || !rig.root.visible) continue;
      // Subtle alive gaze gently tracking camera
      const dx = this.camera.position.x - rig.root.position.x;
      const dz = this.camera.position.z - rig.root.position.z;
      const targetYaw = Math.atan2(dx, dz);
      rig.bodyGroup.rotation.y = THREE.MathUtils.damp(rig.bodyGroup.rotation.y, targetYaw, 3.5, dt);
      rig.updateVisuals(this.elapsed, dt, {
        isGuarding: false,
        hitFlash: 0,
        isTargeted: false,
        moveSpeedRatio: 0.2,
        energyRatio: cfg.id === this.playerChoice ? 0.92 : 0.48,
        koProgress: 0,
        isDashing: false,
        attackAnim: 0,
        attackStep: 0,
        ultimateAnim: 0,
      });
    }

    // Gentle rising yellow golden sparks from Barito Putera's sword tip in title showcase
    if (this.unlockedIds.has('barito')) {
      this.baritoIdleSparkTimer -= dt;
      if (this.baritoIdleSparkTimer <= 0) {
        this.baritoIdleSparkTimer = 0.14;
        const bRig = this.allRigs.get('barito');
        if (bRig && bRig.root.visible && bRig.getSwordTipWorldPositions(_v2, _v3)) {
          this.spawnElementParticles(_v2.x, _v2.y, _v2.z, 0xfacc15, 1, 2.2);
          this.spawnElementParticles(_v2.x, _v2.y, _v2.z, 0xfef9c3, 1, 1.5);
        }
      }
      this.updateBurstsAndParticles(dt);
    }
  }

  private updateBattle(dt: number, rawDt: number): void {
    // 1. Update actors (movement, cooldowns, AI)
    for (const actor of this.actors) {
      if (!actor.alive) {
        actor.koProgress = Math.min(1, actor.koProgress + rawDt * 2.2);
        continue;
      }

      actor.attackCooldown = Math.max(0, actor.attackCooldown - dt);
      actor.dashCooldown = Math.max(0, actor.dashCooldown - dt);
      actor.hitFlash = Math.max(0, actor.hitFlash - rawDt * 4.5);
      actor.attackAnim = Math.max(0, actor.attackAnim - rawDt * 3.6);
      actor.ultimateAnim = Math.max(0, actor.ultimateAnim - rawDt * 1.15);
      actor.energy = Math.min(actor.maxEnergy, actor.energy + dt * 4.2);
      if (actor.comboTimer > 0) {
        actor.comboTimer -= dt;
        if (actor.comboTimer <= 0) actor.combo = 0;
      }

      if (actor.isPlayer) {
        actor.guardActive = this.input.guard && actor.dashTimer <= 0;
        if (actor.dashTimer <= 0 && !actor.guardActive) {
          // Camera-relative movement on XZ plane
          const moveMag = Math.hypot(this.input.moveX, this.input.moveZ);
          if (moveMag > 0.05) {
            const forward = _v1.set(0, 0, -1).applyQuaternion(this.camera.quaternion).setY(0).normalize();
            const right = _v2.crossVectors(forward, THREE.Object3D.DEFAULT_UP).normalize();
            const speed = (actor.config.spd / 9500) * 8.2;
            const nx = this.input.moveX / Math.max(1, moveMag);
            const nz = -this.input.moveZ / Math.max(1, moveMag);
            actor.vel.x += (right.x * nx + forward.x * nz) * speed * dt * 8.5;
            actor.vel.z += (right.z * nx + forward.z * nz) * speed * dt * 8.5;
          }
        }
      } else if (this.mode === 'ucl') {
        actor.guardActive = this.p2Input.guard && actor.dashTimer <= 0;
        if (actor.dashTimer <= 0 && !actor.guardActive) {
          const moveMag = Math.hypot(this.p2Input.moveX, this.p2Input.moveZ);
          if (moveMag > 0.05) {
            const forward = _v1.set(0, 0, -1).applyQuaternion(this.camera.quaternion).setY(0).normalize();
            const right = _v2.crossVectors(forward, THREE.Object3D.DEFAULT_UP).normalize();
            const speed = (actor.config.spd / 9500) * 8.2;
            const nx = this.p2Input.moveX / Math.max(1, moveMag);
            const nz = -this.p2Input.moveZ / Math.max(1, moveMag);
            actor.vel.x += (right.x * nx + forward.x * nz) * speed * dt * 8.5;
            actor.vel.z += (right.z * nx + forward.z * nz) * speed * dt * 8.5;
          }
        }
      } else {
        this.updateAi(actor, dt);
      }

      // Live electric lightning aura sparks for Arsenal Mode Petir
      if (actor.config.id === 'eu_arsenal_petir' && actor.alive) {
        actor.sparkTimer -= dt;
        if (actor.sparkTimer <= 0) {
          actor.sparkTimer = 0.09;
          this.spawnElementParticles(
            actor.pos.x + (Math.random() - 0.5) * 1.6,
            1.2 + Math.random() * 1.6,
            actor.pos.z + (Math.random() - 0.5) * 1.2,
            Math.random() > 0.4 ? 0x38bdf8 : 0xfde047,
            1,
            2.8
          );
        }
      }

      // Dash velocity override
      if (actor.dashTimer > 0) {
        actor.dashTimer -= dt;
        actor.vel.copy(actor.dashDir).multiplyScalar(22.5);
      }

      // Integrate & damp velocity
      actor.pos.addScaledVector(actor.vel, dt);
      const damp = Math.exp(-7.5 * dt);
      actor.vel.multiplyScalar(damp);

      // Keep inside circular arena boundary
      const distFromCenter = Math.hypot(actor.pos.x, actor.pos.z);
      const maxR = ARENA_RADIUS - 1.5;
      if (distFromCenter > maxR) {
        const s = maxR / distFromCenter;
        actor.pos.x *= s;
        actor.pos.z *= s;
      }
    }

    // Soft fighter separation so models never overlap inside one another
    for (let i = 0; i < this.actors.length; i++) {
      for (let j = i + 1; j < this.actors.length; j++) {
        const a = this.actors[i];
        const b = this.actors[j];
        if (!a.alive || !b.alive) continue;
        _v1.subVectors(b.pos, a.pos).setY(0);
        const d = _v1.length();
        const minD = 3.2;
        if (d < minD && d > 0.001) {
          const push = (minD - d) * 0.5;
          _v1.multiplyScalar(push / d);
          a.pos.sub(_v1);
          b.pos.add(_v1);
        }
      }
    }

    this.updateFighterTransforms(dt);
    this.updateProjectiles(dt);
    this.updateBurstsAndParticles(dt);
    this.updateCamera(rawDt);
  }

  private updateFighterTransforms(dt: number): void {
    for (const actor of this.actors) {
      actor.rig.root.position.copy(actor.pos);

      // Blend camera-facing angle with gentle turn toward opponent so exact art & blinking eyes
      // always stay unmistakably readable while showcasing genuine 3D domed volume & thickness!
      const camYaw = Math.atan2(
        this.camera.position.x - actor.pos.x,
        this.camera.position.z - actor.pos.z
      );
      let targetYaw = camYaw;
      const enemy = this.actors.find((a) => a.config.id !== actor.config.id && a.alive);
      if (enemy && actor.alive) {
        const oppYaw = Math.atan2(enemy.pos.x - actor.pos.x, enemy.pos.z - actor.pos.z);
        let rel = oppYaw - camYaw;
        while (rel > Math.PI) rel -= Math.PI * 2;
        while (rel < -Math.PI) rel += Math.PI * 2;
        // Cap turn relative to camera to +/- 0.42 rad so you see 3D side thickness without hiding face
        targetYaw = camYaw + THREE.MathUtils.clamp(rel * 0.42, -0.42, 0.42);
      }
      let diff = targetYaw - actor.facing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      actor.facing += diff * Math.min(1, dt * 8.5);
      actor.rig.bodyGroup.rotation.y = actor.facing;

      // Dynamic movement lean roll feel
      actor.rig.bodyGroup.rotation.z = THREE.MathUtils.damp(
        actor.rig.bodyGroup.rotation.z,
        THREE.MathUtils.clamp(-actor.vel.x * 0.022, -0.18, 0.18),
        8,
        dt
      );

      const speedRatio = Math.min(1, Math.hypot(actor.vel.x, actor.vel.z) / 10);
      actor.rig.updateVisuals(this.elapsed, dt, {
        isGuarding: actor.guardActive,
        hitFlash: actor.hitFlash,
        isTargeted: actor.config.id === this.targetId && actor.alive && this.phase === 'playing',
        moveSpeedRatio: speedRatio,
        energyRatio: actor.energy / actor.maxEnergy,
        koProgress: actor.koProgress,
        isDashing: actor.dashTimer > 0,
        attackAnim: actor.attackAnim,
        attackStep: actor.activeAttackStep,
        ultimateAnim: actor.ultimateAnim,
      });

      // Emit real-time sparks from sword tips (Barito radiates yellow sparks even while idling!)
      const isBaritoSwordActive = actor.config.id === 'barito' && actor.alive;
      if (
        (isBaritoSwordActive ||
          ((actor.config.id === 'persib' || actor.config.id === 'psis') &&
            actor.alive &&
            (actor.attackAnim > 0.08 || actor.ultimateAnim > 0.05 || actor.dashTimer > 0 || actor.guardActive)))
      ) {
        actor.sparkTimer -= dt;
        const isCombatAction =
          actor.attackAnim > 0.08 || actor.ultimateAnim > 0.05 || actor.dashTimer > 0 || actor.guardActive;
        if (actor.sparkTimer <= 0) {
          actor.sparkTimer =
            actor.ultimateAnim > 0
              ? 0.036
              : isCombatAction
              ? 0.056
              : 0.14;
          if (actor.rig.getSwordTipWorldPositions(_v2, _v3)) {
            if (actor.config.id === 'persib') {
              this.spawnElementParticles(_v2.x, _v2.y, _v2.z, 0x38bdf8, 1, 2.8);
              this.spawnElementParticles(_v3.x, _v3.y, _v3.z, 0xe0f2fe, 1, 2.8);
            } else if (actor.config.id === 'barito') {
              this.spawnElementParticles(_v2.x, _v2.y, _v2.z, 0xfacc15, isCombatAction ? 2 : 1, isCombatAction ? 3.8 : 2.1);
              this.spawnElementParticles(_v2.x, _v2.y, _v2.z, 0xfef08a, 1, isCombatAction ? 2.9 : 1.6);
            } else {
              this.spawnElementParticles(_v2.x, _v2.y, _v2.z, 0xfde68a, 1, 2.9);
              this.spawnElementParticles(_v2.x, _v2.y, _v2.z, 0xd97706, 1, 2.3);
            }
          }
        }
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;

      // Subtle homing curve toward target
      if (p.targetId) {
        const target = this.actors.find((a) => a.config.id === p.targetId && a.alive);
        if (target) {
          _v1.subVectors(target.pos, p.pos);
          _v1.y = 1.45 - p.pos.y;
          const speed = p.vel.length();
          _v1.normalize().multiplyScalar(speed);
          p.vel.lerp(_v1, dt * 3.8);
        }
      }

      p.pos.addScaledVector(p.vel, dt);
      p.mesh.position.copy(p.pos);
      if (p.element === 'petir' || p.element === 'tanah' || p.element === 'cahaya') {
        // Keep sword slash waves oriented crisply along their flight vector instead of tumbling
        p.mesh.lookAt(p.pos.x + p.vel.x, p.pos.y + p.vel.y, p.pos.z + p.vel.z);
      } else {
        p.mesh.rotation.z += dt * 11;
      }

      p.trailTimer -= dt;
      if (p.trailTimer <= 0) {
        p.trailTimer = 0.045;
        const c =
          p.element === 'api'
            ? 0xf97316
            : p.element === 'petir'
            ? 0x38bdf8
            : p.element === 'tanah'
            ? 0xd97706
            : p.element === 'cahaya'
            ? 0xfacc15
            : 0xfb7185;
        this.spawnElementParticles(p.pos.x, p.pos.y, p.pos.z, c, 1, 1.4);
      }

      // Check collision against opposing fighters
      let hit = false;
      for (const actor of this.actors) {
        if (!actor.alive || actor.config.id === p.ownerId) continue;
        const dx = actor.pos.x - p.pos.x;
        const dz = actor.pos.z - p.pos.z;
        if (dx * dx + dz * dz < 2.95) {
          const attacker = this.actors.find((a) => a.config.id === p.ownerId);
          if (attacker) {
            this.applyDamage(attacker, actor, p.damage, p.isUltimate);
          }
          hit = true;
          break;
        }
      }

      if (hit || p.life <= 0 || Math.hypot(p.pos.x, p.pos.z) > ARENA_RADIUS + 4) {
        this.scene.remove(p.mesh);
        this.disposeObjectTree(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateBurstsAndParticles(dt: number): void {
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const t = Math.min(1, b.age / b.duration);
      b.update(t, dt);
      if (b.age >= b.duration) {
        this.scene.remove(b.mesh);
        b.dispose();
        this.bursts.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.age += dt;
      if (pt.age >= pt.maxAge) {
        this.scene.remove(pt.sprite);
        (pt.sprite.material as THREE.SpriteMaterial).dispose();
        this.particles.splice(i, 1);
        continue;
      }
      pt.vel.y -= pt.gravity * dt;
      pt.sprite.position.addScaledVector(pt.vel, dt);
      const t = pt.age / pt.maxAge;
      const mat = pt.sprite.material as THREE.SpriteMaterial;
      mat.opacity = 1 - t;
      pt.sprite.scale.setScalar(pt.baseScale * (1 - t * 0.65));
    }
  }

  private updateCamera(rawDt: number): void {
    const alive = this.actors.filter((a) => a.alive);
    const player = this.actors.find((a) => a.isPlayer) ?? alive[0];
    if (!player) return;

    if (this.ultimateCamTimer > 0) {
      this.ultimateCamTimer = Math.max(0, this.ultimateCamTimer - rawDt);
      _camGoal.set(
        this.ultimateFocusPos.x + Math.sin(this.elapsed * 2) * 4,
        4.6,
        this.ultimateFocusPos.z + 10.2
      );
      _lookGoal.set(this.ultimateFocusPos.x, 1.8, this.ultimateFocusPos.z);
    } else if (this.cameraMode === 'arena') {
      _camGoal.set(0, 15.8, 19.5);
      _lookGoal.set(0, 0.8, 0);
    } else if (this.cameraMode === 'chase') {
      const target = this.getTargetFor(player);
      if (target) {
        _v1.subVectors(player.pos, target.pos).setY(0).normalize();
        _camGoal.set(
          player.pos.x + _v1.x * 9.5,
          4.4,
          player.pos.z + _v1.z * 9.5
        );
        _lookGoal.lerpVectors(player.pos, target.pos, 0.55);
        _lookGoal.y = 1.5;
      } else {
        _camGoal.set(player.pos.x, 5.2, player.pos.z + 11.5);
        _lookGoal.set(player.pos.x, 1.4, player.pos.z);
      }
    } else {
      // Dynamic framing cam
      let cx = 0;
      let cz = 0;
      let maxSpread = 5;
      const list = alive.length > 0 ? alive : this.actors;
      list.forEach((a) => {
        cx += a.pos.x;
        cz += a.pos.z;
      });
      cx /= list.length;
      cz /= list.length;
      list.forEach((a) => {
        const d = Math.hypot(a.pos.x - cx, a.pos.z - cz);
        if (d > maxSpread) maxSpread = d;
      });
      const dist = THREE.MathUtils.clamp(10.8 + maxSpread * 1.15, 13.5, 22.5);
      _camGoal.set(cx * 0.65, 5.2 + maxSpread * 0.35, cz * 0.65 + dist);
      _lookGoal.set(cx * 0.72, 1.4, cz * 0.72);
    }

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camGoal.x, 5.2, rawDt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camGoal.y, 5.2, rawDt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camGoal.z, 5.2, rawDt);

    this.currentLookAt.x = THREE.MathUtils.damp(this.currentLookAt.x, _lookGoal.x, 6.0, rawDt);
    this.currentLookAt.y = THREE.MathUtils.damp(this.currentLookAt.y, _lookGoal.y, 6.0, rawDt);
    this.currentLookAt.z = THREE.MathUtils.damp(this.currentLookAt.z, _lookGoal.z, 6.0, rawDt);

    // Apply decaying combat screen shake
    let sx = 0;
    let sy = 0;
    if (this.shakeIntensity > 0.005) {
      sx = (Math.random() - 0.5) * this.shakeIntensity;
      sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - rawDt * 2.8);
    }

    // Smooth dynamic FOV punch for cinematic feel on ultimate / dash / shake
    const targetFov =
      this.ultimateCamTimer > 0
        ? 39.5
        : this.shakeIntensity > 0.22
        ? 46.5
        : 44;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6.5, rawDt);
      this.camera.updateProjectionMatrix();
    }

    // Decay transient impact flash light
    if (this.impactLight.intensity > 0.1) {
      this.impactLight.intensity = Math.max(0, this.impactLight.intensity - rawDt * 68);
    }

    this.camera.lookAt(this.currentLookAt.x + sx, this.currentLookAt.y + sy, this.currentLookAt.z);
  }

  private updateFloatingTextTimers(rawDt: number): void {
    let changed = false;
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      const left = (this.textTimers.get(ft.id) ?? 0) - rawDt;
      if (left <= 0) {
        this.textTimers.delete(ft.id);
        this.floatingTexts.splice(i, 1);
        changed = true;
      } else {
        this.textTimers.set(ft.id, left);
      }
    }
    if (this.skillBannerTimer > 0) {
      this.skillBannerTimer -= rawDt;
      if (this.skillBannerTimer <= 0) {
        this.skillBanner = null;
        changed = true;
      }
    }
    if (changed) {
      this.emitSnapshot();
    }
  }

  private worldToScreen(x: number, y: number, z: number): { x: number; y: number; visible: boolean } {
    _proj.set(x, y, z).project(this.camera);
    return {
      x: (_proj.x * 0.5 + 0.5) * this.width,
      y: (-_proj.y * 0.5 + 0.5) * this.height,
      visible: _proj.z >= -1 && _proj.z <= 1,
    };
  }

  private emitSnapshot(): void {
    const fighterStates: FighterHudState[] = this.actors.map((a) => {
      const screen = this.worldToScreen(a.pos.x, 3.35, a.pos.z);
      return {
        id: a.config.id,
        name: a.config.name,
        level: a.config.level,
        rank: a.config.rank,
        element: a.config.element,
        elementLabel: a.config.elementLabel,
        skillName: a.config.skillName,
        hp: Math.round(a.hp),
        maxHp: a.config.maxHp,
        energy: Math.round(a.energy),
        maxEnergy: a.maxEnergy,
        dashCooldownRatio: 1 - a.dashCooldown / a.maxDashCooldown,
        attackCooldownRatio: 1 - a.attackCooldown / a.maxAttackCooldown,
        guardActive: a.guardActive,
        isPlayer: a.isPlayer,
        alive: a.alive,
        combo: a.combo,
        screenX: screen.x,
        screenY: screen.y,
        screenVisible: screen.visible,
      };
    });

    this.onSnapshot({
      phase: this.phase,
      mode: this.mode,
      timerSec: this.timerSec,
      fighters: fighterStates,
      floatingTexts: [...this.floatingTexts],
      skillBanner: this.skillBanner,
      cameraMode: this.cameraMode,
      stadiumId: this.stadiumId,
      targetId: this.targetId,
      matchResult: this.matchResult,
      countdownText: this.countdownText,
      currentRound: this.currentRound,
      totalRounds: this.targetRounds,
      playerRoundsWon: this.playerRoundsWon,
      enemyRoundsWon: this.enemyRoundsWon,
      roundBanner: this.roundBanner,
      matchScore: this.matchResult ? this.matchResult.matchScore : this.computeMatchScore(),
      uclTimeLeftSec: this.mode === 'ucl' ? this.uclTimeLeftSec : undefined,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.boundResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.boundContextLost);

    this.clearCombatEntities();
    for (const rig of this.allRigs.values()) {
      rig.dispose();
    }
    this.allRigs.clear();
    this.arena.dispose();
    this.glowTexture.dispose();
    this.sound.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
