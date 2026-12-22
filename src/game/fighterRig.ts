import * as THREE from 'three';
import { FighterConfig } from './types';
import {
  CharacterArtAsset,
  createBatikBracerTexture,
  createContactShadowTexture,
  createDayakBracerTexture,
  createRuneRingTexture,
  createSlashTrailTexture,
  SwordLayerAsset,
} from './textures';

export interface FighterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  runeRing: THREE.Mesh;
  guardShield: THREE.Mesh;
  orbitGroup: THREE.Group;
  targetReticle: THREE.Mesh;
  pointLight: THREE.PointLight;
  setAsset: (asset: CharacterArtAsset) => void;
  triggerBlinkNow: () => void;
  getSwordTipWorldPositions: (leftOut: THREE.Vector3, rightOut: THREE.Vector3) => boolean;
  updateVisuals: (
    elapsed: number,
    dt: number,
    opts: {
      isGuarding: boolean;
      hitFlash: number;
      isTargeted: boolean;
      moveSpeedRatio: number;
      energyRatio: number;
      koProgress: number;
      isDashing: boolean;
      attackAnim: number;
      attackStep: number;
      ultimateAnim: number;
    }
  ) => void;
  dispose: () => void;
}

/**
 * Creates a tapered curved 3D slash ribbon geometry (annular strip) with clean arc UVs
 * (u: 0 tail -> 1 leading edge, v: 0 inner -> 1 outer razor tip).
 */
function createSlashRibbonGeometry(
  rInner: number,
  rOuter: number,
  arcAngle: number,
  segments = 24
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = -arcAngle * 0.5 + t * arcAngle;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    // Gentle helical Z bow for dramatic 3D camera parallax depth
    const zCurve = Math.sin(t * Math.PI) * 0.35;

    const innerIdx = i * 2;
    const outerIdx = innerIdx + 1;

    // Subtle taper at tail and sharp widening toward leading crest
    const rScale = 0.85 + Math.sin(t * Math.PI) * 0.2;
    const rIn = rInner;
    const rOut = rInner + (rOuter - rInner) * rScale;

    positions[innerIdx * 3] = ca * rIn;
    positions[innerIdx * 3 + 1] = sa * rIn;
    positions[innerIdx * 3 + 2] = zCurve * 0.3;

    positions[outerIdx * 3] = ca * rOut;
    positions[outerIdx * 3 + 1] = sa * rOut;
    positions[outerIdx * 3 + 2] = zCurve;

    uvs[innerIdx * 2] = t;
    uvs[innerIdx * 2 + 1] = 0;

    uvs[outerIdx * 2] = t;
    uvs[outerIdx * 2 + 1] = 1;

    if (i < segments) {
      const a = innerIdx;
      const b = outerIdx;
      const c = innerIdx + 2;
      const d = outerIdx + 2;
      indices.push(a, b, c, b, d, c);
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface SwordRigUnit {
  pivot: THREE.Group;
  restPos: THREE.Vector3;
  tipMarker: THREE.Object3D;
  mat: THREE.MeshPhysicalMaterial;
  bladeLine: THREE.Line;
  bladeLinePos: Float32Array;
  bladeLineMat: THREE.LineBasicMaterial;
  bladeLineB?: THREE.Line;
  bladeLineBPos?: Float32Array;
  bladeLineBMat?: THREE.LineBasicMaterial;
  glowHaloMesh?: THREE.Mesh;
  glowHaloMat?: THREE.MeshBasicMaterial;
  basePtLocal: THREE.Vector3;
  tipPtLocal: THREE.Vector3;
  bladeDirPerp: THREE.Vector3;
}

interface PsisArmRig {
  shoulderBase: THREE.Vector3;
  upperLen: number;
  foreLen: number;
  shoulderCuff: THREE.Group;
  upperArmPivot: THREE.Group;
  elbowBall: THREE.Mesh;
  forearmPivot: THREE.Group;
  wristAttachOffset: THREE.Vector3;
}

/**
 * Generates a subdivided plane smoothly inflated into a 3D spherical dome / relief
 * so the exact character artwork catches genuine 3D highlights and profile volume.
 */
function createBulgedPlaneGeometry(
  w: number,
  h: number,
  segsX: number,
  segsY: number,
  maxBulge: number,
  centerBiasX = 0,
  centerBiasY = 0
): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(w, h, segsX, segsY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const nx = (pos.getX(i) / (w * 0.5)) - centerBiasX;
    const ny = (pos.getY(i) / (h * 0.5)) - centerBiasY;
    const r2 = nx * nx + ny * ny;
    if (r2 < 1.0) {
      // Smooth spherical dome curve
      const z = Math.sqrt(1 - r2) * maxBulge;
      pos.setZ(i, z);
    } else {
      pos.setZ(i, 0);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function createFighterRig(config: FighterConfig, _maxAnisotropy = 4): FighterRig {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  let currentAsset: CharacterArtAsset | null = null;

  // 1. Contact shadow grounded flush on pitch turf
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(3.9, 3.9);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  root.add(shadowPlane);
  disposables.push(shadowTex, shadowGeo, shadowMat);

  // 2. Rotating elemental rune disc on ground
  const runeTex = createRuneRingTexture(config.primaryHex);
  const runeGeo = new THREE.PlaneGeometry(3.85, 3.85);
  const runeMat = new THREE.MeshBasicMaterial({
    map: runeTex,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const runeRing = new THREE.Mesh(runeGeo, runeMat);
  runeRing.rotation.x = -Math.PI / 2;
  runeRing.position.y = 0.04;
  root.add(runeRing);
  disposables.push(runeTex, runeGeo, runeMat);

  // 3. Target lock reticle ring
  const reticleGeo = new THREE.RingGeometry(1.9, 2.12, 44);
  const reticleMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const targetReticle = new THREE.Mesh(reticleGeo, reticleMat);
  targetReticle.rotation.x = -Math.PI / 2;
  targetReticle.position.y = 0.06;
  root.add(targetReticle);
  disposables.push(reticleGeo, reticleMat);

  // 4. Layered beveled metallic pedestal plinth
  const baseGeo = new THREE.CylinderGeometry(1.24, 1.48, 0.22, 32);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.26,
    metalness: 0.86,
  });
  const basePlinth = new THREE.Mesh(baseGeo, baseMat);
  basePlinth.position.y = 0.11;
  basePlinth.castShadow = true;
  basePlinth.receiveShadow = true;
  root.add(basePlinth);

  const plinthTrimGeo = new THREE.TorusGeometry(1.26, 0.06, 10, 40);
  const plinthTrimMat = new THREE.MeshStandardMaterial({
    color: config.primaryColor,
    emissive: config.primaryColor,
    emissiveIntensity: 1.05,
    roughness: 0.18,
    metalness: 0.88,
  });
  const plinthTrim = new THREE.Mesh(plinthTrimGeo, plinthTrimMat);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.22;
  root.add(plinthTrim);
  disposables.push(baseGeo, baseMat, plinthTrimGeo, plinthTrimMat);

  // 5. Sculpted 3D Relief Body Group (exact artwork inflated into 3D dome + depth stack!)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.22;
  root.add(bodyGroup);

  const artContainer = new THREE.Group();
  bodyGroup.add(artContainer);

  // Front exact-artwork material (uses MeshPhysicalMaterial with gentle clearcoat + emissive self-lit
  // blend so colors stay 100% faithful to the attached PNG while still catching real 3D specular highlights!)
  const frontMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.42,
    metalness: config.id === 'persib' ? 0.22 : 0.04,
    clearcoat: 0.48,
    clearcoatRoughness: 0.22,
    emissive: 0xffffff,
    emissiveIntensity: 0.38,
    side: THREE.FrontSide,
  });

  // Solid dimensional depth shell materials (layered rounded club-colored body thickness!)
  const depthLayerColor =
    config.id === 'borneo'
      ? 0xb44009
      : config.id === 'persib'
      ? 0x172554
      : config.id === 'psis'
      ? 0x78350f
      : config.id === 'barito'
      ? 0xa16207
      : config.id === 'persija'
      ? 0x881337
      : config.secondaryColor;
  const depthMatMid = new THREE.MeshStandardMaterial({
    color: depthLayerColor,
    roughness: 0.38,
    metalness: config.id === 'persib' ? 0.6 : 0.12,
    transparent: true,
    alphaTest: 0.16,
    side: THREE.DoubleSide,
  });
  const depthMatRim = new THREE.MeshStandardMaterial({
    color: config.primaryColor,
    emissive: config.primaryColor,
    emissiveIntensity: 0.28,
    roughness: 0.3,
    metalness: 0.45,
    transparent: true,
    alphaTest: 0.16,
    side: THREE.DoubleSide,
  });
  disposables.push(frontMat, depthMatMid, depthMatRim);

  let frontMesh: THREE.Mesh | null = null;
  let depthMeshes: THREE.Mesh[] = [];
  let backDomeMesh: THREE.Mesh | null = null;

  // Articulated Dual-Katana container & 3D slash ribbon VFX (Persib Bandung & PSIS Semarang)
  let leftSwordUnit: SwordRigUnit | null = null;
  let rightSwordUnit: SwordRigUnit | null = null;
  let psisSwordUnit: SwordRigUnit | null = null;
  let psisArmRig: PsisArmRig | null = null;
  const swordDisposables: Array<{ dispose: () => void }> = [];

  const slashGroup = new THREE.Group();
  slashGroup.position.set(
    config.id === 'persib' ? 0.62 : 0,
    config.id === 'psis' || config.id === 'barito' ? 1.25 : 1.38,
    0.56
  );
  bodyGroup.add(slashGroup);

  const slashTex = createSlashTrailTexture();
  const slashGeoPrimary = createSlashRibbonGeometry(1.15, 2.95, Math.PI * 1.15, 28);
  const slashMatRight = new THREE.MeshBasicMaterial({
    map: slashTex,
    color: config.id === 'barito' ? 0xfacc15 : config.id === 'psis' ? 0xf59e0b : 0x38bdf8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slashMatLeft = new THREE.MeshBasicMaterial({
    map: slashTex,
    color: config.id === 'barito' ? 0xf59e0b : config.id === 'psis' ? 0x3b82f6 : 0x67e8f9,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slashMatCore = new THREE.MeshBasicMaterial({
    map: slashTex,
    color: config.id === 'barito' ? 0xfef9c3 : config.id === 'psis' ? 0xfde68a : 0xe0f2fe,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const rightSlashArc = new THREE.Mesh(slashGeoPrimary, slashMatRight);
  const leftSlashArc = new THREE.Mesh(slashGeoPrimary, slashMatLeft);
  const crossSlashArcA = new THREE.Mesh(slashGeoPrimary, slashMatCore);
  const crossSlashArcB = new THREE.Mesh(slashGeoPrimary, slashMatCore);
  rightSlashArc.visible = false;
  leftSlashArc.visible = false;
  crossSlashArcA.visible = false;
  crossSlashArcB.visible = false;
  rightSlashArc.renderOrder = 6;
  leftSlashArc.renderOrder = 6;
  crossSlashArcA.renderOrder = 7;
  crossSlashArcB.renderOrder = 7;
  slashGroup.add(rightSlashArc, leftSlashArc, crossSlashArcA, crossSlashArcB);
  disposables.push(
    slashTex,
    slashGeoPrimary,
    slashMatRight,
    slashMatLeft,
    slashMatCore
  );

  // Guard / Ultimate electric arc bridge connecting the two katanas
  const bridgeSegs = 12;
  const bridgePositions = new Float32Array((bridgeSegs + 1) * 3);
  const bridgeGeo = new THREE.BufferGeometry();
  bridgeGeo.setAttribute('position', new THREE.BufferAttribute(bridgePositions, 3));
  const bridgeMat = new THREE.LineBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });
  const swordBridgeArc = new THREE.Line(bridgeGeo, bridgeMat);
  swordBridgeArc.visible = false;
  bodyGroup.add(swordBridgeArc);
  disposables.push(bridgeGeo, bridgeMat);

  // Pre-allocated scratch vectors for live lightning, sword tip lookups & 2-bone arm IK
  const _tipL = new THREE.Vector3();
  const _tipR = new THREE.Vector3();
  const _upAxis = new THREE.Vector3(0, 1, 0);
  const _ikShoulder = new THREE.Vector3();
  const _ikWrist = new THREE.Vector3();
  const _ikDir = new THREE.Vector3();
  const _ikPole = new THREE.Vector3();
  const _ikBend = new THREE.Vector3();
  const _ikElbow = new THREE.Vector3();
  const _ikSeg = new THREE.Vector3();
  const _wristLocalOff = new THREE.Vector3();

  // Center spherical core volume hidden softly behind the artwork so side views feel genuinely spherical!
  const backCoreGeo = new THREE.SphereGeometry(1.06, 28, 22, 0, Math.PI * 2, 0, Math.PI);
  const backCoreMat = new THREE.MeshPhysicalMaterial({
    color:
      config.id === 'borneo'
        ? 0xd9560b
        : config.id === 'persib'
        ? 0x1e3a8a
        : config.id === 'psis'
        ? 0x1e3a8a
        : config.id === 'barito'
        ? 0xeab308
        : config.id === 'persija'
        ? 0xa81c22
        : config.primaryColor,
    roughness: 0.28,
    metalness: config.id === 'persib' ? 0.58 : config.id === 'barito' ? 0.42 : config.id === 'psis' ? 0.22 : 0.14,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
  });
  backDomeMesh = new THREE.Mesh(backCoreGeo, backCoreMat);
  backDomeMesh.scale.set(config.id === 'persib' ? 0.96 : 1.0, 0.94, 0.68);
  backDomeMesh.position.set(
    config.id === 'persib' ? 0.42 : config.id === 'persija' ? 0.1 : config.id === 'borneo' ? 0.12 : 0.0,
    config.id === 'borneo' ? 1.15 : config.id === 'persib' ? 1.12 : 1.24,
    -0.5
  );
  backDomeMesh.castShadow = true;
  backDomeMesh.receiveShadow = true;
  bodyGroup.add(backDomeMesh);
  disposables.push(backCoreGeo, backCoreMat);

  // 6. Signature Orbiting 3D Elemental Props around each fighter
  const orbitGroup = new THREE.Group();
  orbitGroup.position.y = 1.42;
  root.add(orbitGroup);
  const animatedFlames: THREE.Mesh[] = [];

  if (config.element === 'api') {
    const shardGeo = new THREE.OctahedronGeometry(0.2, 0);
    const shardMat = new THREE.MeshStandardMaterial({
      color: config.accentColor,
      emissive: config.primaryColor,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    });
    const flameConeGeo = new THREE.ConeGeometry(0.22, 0.85, 8);
    const flameConeMat = new THREE.MeshBasicMaterial({
      color: config.primaryColor,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(shardGeo, shardMat, flameConeGeo, flameConeMat);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const shard = new THREE.Mesh(shardGeo, shardMat);
      shard.position.set(Math.cos(a) * 1.85, Math.sin(a * 2) * 0.38, Math.sin(a) * 1.85);
      orbitGroup.add(shard);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const flame = new THREE.Mesh(flameConeGeo, flameConeMat);
      flame.position.set(Math.cos(a) * 1.42, 0.56, Math.sin(a) * 1.42);
      root.add(flame);
      animatedFlames.push(flame);
    }
  } else if (config.element === 'petir') {
    const arcGeo = new THREE.TorusGeometry(2.05, 0.04, 6, 44);
    const arcMat = new THREE.MeshBasicMaterial({
      color: config.primaryColor,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
    });
    const arc = new THREE.Mesh(arcGeo, arcMat);
    arc.rotation.x = Math.PI * 0.44;
    arc.rotation.z = 0.24;
    orbitGroup.add(arc);

    const sparkGeo = new THREE.OctahedronGeometry(0.18, 0);
    const sparkMat = new THREE.MeshBasicMaterial({ color: config.accentColor });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const sp = new THREE.Mesh(sparkGeo, sparkMat);
      sp.position.set(Math.cos(a) * 2.05, Math.sin(a * 2) * 0.42, Math.sin(a) * 2.05);
      orbitGroup.add(sp);
    }
    disposables.push(arcGeo, arcMat, sparkGeo, sparkMat);
  } else if (config.element === 'tanah') {
    const batikRingGeo = new THREE.TorusGeometry(1.88, 0.048, 8, 44);
    const batikRingMat = new THREE.MeshStandardMaterial({
      color: config.accentColor,
      emissive: config.primaryColor,
      emissiveIntensity: 0.78,
      roughness: 0.24,
      metalness: 0.78,
      transparent: true,
      opacity: 0.78,
    });
    const batikRing = new THREE.Mesh(batikRingGeo, batikRingMat);
    batikRing.rotation.x = Math.PI * 0.42;
    batikRing.rotation.y = 0.22;
    orbitGroup.add(batikRing);

    const stoneGeo = new THREE.OctahedronGeometry(0.24, 0);
    const stoneMat = new THREE.MeshStandardMaterial({
      color: config.primaryColor,
      emissive: config.secondaryColor,
      emissiveIntensity: 0.65,
      roughness: 0.34,
      metalness: 0.72,
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: config.accentColor,
      emissive: config.primaryColor,
      emissiveIntensity: 0.95,
      roughness: 0.2,
      metalness: 0.65,
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const stone = new THREE.Mesh(stoneGeo, i % 2 === 0 ? stoneMat : gemMat);
      stone.scale.set(0.85, 1.35, 0.7);
      stone.position.set(Math.cos(a) * 1.9, Math.sin(a * 2) * 0.34, Math.sin(a) * 1.9);
      stone.rotation.set(0.25, a, 0.18);
      orbitGroup.add(stone);
    }
    disposables.push(batikRingGeo, batikRingMat, stoneGeo, stoneMat, gemMat);
  } else if (config.element === 'cahaya') {
    const crownRingGeo = new THREE.TorusGeometry(2.02, 0.052, 8, 48);
    const crownRingMat = new THREE.MeshStandardMaterial({
      color: config.accentColor,
      emissive: config.primaryColor,
      emissiveIntensity: 1.25,
      roughness: 0.18,
      metalness: 0.88,
      transparent: true,
      opacity: 0.88,
    });
    const crownRing = new THREE.Mesh(crownRingGeo, crownRingMat);
    crownRing.rotation.x = Math.PI * 0.42;
    crownRing.rotation.z = -0.22;
    orbitGroup.add(crownRing);

    const sunRingGeo = new THREE.TorusGeometry(1.75, 0.028, 6, 40);
    const sunRingMat = new THREE.MeshBasicMaterial({
      color: config.accentColor,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
    });
    const sunRing = new THREE.Mesh(sunRingGeo, sunRingMat);
    sunRing.rotation.x = -Math.PI * 0.36;
    orbitGroup.add(sunRing);

    const boltShardGeo = new THREE.OctahedronGeometry(0.24, 0);
    const boltShardMat = new THREE.MeshStandardMaterial({
      color: config.accentColor,
      emissive: config.primaryColor,
      emissiveIntensity: 1.45,
      roughness: 0.16,
      metalness: 0.85,
    });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const sh = new THREE.Mesh(boltShardGeo, boltShardMat);
      sh.scale.set(0.7, 1.55, 0.7);
      sh.position.set(Math.cos(a) * 2.0, Math.sin(a * 2) * 0.4, Math.sin(a) * 2.0);
      sh.rotation.set(0.3, a, 0.25);
      orbitGroup.add(sh);
    }
    disposables.push(crownRingGeo, crownRingMat, sunRingGeo, sunRingMat, boltShardGeo, boltShardMat);
  } else {
    const ribbonGeo = new THREE.TorusGeometry(1.78, 0.042, 8, 42);
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: config.accentColor,
      emissive: config.primaryColor,
      emissiveIntensity: 0.9,
      roughness: 0.22,
      metalness: 0.65,
      transparent: true,
      opacity: 0.72,
    });
    const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbon.rotation.x = -Math.PI * 0.36;
    orbitGroup.add(ribbon);

    const orbPetalGeo = new THREE.OctahedronGeometry(0.22, 0);
    const orbPetalMat = new THREE.MeshStandardMaterial({
      color: config.accentColor,
      emissive: config.primaryColor,
      emissiveIntensity: 1.0,
      roughness: 0.3,
    });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const op = new THREE.Mesh(orbPetalGeo, orbPetalMat);
      op.scale.set(1.4, 0.32, 0.85);
      op.position.set(Math.cos(a) * 1.76, Math.sin(a * 2) * 0.36, Math.sin(a) * 1.76);
      orbitGroup.add(op);
    }
    disposables.push(ribbonGeo, ribbonMat, orbPetalGeo, orbPetalMat);
  }

  // 7. Translucent Elemental Guard Shield Dome
  const shieldGeo = new THREE.SphereGeometry(2.15, 28, 20);
  const shieldMat = new THREE.MeshPhysicalMaterial({
    color: config.accentColor,
    emissive: config.primaryColor,
    emissiveIntensity: 0.6,
    roughness: 0.08,
    metalness: 0.12,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const guardShield = new THREE.Mesh(shieldGeo, shieldMat);
  guardShield.position.y = 1.5;
  guardShield.renderOrder = 5;
  root.add(guardShield);
  disposables.push(shieldGeo, shieldMat);

  // 8. Fighter Accent PointLight
  const pointLight = new THREE.PointLight(config.primaryColor, 7.5, 11.0, 1.7);
  pointLight.position.set(0, 1.8, 1.3);
  root.add(pointLight);

  // Bind exact character asset onto sculpted 3D relief dome + stacked thickness shell
  const setAsset = (asset: CharacterArtAsset) => {
    currentAsset = asset;
    // Clear previous sword units & PSIS arm rig if replaced
    leftSwordUnit = null;
    rightSwordUnit = null;
    psisSwordUnit = null;
    psisArmRig = null;
    while (swordDisposables.length > 0) {
      swordDisposables.pop()?.dispose();
    }

    // Clear previous geometry if replaced
    while (artContainer.children.length > 0) {
      const child = artContainer.children[0];
      artContainer.remove(child);
      if ((child as THREE.Mesh).geometry) {
        (child as THREE.Mesh).geometry.dispose();
      }
    }
    depthMeshes = [];

    frontMat.map = asset.texture;
    frontMat.emissiveMap = asset.texture;
    frontMat.needsUpdate = true;

    depthMatMid.map = asset.texture;
    depthMatMid.needsUpdate = true;
    depthMatRim.map = asset.texture;
    depthMatRim.needsUpdate = true;

    // Fit hero silhouettes gracefully so all 5 clubs look towering & balanced
    const maxHeight =
      config.id === 'persib'
        ? 2.85
        : config.id === 'borneo'
        ? 3.05
        : config.id === 'barito'
        ? 3.05
        : config.id === 'psis'
        ? 2.88
        : 2.75;
    const maxWidth =
      config.id === 'persib'
        ? 4.85
        : config.id === 'barito'
        ? 3.45
        : config.id === 'psis'
        ? 3.35
        : 3.2;
    let w = maxHeight * asset.aspect;
    let h = maxHeight;
    if (w > maxWidth) {
      w = maxWidth;
      h = w / asset.aspect;
    }

    const biasX = config.id === 'persib' ? 0.25 : config.id === 'psis' || config.id === 'barito' ? 0.0 : 0.05;
    const biasY = config.id === 'borneo' ? -0.14 : config.id === 'persib' ? -0.1 : -0.06;
    const bulge = config.id === 'persib' ? 0.42 : 0.56;

    // 1. Primary sculpted front 3D relief mesh (exact original artwork untouched)
    const frontGeo = createBulgedPlaneGeometry(w, h, 36, 36, bulge, biasX, biasY);
    frontMesh = new THREE.Mesh(frontGeo, frontMat);
    frontMesh.position.set(0, h * 0.5, 0.04);
    frontMesh.castShadow = true;
    frontMesh.renderOrder = 2;
    artContainer.add(frontMesh);

    // 2. Layered extruded 3D thickness slices behind the artwork for chunky physical side depth!
    const sliceOffsets = [-0.07, -0.16, -0.26, -0.37, -0.49];
    sliceOffsets.forEach((zOff, idx) => {
      const sGeo = new THREE.PlaneGeometry(w, h, 1, 1);
      const sMat = idx === 0 ? depthMatRim : depthMatMid;
      const sm = new THREE.Mesh(sGeo, sMat);
      const shrink = 1 - idx * 0.015;
      sm.scale.setScalar(shrink);
      sm.position.set(0, h * 0.5, zOff);
      sm.castShadow = idx === 0;
      artContainer.add(sm);
      depthMeshes.push(sm);
    });

    // 3. Mount articulated exact weapon sword(s) anchored right at their real gold guards / handles
    const singleSwordAsset =
      config.id === 'psis'
        ? asset.psisSword
        : config.id === 'barito'
        ? asset.baritoSword
        : undefined;
    if ((config.id === 'persib' && asset.swords) || singleSwordAsset) {
      const isSingleSword = Boolean(singleSwordAsset);
      const isBarito = config.id === 'barito';
      const buildSwordUnit = (s: SwordLayerAsset, zPos: number): SwordRigUnit => {
        const pivot = new THREE.Group();
        const pivotX = (s.pivotU - 0.5) * w;
        const pivotY = h * (1 - s.pivotV);
        const restPos = new THREE.Vector3(pivotX, pivotY, zPos);
        pivot.position.copy(restPos);

        const sw = (s.maxXNorm - s.minXNorm) * w;
        const sh = (s.maxYNorm - s.minYNorm) * h;
        const relX = ((s.minXNorm + s.maxXNorm) * 0.5 - s.pivotU) * w;
        const relY = (s.pivotV - (s.minYNorm + s.maxYNorm) * 0.5) * h;

        const bladeGeo = new THREE.PlaneGeometry(sw, sh, 1, 1);
        const bladeMat = new THREE.MeshPhysicalMaterial({
          map: s.texture,
          emissiveMap: s.texture,
          emissive: isBarito ? 0xfacc15 : isSingleSword ? 0xfbbf24 : 0xbae6fd,
          emissiveIntensity: isBarito ? 0.62 : isSingleSword ? 0.34 : 0.52,
          color: 0xffffff,
          transparent: true,
          alphaTest: 0.08,
          roughness: isBarito ? 0.18 : isSingleSword ? 0.28 : 0.22,
          metalness: isBarito ? 0.62 : isSingleSword ? 0.38 : 0.55,
          clearcoat: 0.88,
          clearcoatRoughness: 0.16,
          side: THREE.DoubleSide,
        });
        const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
        bladeMesh.position.set(relX, relY, 0);
        bladeMesh.castShadow = true;
        bladeMesh.renderOrder = 4;
        pivot.add(bladeMesh);

        // Subtle rear metallic thickness duplicate so swords look chunky and 3D mid-swing
        const backMat = new THREE.MeshStandardMaterial({
          map: s.texture,
          color: isBarito ? 0xca8a04 : isSingleSword ? 0x92400e : 0x0ea5e9,
          emissive: isBarito ? 0xfacc15 : isSingleSword ? 0xd97706 : 0x0284c7,
          emissiveIntensity: isBarito ? 0.65 : isSingleSword ? 0.36 : 0.45,
          roughness: 0.28,
          metalness: isBarito ? 0.88 : isSingleSword ? 0.72 : 0.85,
          transparent: true,
          alphaTest: 0.12,
          side: THREE.DoubleSide,
        });
        const backSlice = new THREE.Mesh(bladeGeo, backMat);
        backSlice.position.set(relX, relY, -0.05);
        backSlice.renderOrder = 3;
        pivot.add(backSlice);

        // Exact blade tip marker in local pivot coords for live spark trails & arc bridge
        const tipLocalX = (s.tipUNorm - s.pivotU) * w;
        const tipLocalY = (s.pivotV - s.tipVNorm) * h;
        const tipMarker = new THREE.Object3D();
        tipMarker.position.set(tipLocalX, tipLocalY, 0.02);
        pivot.add(tipMarker);

        // Live crackling energy filament tracing from gold guard along carved blade to tip
        const lineSegs = 8;
        const bladeLinePos = new Float32Array((lineSegs + 1) * 3);
        const bladeLineGeo = new THREE.BufferGeometry();
        bladeLineGeo.setAttribute('position', new THREE.BufferAttribute(bladeLinePos, 3));
        const bladeLineMat = new THREE.LineBasicMaterial({
          color: isBarito ? 0xfef9c3 : isSingleSword ? 0xfde68a : 0xe0f2fe,
          transparent: true,
          opacity: isBarito ? 0.78 : isSingleSword ? 0.45 : 0.55,
          blending: THREE.AdditiveBlending,
        });
        const bladeLine = new THREE.Line(bladeLineGeo, bladeLineMat);
        bladeLine.renderOrder = 5;
        pivot.add(bladeLine);

        const basePtLocal = new THREE.Vector3(tipLocalX * 0.12, tipLocalY * 0.12, 0.04);
        const tipPtLocal = new THREE.Vector3(tipLocalX * 0.98, tipLocalY * 0.98, 0.04);
        const bladeDirPerp = new THREE.Vector3(-tipLocalY, tipLocalX, 0).normalize();

        // Exclusive Barito Putera extras: additive yellow-gold aura halo & twin braided lightning filament
        let bladeLineB: THREE.Line | undefined;
        let bladeLineBPos: Float32Array | undefined;
        let bladeLineBMat: THREE.LineBasicMaterial | undefined;
        let glowHaloMesh: THREE.Mesh | undefined;
        let glowHaloMat: THREE.MeshBasicMaterial | undefined;

        if (isBarito) {
          bladeLineBPos = new Float32Array((lineSegs + 1) * 3);
          const bladeLineBGeo = new THREE.BufferGeometry();
          bladeLineBGeo.setAttribute('position', new THREE.BufferAttribute(bladeLineBPos, 3));
          bladeLineBMat = new THREE.LineBasicMaterial({
            color: 0xfacc15,
            transparent: true,
            opacity: 0.92,
            blending: THREE.AdditiveBlending,
          });
          bladeLineB = new THREE.Line(bladeLineBGeo, bladeLineBMat);
          bladeLineB.renderOrder = 6;
          pivot.add(bladeLineB);

          const haloGeo = new THREE.PlaneGeometry(sw * 1.18, sh * 1.24, 1, 1);
          glowHaloMat = new THREE.MeshBasicMaterial({
            map: s.texture,
            color: 0xfde047,
            transparent: true,
            opacity: 0.42,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          glowHaloMesh = new THREE.Mesh(haloGeo, glowHaloMat);
          glowHaloMesh.position.set(relX, relY, 0.015);
          glowHaloMesh.renderOrder = 3;
          pivot.add(glowHaloMesh);
          swordDisposables.push(bladeLineBGeo, bladeLineBMat, haloGeo, glowHaloMat);
        }

        artContainer.add(pivot);
        swordDisposables.push(bladeGeo, bladeMat, backMat, bladeLineGeo, bladeLineMat);

        return {
          pivot,
          restPos,
          tipMarker,
          mat: bladeMat,
          bladeLine,
          bladeLinePos,
          bladeLineMat,
          bladeLineB,
          bladeLineBPos,
          bladeLineBMat,
          glowHaloMesh,
          glowHaloMat,
          basePtLocal,
          tipPtLocal,
          bladeDirPerp,
        };
      };

      if (config.id === 'persib' && asset.swords) {
        leftSwordUnit = buildSwordUnit(asset.swords.left, 0.28);
        rightSwordUnit = buildSwordUnit(asset.swords.right, 0.26);
      } else if (singleSwordAsset) {
        psisSwordUnit = buildSwordUnit(singleSwordAsset, 0.38);

        // Attach sculpted character-matched 3D hand directly inside psisSwordUnit.pivot
        // so the sword handle sits firmly locked between palm, thumb, and 4 curled fingers.
        const handMat = new THREE.MeshPhysicalMaterial({
          color: isBarito ? 0xfacc15 : 0xf4f6f9,
          roughness: 0.42,
          metalness: isBarito ? 0.14 : 0.04,
          clearcoat: 0.46,
          clearcoatRoughness: 0.24,
        });
        const batikTex = isBarito ? createDayakBracerTexture() : createBatikBracerTexture();
        const batikMat = new THREE.MeshStandardMaterial({
          map: batikTex,
          roughness: 0.66,
          metalness: isBarito ? 0.24 : 0.14,
        });
        const goldTrimMat = new THREE.MeshStandardMaterial({
          color: isBarito ? 0xfde047 : 0xeab308,
          emissive: isBarito ? 0xca8a04 : 0x92400e,
          emissiveIntensity: isBarito ? 0.36 : 0.24,
          roughness: 0.24,
          metalness: 0.88,
        });
        const darkSeamMat = new THREE.MeshStandardMaterial({
          color: 0x1f2937,
          roughness: 0.68,
          metalness: 0.12,
        });
        swordDisposables.push(batikTex, handMat, batikMat, goldTrimMat, darkSeamMat);

        const handVisual = new THREE.Group();
        handVisual.rotation.z = singleSwordAsset.angleRad;
        psisSwordUnit.pivot.add(handVisual);

        // Palm seated behind the wooden handle (z < 0) so the carved blade stays crisp in front
        const palmGeo = new THREE.SphereGeometry(0.145, 16, 12);
        const palmMesh = new THREE.Mesh(palmGeo, handMat);
        palmMesh.scale.set(1.22, 0.88, 0.68);
        palmMesh.position.set(0.0, -0.02, -0.075);
        palmMesh.castShadow = true;
        palmMesh.renderOrder = 4;
        handVisual.add(palmMesh);

        // Subtle dark knuckle crease line for definition
        const cuffRingGeo = new THREE.TorusGeometry(0.125, 0.022, 10, 22);
        const wristCollar = new THREE.Mesh(cuffRingGeo, goldTrimMat);
        wristCollar.rotation.x = Math.PI * 0.5;
        wristCollar.position.set(-0.02, -0.145, -0.04);
        wristCollar.renderOrder = 5;
        handVisual.add(wristCollar);

        // 4 articulated curled fingers wrapping tightly over top & front of the wooden handle
        const fingerSegGeo = new THREE.CapsuleGeometry(0.033, 0.105, 6, 10);
        const tipGeo = new THREE.SphereGeometry(0.035, 10, 8);
        const fingerXs = [-0.098, -0.033, 0.033, 0.098];
        for (let i = 0; i < fingerXs.length; i++) {
          const fx = fingerXs[i];
          const sizeScale = i === 0 || i === 3 ? 0.92 : 1.04;

          // Upper bridge wrapping across top edge of wooden handle
          const topBridge = new THREE.Mesh(fingerSegGeo, handMat);
          topBridge.rotation.x = Math.PI * 0.5;
          topBridge.scale.setScalar(sizeScale);
          topBridge.position.set(fx, 0.092, -0.01);
          topBridge.renderOrder = 5;
          handVisual.add(topBridge);

          // Front curled phalanx hugging the front of the carved wooden handle
          const frontCurl = new THREE.Mesh(fingerSegGeo, handMat);
          frontCurl.scale.set(sizeScale, sizeScale * 0.94, sizeScale);
          frontCurl.position.set(fx, 0.022, 0.068);
          frontCurl.rotation.x = 0.24;
          frontCurl.renderOrder = 5;
          handVisual.add(frontCurl);

          // Subtle knuckle seam ring
          const knuckle = new THREE.Mesh(tipGeo, handMat);
          knuckle.scale.setScalar(sizeScale * 1.02);
          knuckle.position.set(fx, 0.088, 0.05);
          knuckle.renderOrder = 5;
          handVisual.add(knuckle);
        }

        // Opposing curled thumb locking against the front-lower side right behind the gold crossguard
        const thumbMesh = new THREE.Mesh(fingerSegGeo, handMat);
        thumbMesh.rotation.z = -1.2;
        thumbMesh.rotation.y = -0.35;
        thumbMesh.scale.set(1.06, 1.02, 1.04);
        thumbMesh.position.set(0.035, -0.065, 0.078);
        thumbMesh.renderOrder = 5;
        handVisual.add(thumbMesh);

        // Dark leather grip band pad inside the hand seam for visual weight
        const seamGeo = new THREE.BoxGeometry(0.24, 0.04, 0.08);
        const seamPad = new THREE.Mesh(seamGeo, darkSeamMat);
        seamPad.position.set(0, 0.052, -0.02);
        handVisual.add(seamPad);

        // Articulated 2-bone arm (shoulder -> upperArm -> elbow -> batik forearm bracer -> wrist)
        const upperLen = 0.86;
        const foreLen = 0.90;
        const shoulderBase = new THREE.Vector3(-1.04, 1.02, 0.08);

        // Batik shoulder sleeve cuff anchored smoothly on PSIS's left flank
        const shoulderCuff = new THREE.Group();
        shoulderCuff.position.copy(shoulderBase);
        const shoulderCapGeo = new THREE.SphereGeometry(0.205, 16, 12);
        const shoulderCap = new THREE.Mesh(shoulderCapGeo, batikMat);
        shoulderCap.scale.set(0.95, 1.0, 0.92);
        shoulderCap.castShadow = true;
        shoulderCap.renderOrder = 3;
        shoulderCuff.add(shoulderCap);
        const shoulderRimGeo = new THREE.TorusGeometry(0.185, 0.028, 10, 22);
        const shoulderRim = new THREE.Mesh(shoulderRimGeo, goldTrimMat);
        shoulderRim.rotation.y = Math.PI * 0.5;
        shoulderRim.position.x = -0.06;
        shoulderCuff.add(shoulderRim);
        artContainer.add(shoulderCuff);

        // Upper arm segment oriented +Y along shoulder -> elbow
        const upperArmPivot = new THREE.Group();
        const upperArmGeo = new THREE.CylinderGeometry(0.118, 0.145, upperLen, 16);
        const upperArmMesh = new THREE.Mesh(upperArmGeo, handMat);
        upperArmMesh.position.y = upperLen * 0.5;
        upperArmMesh.castShadow = true;
        upperArmMesh.renderOrder = 3;
        upperArmPivot.add(upperArmMesh);
        const bicepBandGeo = new THREE.CylinderGeometry(0.146, 0.15, 0.14, 16);
        const bicepBand = new THREE.Mesh(bicepBandGeo, batikMat);
        bicepBand.position.y = upperLen * 0.28;
        upperArmPivot.add(bicepBand);
        artContainer.add(upperArmPivot);

        // Smooth elbow joint sphere
        const elbowGeo = new THREE.SphereGeometry(0.128, 14, 12);
        const elbowBall = new THREE.Mesh(elbowGeo, handMat);
        elbowBall.castShadow = true;
        elbowBall.renderOrder = 3;
        artContainer.add(elbowBall);

        // Forearm segment with authentic Javanese batik parang bracer + twin antique gold cuffs
        const forearmPivot = new THREE.Group();
        const foreCoreGeo = new THREE.CylinderGeometry(0.104, 0.122, foreLen, 16);
        const foreCore = new THREE.Mesh(foreCoreGeo, handMat);
        foreCore.position.y = foreLen * 0.5;
        foreCore.castShadow = true;
        foreCore.renderOrder = 4;
        forearmPivot.add(foreCore);

        const bracerGeo = new THREE.CylinderGeometry(0.132, 0.146, foreLen * 0.68, 18);
        const bracer = new THREE.Mesh(bracerGeo, batikMat);
        bracer.position.y = foreLen * 0.56;
        bracer.castShadow = true;
        bracer.renderOrder = 4;
        forearmPivot.add(bracer);

        const bracerRingGeo = new THREE.TorusGeometry(0.138, 0.022, 8, 22);
        const ringA = new THREE.Mesh(bracerRingGeo, goldTrimMat);
        ringA.rotation.x = Math.PI * 0.5;
        ringA.position.y = foreLen * 0.24;
        const ringB = new THREE.Mesh(bracerRingGeo, goldTrimMat);
        ringB.rotation.x = Math.PI * 0.5;
        ringB.position.y = foreLen * 0.88;
        ringB.scale.setScalar(0.92);
        forearmPivot.add(ringA, ringB);
        artContainer.add(forearmPivot);

        // Wrist join point pre-rotated by sword handle angle so forearm meets the exact gold wrist collar
        const wristAttachOffset = new THREE.Vector3(-0.02, -0.145, -0.04).applyAxisAngle(
          new THREE.Vector3(0, 0, 1),
          singleSwordAsset.angleRad
        );

        psisArmRig = {
          shoulderBase,
          upperLen,
          foreLen,
          shoulderCuff,
          upperArmPivot,
          elbowBall,
          forearmPivot,
          wristAttachOffset,
        };

        swordDisposables.push(
          palmGeo,
          cuffRingGeo,
          fingerSegGeo,
          tipGeo,
          seamGeo,
          shoulderCapGeo,
          shoulderRimGeo,
          upperArmGeo,
          bicepBandGeo,
          elbowGeo,
          foreCoreGeo,
          bracerGeo,
          bracerRingGeo
        );
      }
    }
  };

  let readyHop = 0;
  let saluteAnim = 0;

  const triggerBlinkNow = () => {
    readyHop = 1.0;
    saluteAnim = 1.0;
  };

  const getSwordTipWorldPositions = (leftOut: THREE.Vector3, rightOut: THREE.Vector3): boolean => {
    if (leftSwordUnit && rightSwordUnit) {
      leftSwordUnit.tipMarker.getWorldPosition(leftOut);
      rightSwordUnit.tipMarker.getWorldPosition(rightOut);
      return true;
    }
    if (psisSwordUnit) {
      psisSwordUnit.tipMarker.getWorldPosition(leftOut);
      rightOut.copy(leftOut);
      return true;
    }
    return false;
  };

  const baseWhite = new THREE.Color(0xffffff);
  const hitTint = new THREE.Color(0xff9999);
  const dashTint = new THREE.Color(config.accentColor);

  const updateSwordBolt = (unit: SwordRigUnit, elapsed: number, intensity: number, seedOffset: number) => {
    const pos = unit.bladeLinePos;
    const segs = pos.length / 3 - 1;
    const amp = 0.03 + intensity * 0.14;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const bx = THREE.MathUtils.lerp(unit.basePtLocal.x, unit.tipPtLocal.x, t);
      const by = THREE.MathUtils.lerp(unit.basePtLocal.y, unit.tipPtLocal.y, t);
      const env = Math.sin(t * Math.PI);
      const jitter =
        i === 0 || i === segs
          ? 0
          : (Math.sin(elapsed * 42 + i * 3.1 + seedOffset) * 0.6 +
              Math.cos(elapsed * 67 + i * 5.7 + seedOffset) * 0.4) *
            amp *
            env;
      pos[i * 3] = bx + unit.bladeDirPerp.x * jitter;
      pos[i * 3 + 1] = by + unit.bladeDirPerp.y * jitter;
      pos[i * 3 + 2] = 0.05 + Math.sin(elapsed * 30 + i * 2.2) * 0.025 * env;
    }
    (unit.bladeLine.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    unit.bladeLineMat.opacity = Math.min(1, 0.28 + intensity * 0.72 + Math.sin(elapsed * 28 + seedOffset) * 0.12);

    // Secondary braided golden lightning arc & soft yellow aura halo for Barito Putera
    if (unit.bladeLineB && unit.bladeLineBPos && unit.bladeLineBMat) {
      const bpos = unit.bladeLineBPos;
      const ampB = 0.055 + intensity * 0.21;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const bx = THREE.MathUtils.lerp(unit.basePtLocal.x, unit.tipPtLocal.x, t);
        const by = THREE.MathUtils.lerp(unit.basePtLocal.y, unit.tipPtLocal.y, t);
        const env = Math.sin(t * Math.PI);
        const jitter =
          i === 0 || i === segs
            ? 0
            : (Math.cos(elapsed * 52 + i * 3.7 + seedOffset * 1.9) * 0.55 -
                Math.sin(elapsed * 73 + i * 4.9 + seedOffset) * 0.45) *
              ampB *
              env;
        bpos[i * 3] = bx + unit.bladeDirPerp.x * jitter;
        bpos[i * 3 + 1] = by + unit.bladeDirPerp.y * jitter;
        bpos[i * 3 + 2] = 0.065 + Math.cos(elapsed * 36 + i * 2.9) * 0.03 * env;
      }
      (unit.bladeLineB.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      unit.bladeLineBMat.opacity = Math.min(1, 0.48 + intensity * 0.52 + Math.cos(elapsed * 34 + seedOffset) * 0.14);
    }
    if (unit.glowHaloMesh && unit.glowHaloMat) {
      const pulse = 1 + Math.sin(elapsed * 6.5 + seedOffset) * 0.06 + intensity * 0.12;
      unit.glowHaloMesh.scale.set(pulse, pulse, 1);
      unit.glowHaloMat.opacity = Math.min(0.92, 0.28 + intensity * 0.44 + Math.sin(elapsed * 9.5) * 0.08);
    }
  };

  const updateVisuals = (
    elapsed: number,
    dt: number,
    opts: {
      isGuarding: boolean;
      hitFlash: number;
      isTargeted: boolean;
      moveSpeedRatio: number;
      energyRatio: number;
      koProgress: number;
      isDashing: boolean;
      attackAnim: number;
      attackStep: number;
      ultimateAnim: number;
    }
  ) => {
    // Subtle grounded breathing + snappy athletic hop on select
    if (readyHop > 0) readyHop = Math.max(0, readyHop - dt * 3.8);
    if (saluteAnim > 0) saluteAnim = Math.max(0, saluteAnim - dt * 1.9);
    const hopOffset = Math.sin(readyHop * Math.PI) * 0.28;
    const bob = Math.sin(elapsed * 3.2) * (0.045 + opts.moveSpeedRatio * 0.035);
    bodyGroup.position.y = 0.22 + bob + hopOffset;

    const swing = Math.sin(opts.attackAnim * Math.PI);
    const breathe = 1 + Math.sin(elapsed * 3.2) * 0.014 + swing * 0.06 + opts.ultimateAnim * 0.04;
    bodyGroup.scale.set(
      1 / Math.sqrt(breathe),
      breathe * (1 - opts.koProgress * 0.52),
      1 + swing * 0.1
    );

    // Subtle forward lunge tilt during attacks
    artContainer.position.z = swing * 0.48 + opts.ultimateAnim * 0.3;
    artContainer.rotation.x = swing * 0.12;

    // Articulated Dual-Katana Choreography for Persib Bandung
    if (leftSwordUnit && rightSwordUnit) {
      const lu = leftSwordUnit;
      const ru = rightSwordUnit;
      // attackAnim goes 1 -> 0 over attack duration; p goes 0 -> 1
      const atkP = opts.attackAnim > 0.001 ? 1 - opts.attackAnim : -1;
      const ultP = opts.ultimateAnim > 0.001 ? 1 - opts.ultimateAnim : -1;

      // Default idle floating katana poise (subtly breathing counter-phase)
      let lPx = lu.restPos.x;
      let lPy = lu.restPos.y + Math.sin(elapsed * 3.8 + 0.4) * 0.07;
      let lPz = lu.restPos.z;
      let lRx = 0;
      let lRy = Math.sin(elapsed * 2.1) * 0.06;
      let lRz = Math.sin(elapsed * 2.8) * 0.05;

      let rPx = ru.restPos.x;
      let rPy = ru.restPos.y + Math.sin(elapsed * 3.8 + 1.9) * 0.07;
      let rPz = ru.restPos.z;
      let rRx = 0;
      let rRy = Math.sin(elapsed * 2.1 + Math.PI) * 0.06;
      let rRz = Math.sin(elapsed * 2.8 + Math.PI) * 0.05;

      let lEmissive = 0.48 + opts.energyRatio * 0.36;
      let rEmissive = 0.48 + opts.energyRatio * 0.36;
      let lBoltInt = opts.energyRatio * 0.55;
      let rBoltInt = opts.energyRatio * 0.55;
      let showBridge = false;

      // Reset slash arcs
      rightSlashArc.visible = false;
      leftSlashArc.visible = false;
      crossSlashArcA.visible = false;
      crossSlashArcB.visible = false;
      slashMatRight.opacity = 0;
      slashMatLeft.opacity = 0;
      slashMatCore.opacity = 0;

      // KO droop
      if (opts.koProgress > 0) {
        lRz = 0.95 * opts.koProgress;
        rRz = -0.95 * opts.koProgress;
        lPy -= opts.koProgress * 0.5;
        rPy -= opts.koProgress * 0.5;
        lEmissive = 0.1 * (1 - opts.koProgress);
        rEmissive = 0.1 * (1 - opts.koProgress);
        lBoltInt = 0;
        rBoltInt = 0;
      } else if (ultP >= 0) {
        // MAUNG THUNDER STRIKE:
        // 0.00..0.34: Float both swords high skyward charged with crackling twin bolts
        // 0.34..0.62: Violent downward crossing twin X-slash cleave across center
        // 0.62..1.00: Dramatic held cross follow-through + spring back
        if (ultP < 0.34) {
          const e = THREE.MathUtils.smoothstep(ultP / 0.34, 0, 1);
          lPx += -0.65 * e;
          lPy += 1.05 * e;
          lPz += 0.38 * e;
          lRz = -0.55 * e;
          lRx = -0.25 * e;

          rPx += 0.65 * e;
          rPy += 1.15 * e;
          rPz += 0.38 * e;
          rRz = 0.55 * e;
          rRx = -0.25 * e;
          showBridge = true;
          lEmissive = 1.45;
          rEmissive = 1.45;
          lBoltInt = 1.2;
          rBoltInt = 1.2;
        } else if (ultP < 0.66) {
          const s = THREE.MathUtils.clamp((ultP - 0.34) / 0.24, 0, 1);
          const slashCurve = 1 - Math.pow(1 - s, 3);
          lPx += THREE.MathUtils.lerp(-0.65, 1.35, slashCurve);
          lPy += THREE.MathUtils.lerp(1.05, -0.35, slashCurve);
          lPz += 0.72;
          lRz = THREE.MathUtils.lerp(-0.55, -2.45, slashCurve);
          lRy = -0.32 * slashCurve;

          rPx += THREE.MathUtils.lerp(0.65, -1.65, slashCurve);
          rPy += THREE.MathUtils.lerp(1.15, -0.35, slashCurve);
          rPz += 0.78;
          rRz = THREE.MathUtils.lerp(0.55, 2.35, slashCurve);
          rRy = 0.32 * slashCurve;

          const arcFade = Math.sin(s * Math.PI);
          crossSlashArcA.visible = true;
          crossSlashArcB.visible = true;
          crossSlashArcA.position.set(0.15, 0.05, 0.38);
          crossSlashArcA.rotation.set(0.22, -0.18, -0.65 - slashCurve * 1.4);
          crossSlashArcA.scale.setScalar(1.0 + slashCurve * 0.75);
          crossSlashArcB.position.set(-0.05, 0.05, 0.44);
          crossSlashArcB.rotation.set(-0.22, 0.18, 0.65 + slashCurve * 1.4);
          crossSlashArcB.scale.setScalar(1.0 + slashCurve * 0.75);
          slashMatCore.opacity = arcFade * 0.98;

          lEmissive = 1.65;
          rEmissive = 1.65;
          lBoltInt = 1.35;
          rBoltInt = 1.35;
        } else {
          const r = (ultP - 0.66) / 0.34;
          const ease = r * r;
          lPx += THREE.MathUtils.lerp(1.35, 0, ease);
          lPy += THREE.MathUtils.lerp(-0.35, 0, ease);
          lPz += THREE.MathUtils.lerp(0.72, 0, ease);
          lRz = THREE.MathUtils.lerp(-2.45, 0, ease);
          rPx += THREE.MathUtils.lerp(-1.65, 0, ease);
          rPy += THREE.MathUtils.lerp(-0.35, 0, ease);
          rPz += THREE.MathUtils.lerp(0.78, 0, ease);
          rRz = THREE.MathUtils.lerp(2.35, 0, ease);
          lEmissive = THREE.MathUtils.lerp(1.2, 0.52, ease);
          rEmissive = THREE.MathUtils.lerp(1.2, 0.52, ease);
          lBoltInt = THREE.MathUtils.lerp(0.95, 0.35, ease);
          rBoltInt = THREE.MathUtils.lerp(0.95, 0.35, ease);
        }
      } else if (atkP >= 0) {
        // 3-Hit Combo Sword Choreography (0 = Right Cleave, 1 = Left Cleave, 2 = Twin X-Slash!)
        const step = opts.attackStep % 3;
        if (step === 0) {
          // Right Katana Diagonal Cleave
          if (atkP < 0.24) {
            const w = atkP / 0.24;
            rPx += 0.22 * w;
            rPy += 0.38 * w;
            rPz += 0.25 * w;
            rRz = -0.58 * w; // wind back wide-right
            rRx = -0.2 * w;
            lPx -= 0.18 * w;
            lRz = 0.25 * w;
          } else {
            const s = THREE.MathUtils.clamp((atkP - 0.24) / 0.42, 0, 1);
            const rec = atkP > 0.66 ? (atkP - 0.66) / 0.34 : 0;
            const swingVal = 1 - Math.pow(1 - s, 3);
            rPx += THREE.MathUtils.lerp(0.22 - 1.95 * swingVal, 0, rec);
            rPy += THREE.MathUtils.lerp(0.38 - 0.72 * swingVal, 0, rec);
            rPz += THREE.MathUtils.lerp(0.25 + 0.65 * Math.sin(s * Math.PI), 0, rec);
            rRz = THREE.MathUtils.lerp(-0.58 + 2.85 * swingVal, 0, rec);
            rRy = THREE.MathUtils.lerp(0.45 * Math.sin(s * Math.PI), 0, rec);
            lPx -= 0.18 * (1 - rec);
            lRz = 0.28 * (1 - rec);

            rightSlashArc.visible = s > 0.05 && rec < 0.75;
            rightSlashArc.position.set(0.2, 0.02, 0.36);
            rightSlashArc.rotation.set(0.28, -0.18, -0.45 + swingVal * 2.1);
            rightSlashArc.scale.set(1.05, 1.05, 1);
            slashMatRight.opacity = Math.sin(s * Math.PI) * (1 - rec) * 0.96;
          }
          rEmissive = 1.45;
          rBoltInt = 1.25;
        } else if (step === 1) {
          // Left Katana Reverse Cleave
          if (atkP < 0.24) {
            const w = atkP / 0.24;
            lPx -= 0.25 * w;
            lPy += 0.35 * w;
            lPz += 0.28 * w;
            lRz = 0.62 * w;
            lRx = -0.18 * w;
            rPx += 0.15 * w;
            rRz = -0.25 * w;
          } else {
            const s = THREE.MathUtils.clamp((atkP - 0.24) / 0.42, 0, 1);
            const rec = atkP > 0.66 ? (atkP - 0.66) / 0.34 : 0;
            const swingVal = 1 - Math.pow(1 - s, 3);
            lPx += THREE.MathUtils.lerp(-0.25 + 2.05 * swingVal, 0, rec);
            lPy += THREE.MathUtils.lerp(0.35 - 0.68 * swingVal, 0, rec);
            lPz += THREE.MathUtils.lerp(0.28 + 0.68 * Math.sin(s * Math.PI), 0, rec);
            lRz = THREE.MathUtils.lerp(0.62 - 2.85 * swingVal, 0, rec);
            lRy = THREE.MathUtils.lerp(-0.45 * Math.sin(s * Math.PI), 0, rec);
            rPx += 0.15 * (1 - rec);
            rRz = -0.28 * (1 - rec);

            leftSlashArc.visible = s > 0.05 && rec < 0.75;
            leftSlashArc.position.set(-0.2, 0.04, 0.4);
            leftSlashArc.rotation.set(-0.25, 0.18, Math.PI + 0.45 - swingVal * 2.1);
            leftSlashArc.scale.set(1.08, -1.08, 1);
            slashMatLeft.opacity = Math.sin(s * Math.PI) * (1 - rec) * 0.96;
          }
          lEmissive = 1.45;
          lBoltInt = 1.25;
        } else {
          // Twin X-Slash Finisher (both swords cross violently!)
          if (atkP < 0.22) {
            const w = atkP / 0.22;
            lPx -= 0.45 * w;
            lPy += 0.55 * w;
            lPz += 0.28 * w;
            lRz = 0.75 * w;
            rPx += 0.45 * w;
            rPy += 0.55 * w;
            rPz += 0.28 * w;
            rRz = -0.75 * w;
            showBridge = true;
          } else {
            const s = THREE.MathUtils.clamp((atkP - 0.22) / 0.44, 0, 1);
            const rec = atkP > 0.66 ? (atkP - 0.66) / 0.34 : 0;
            const swingVal = 1 - Math.pow(1 - s, 3);
            lPx += THREE.MathUtils.lerp(-0.45 + 1.85 * swingVal, 0, rec);
            lPy += THREE.MathUtils.lerp(0.55 - 0.85 * swingVal, 0, rec);
            lPz += THREE.MathUtils.lerp(0.28 + 0.58 * Math.sin(s * Math.PI), 0, rec);
            lRz = THREE.MathUtils.lerp(0.75 - 2.95 * swingVal, 0, rec);

            rPx += THREE.MathUtils.lerp(0.45 - 1.85 * swingVal, 0, rec);
            rPy += THREE.MathUtils.lerp(0.55 - 0.85 * swingVal, 0, rec);
            rPz += THREE.MathUtils.lerp(0.28 + 0.62 * Math.sin(s * Math.PI), 0, rec);
            rRz = THREE.MathUtils.lerp(-0.75 + 2.95 * swingVal, 0, rec);

            crossSlashArcA.visible = s > 0.05 && rec < 0.75;
            crossSlashArcB.visible = s > 0.05 && rec < 0.75;
            crossSlashArcA.position.set(0.1, 0.05, 0.38);
            crossSlashArcA.rotation.set(0.22, -0.15, -0.55 + swingVal * 1.9);
            crossSlashArcA.scale.setScalar(1.0 + swingVal * 0.45);
            crossSlashArcB.position.set(-0.1, 0.05, 0.44);
            crossSlashArcB.rotation.set(-0.22, 0.15, Math.PI + 0.55 - swingVal * 1.9);
            crossSlashArcB.scale.set(1.0 + swingVal * 0.45, -(1.0 + swingVal * 0.45), 1);
            slashMatCore.opacity = Math.sin(s * Math.PI) * (1 - rec) * 0.98;
          }
          lEmissive = 1.55;
          rEmissive = 1.55;
          lBoltInt = 1.3;
          rBoltInt = 1.3;
        }
      } else if (opts.isGuarding) {
        // Crossed Electric X-Parry Stance right in front of Persib's crest!
        lPx = 0.42;
        lPy = 0.92;
        lPz = 0.56;
        lRz = -0.78;
        rPx = 1.24;
        rPy = 0.92;
        rPz = 0.6;
        rRz = 0.78;
        showBridge = true;
        lEmissive = 1.25;
        rEmissive = 1.25;
        lBoltInt = 1.1;
        rBoltInt = 1.1;
      } else if (opts.isDashing) {
        // Aerodynamic swept-back dual-blade dash stance
        lPx -= 0.35;
        lPy += 0.18;
        lPz -= 0.1;
        lRz = 0.78;
        rPx += 0.35;
        rPy += 0.18;
        rPz -= 0.1;
        rRz = -0.78;
        lEmissive = 1.2;
        rEmissive = 1.2;
        lBoltInt = 0.95;
        rBoltInt = 0.95;
      } else if (saluteAnim > 0.01) {
        // Crisp battle-ready sword salute flick when selected on title screen
        const sp = Math.sin(saluteAnim * Math.PI);
        lPx -= 0.22 * sp;
        lPy += 0.28 * sp;
        lPz += 0.22 * sp;
        lRz = 0.35 * sp;
        rPx += 0.22 * sp;
        rPy += 0.28 * sp;
        rPz += 0.22 * sp;
        rRz = -0.35 * sp;
        lEmissive = 0.6 + sp * 0.9;
        rEmissive = 0.6 + sp * 0.9;
        lBoltInt = 0.4 + sp * 0.85;
        rBoltInt = 0.4 + sp * 0.85;
        showBridge = sp > 0.55;
      }

      // Smooth damped tracking during transitions, crisp lock during fast swings
      const dampRate = atkP >= 0 || ultP >= 0 ? 28 : 14;
      lu.pivot.position.x = THREE.MathUtils.damp(lu.pivot.position.x, lPx, dampRate, dt);
      lu.pivot.position.y = THREE.MathUtils.damp(lu.pivot.position.y, lPy, dampRate, dt);
      lu.pivot.position.z = THREE.MathUtils.damp(lu.pivot.position.z, lPz, dampRate, dt);
      lu.pivot.rotation.x = THREE.MathUtils.damp(lu.pivot.rotation.x, lRx, dampRate, dt);
      lu.pivot.rotation.y = THREE.MathUtils.damp(lu.pivot.rotation.y, lRy, dampRate, dt);
      lu.pivot.rotation.z = THREE.MathUtils.damp(lu.pivot.rotation.z, lRz, dampRate, dt);

      ru.pivot.position.x = THREE.MathUtils.damp(ru.pivot.position.x, rPx, dampRate, dt);
      ru.pivot.position.y = THREE.MathUtils.damp(ru.pivot.position.y, rPy, dampRate, dt);
      ru.pivot.position.z = THREE.MathUtils.damp(ru.pivot.position.z, rPz, dampRate, dt);
      ru.pivot.rotation.x = THREE.MathUtils.damp(ru.pivot.rotation.x, rRx, dampRate, dt);
      ru.pivot.rotation.y = THREE.MathUtils.damp(ru.pivot.rotation.y, rRy, dampRate, dt);
      ru.pivot.rotation.z = THREE.MathUtils.damp(ru.pivot.rotation.z, rRz, dampRate, dt);

      lu.mat.emissiveIntensity = lEmissive;
      ru.mat.emissiveIntensity = rEmissive;

      updateSwordBolt(lu, elapsed, lBoltInt, 1.3);
      updateSwordBolt(ru, elapsed, rBoltInt, 5.7);

      // Update electric arc bridge between the two katana tips during charge/guard/salute
      swordBridgeArc.visible = showBridge;
      if (showBridge) {
        lu.tipMarker.getWorldPosition(_tipL);
        ru.tipMarker.getWorldPosition(_tipR);
        bodyGroup.worldToLocal(_tipL);
        bodyGroup.worldToLocal(_tipR);
        for (let i = 0; i <= bridgeSegs; i++) {
          const t = i / bridgeSegs;
          const env = Math.sin(t * Math.PI);
          const jitterY = i === 0 || i === bridgeSegs ? 0 : Math.sin(elapsed * 55 + i * 2.7) * 0.28 * env;
          const jitterZ = i === 0 || i === bridgeSegs ? 0 : Math.cos(elapsed * 47 + i * 3.4) * 0.18 * env;
          bridgePositions[i * 3] = THREE.MathUtils.lerp(_tipL.x, _tipR.x, t);
          bridgePositions[i * 3 + 1] = THREE.MathUtils.lerp(_tipL.y, _tipR.y, t) + jitterY;
          bridgePositions[i * 3 + 2] = THREE.MathUtils.lerp(_tipL.z, _tipR.z, t) + jitterZ;
        }
        (bridgeGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        bridgeMat.opacity = 0.72 + Math.sin(elapsed * 40) * 0.25;
      }
    } else if (psisSwordUnit && psisArmRig) {
      // Articulated Hand + 2-Bone IK Arm + Javanese Pusaka Sword Choreography for PSIS Semarang
      // The exact sword is mounted inside the sculpted gripping fingers, so every shoulder swing,
      // elbow bend, and wrist rotation drives the sword naturally in strict lockstep.
      const pu = psisSwordUnit;
      const arm = psisArmRig;
      const atkP = opts.attackAnim > 0.001 ? 1 - opts.attackAnim : -1;
      const ultP = opts.ultimateAnim > 0.001 ? 1 - opts.ultimateAnim : -1;

      // Desired HAND/WRIST target in artContainer local space (rest = grip at left hip)
      const isBaritoRig = config.id === 'barito';
      const idleWave = isBaritoRig ? Math.sin(elapsed * 2.4) * 0.1 : Math.sin(elapsed * 3.1) * 0.032;
      const idleSweep = isBaritoRig ? Math.cos(elapsed * 1.8) * 0.08 : 0;
      let px = pu.restPos.x + idleSweep;
      let py = pu.restPos.y + idleWave + (isBaritoRig ? 0.12 : 0);
      let pz = pu.restPos.z + (isBaritoRig ? 0.08 + Math.sin(elapsed * 2.0) * 0.04 : 0);
      let rx = isBaritoRig ? Math.sin(elapsed * 1.6) * 0.06 : 0;
      let ry = isBaritoRig ? Math.sin(elapsed * 2.1) * 0.12 : Math.sin(elapsed * 1.9) * 0.035;
      let rz = isBaritoRig ? 0.12 + Math.sin(elapsed * 2.6) * 0.11 : Math.sin(elapsed * 2.4) * 0.025;
      let poleX = -1.2;
      let poleY = 0.35;
      let poleZ = -0.75;
      let emissive = isBaritoRig
        ? 0.72 + Math.sin(elapsed * 5.2) * 0.14 + opts.energyRatio * 0.55
        : 0.34 + opts.energyRatio * 0.42;
      let boltInt = isBaritoRig
        ? 0.56 + Math.sin(elapsed * 6.5) * 0.14 + opts.energyRatio * 0.55
        : 0.2 + opts.energyRatio * 0.48;

      rightSlashArc.visible = false;
      leftSlashArc.visible = false;
      crossSlashArcA.visible = false;
      crossSlashArcB.visible = false;
      slashMatRight.opacity = 0;
      slashMatLeft.opacity = 0;
      slashMatCore.opacity = 0;

      // Subtle living golden energy halo ribbon gliding gently behind Barito's blade even at idle
      if (isBaritoRig && opts.koProgress <= 0 && atkP < 0 && ultP < 0) {
        const idleGlow = 0.16 + Math.max(0, Math.sin(elapsed * 3.1)) * 0.18;
        rightSlashArc.visible = true;
        rightSlashArc.position.set(0.06, 0.04, 0.3);
        rightSlashArc.rotation.set(0.38, Math.sin(elapsed * 1.5) * 0.12, elapsed * 1.4);
        rightSlashArc.scale.setScalar(0.86 + Math.sin(elapsed * 2.8) * 0.05);
        slashMatRight.opacity = idleGlow;
      }

      if (opts.koProgress > 0) {
        py -= opts.koProgress * 0.38;
        rz = -0.36 * opts.koProgress;
        emissive = 0.06 * (1 - opts.koProgress);
        boltInt = 0;
      } else if (ultP >= 0) {
        // MAHESA JENAR SLASH / ANTASARI GOLDEN BLADE:
        if (ultP < 0.34) {
          const e = THREE.MathUtils.smoothstep(ultP / 0.34, 0, 1);
          px = THREE.MathUtils.lerp(pu.restPos.x, isBaritoRig ? -0.45 : -0.58, e);
          py = THREE.MathUtils.lerp(pu.restPos.y, isBaritoRig ? 2.52 : 2.38, e);
          pz = pu.restPos.z + (isBaritoRig ? 0.5 : 0.36) * e;
          rz = (isBaritoRig ? 1.88 : 1.65) * e;
          rx = -0.18 * e;
          ry = isBaritoRig ? Math.sin(ultP * 28) * 0.16 * e : 0;
          poleX = THREE.MathUtils.lerp(-1.2, -1.1, e);
          poleY = THREE.MathUtils.lerp(0.35, 1.4, e);
          emissive = isBaritoRig ? 1.95 : 1.55;
          boltInt = isBaritoRig ? 1.65 : 1.35;
          if (isBaritoRig) {
            crossSlashArcA.visible = true;
            crossSlashArcA.position.set(0.0, 0.35, 0.34);
            crossSlashArcA.rotation.set(0.15, 0.1, ultP * 14);
            crossSlashArcA.scale.setScalar(0.8 + e * 0.9);
            slashMatCore.opacity = 0.72 * e;
          }
        } else if (ultP < 0.66) {
          const s = THREE.MathUtils.clamp((ultP - 0.34) / 0.24, 0, 1);
          const sv = 1 - Math.pow(1 - s, 3);
          px = THREE.MathUtils.lerp(isBaritoRig ? -0.45 : -0.58, isBaritoRig ? 0.42 : 0.24, sv);
          py = THREE.MathUtils.lerp(isBaritoRig ? 2.52 : 2.38, isBaritoRig ? 0.58 : 0.72, sv);
          pz = pu.restPos.z + (isBaritoRig ? 0.68 : 0.56);
          rz = THREE.MathUtils.lerp(isBaritoRig ? 1.88 : 1.65, isBaritoRig ? -1.18 : -0.92, sv);
          ry = (isBaritoRig ? -0.4 : -0.28) * Math.sin(s * Math.PI);
          poleX = THREE.MathUtils.lerp(-1.1, -0.5, sv);
          poleY = THREE.MathUtils.lerp(1.4, 0.85, sv);

          const arcFade = Math.sin(s * Math.PI);
          crossSlashArcA.visible = true;
          crossSlashArcB.visible = true;
          crossSlashArcA.position.set(0.05, 0.05, 0.36);
          crossSlashArcA.rotation.set(0.28, -0.14, 1.15 - sv * 2.45);
          crossSlashArcA.scale.setScalar((isBaritoRig ? 1.24 : 1.05) + sv * 0.85);
          crossSlashArcB.position.set(0.0, 0.05, 0.42);
          crossSlashArcB.rotation.set(-0.22, 0.14, 0.85 - sv * 2.25);
          crossSlashArcB.scale.setScalar((isBaritoRig ? 1.12 : 0.92) + sv * 0.7);
          slashMatCore.opacity = arcFade * 1.0;
          rightSlashArc.visible = true;
          rightSlashArc.position.set(0.05, 0.02, 0.3);
          rightSlashArc.rotation.set(0.32, 0.1, 1.0 - sv * 2.35);
          rightSlashArc.scale.setScalar((isBaritoRig ? 1.28 : 1.12) + sv * 0.92);
          slashMatRight.opacity = arcFade * 0.98;
          if (isBaritoRig) {
            leftSlashArc.visible = true;
            leftSlashArc.position.set(-0.04, 0.08, 0.38);
            leftSlashArc.rotation.set(-0.35, -0.12, -0.95 + sv * 2.35);
            leftSlashArc.scale.setScalar(1.18 + sv * 0.78);
            slashMatLeft.opacity = arcFade * 0.94;
          }

          emissive = isBaritoRig ? 2.1 : 1.7;
          boltInt = isBaritoRig ? 1.85 : 1.45;
        } else {
          const r = (ultP - 0.66) / 0.34;
          const ease = r * r;
          px = THREE.MathUtils.lerp(isBaritoRig ? 0.42 : 0.24, pu.restPos.x, ease);
          py = THREE.MathUtils.lerp(isBaritoRig ? 0.58 : 0.72, pu.restPos.y, ease);
          pz = THREE.MathUtils.lerp(pu.restPos.z + (isBaritoRig ? 0.68 : 0.56), pu.restPos.z, ease);
          rz = THREE.MathUtils.lerp(isBaritoRig ? -1.18 : -0.92, 0, ease);
          emissive = THREE.MathUtils.lerp(isBaritoRig ? 1.65 : 1.25, isBaritoRig ? 0.76 : 0.38, ease);
          boltInt = THREE.MathUtils.lerp(isBaritoRig ? 1.3 : 0.9, isBaritoRig ? 0.6 : 0.3, ease);
        }
      } else if (atkP >= 0) {
        const step = opts.attackStep % 3;
        if (step === 0) {
          // Hit 1: Wide horizontal golden/pusaka cleave
          if (atkP < 0.24) {
            const w = atkP / 0.24;
            px = THREE.MathUtils.lerp(pu.restPos.x, isBaritoRig ? -1.66 : -1.58, w);
            py = THREE.MathUtils.lerp(pu.restPos.y, isBaritoRig ? 1.24 : 1.18, w);
            pz = pu.restPos.z + 0.28 * w;
            rz = (isBaritoRig ? 0.78 : 0.64) * w;
            poleX = -1.35;
            poleY = 0.25;
            poleZ = -0.9;
          } else {
            const s = THREE.MathUtils.clamp((atkP - 0.24) / 0.42, 0, 1);
            const rec = atkP > 0.66 ? (atkP - 0.66) / 0.34 : 0;
            const sv = 1 - Math.pow(1 - s, 3);
            px = THREE.MathUtils.lerp((isBaritoRig ? -1.66 : -1.58) + (isBaritoRig ? 2.18 : 1.98) * sv, pu.restPos.x, rec);
            py = THREE.MathUtils.lerp(1.18 - 0.16 * sv, pu.restPos.y, rec);
            pz = THREE.MathUtils.lerp(pu.restPos.z + 0.26 + 0.52 * Math.sin(s * Math.PI), pu.restPos.z, rec);
            rz = THREE.MathUtils.lerp((isBaritoRig ? 0.78 : 0.64) - (isBaritoRig ? 1.18 : 0.94) * sv, 0, rec);
            ry = THREE.MathUtils.lerp((isBaritoRig ? 0.52 : 0.42) * Math.sin(s * Math.PI), 0, rec);
            poleX = -0.95;
            poleY = 0.55;

            rightSlashArc.visible = s > 0.04 && rec < 0.78;
            rightSlashArc.position.set(0.05, 0.0, 0.34);
            rightSlashArc.rotation.set(0.52, 0.08, -0.25 - sv * (isBaritoRig ? 1.75 : 1.45));
            rightSlashArc.scale.setScalar((isBaritoRig ? 1.18 : 1.06) + sv * 0.36);
            slashMatRight.opacity = Math.sin(s * Math.PI) * (1 - rec) * 0.98;
            if (isBaritoRig) {
              crossSlashArcA.visible = s > 0.06 && rec < 0.76;
              crossSlashArcA.position.set(0.08, 0.02, 0.4);
              crossSlashArcA.rotation.set(0.46, 0.08, -0.18 - sv * 1.85);
              crossSlashArcA.scale.setScalar(1.06 + sv * 0.32);
              slashMatCore.opacity = Math.sin(s * Math.PI) * (1 - rec) * 0.9;
            }
          }
          emissive = isBaritoRig ? 1.82 : 1.42;
          boltInt = isBaritoRig ? 1.55 : 1.22;
        } else if (step === 1) {
          // Hit 2: Rising uppercut crescent slash
          if (atkP < 0.24) {
            const w = atkP / 0.24;
            px = THREE.MathUtils.lerp(pu.restPos.x, isBaritoRig ? -1.16 : -1.08, w);
            py = THREE.MathUtils.lerp(pu.restPos.y, isBaritoRig ? 0.38 : 0.44, w);
            pz = pu.restPos.z + 0.32 * w;
            rz = (isBaritoRig ? -0.78 : -0.64) * w;
            poleX = -1.35;
            poleY = -0.25;
          } else {
            const s = THREE.MathUtils.clamp((atkP - 0.24) / 0.42, 0, 1);
            const rec = atkP > 0.66 ? (atkP - 0.66) / 0.34 : 0;
            const sv = 1 - Math.pow(1 - s, 3);
            px = THREE.MathUtils.lerp(-1.08 + 1.15 * sv, pu.restPos.x, rec);
            py = THREE.MathUtils.lerp(0.42 + (isBaritoRig ? 1.72 : 1.56) * sv, pu.restPos.y, rec);
            pz = THREE.MathUtils.lerp(pu.restPos.z + 0.28 + 0.54 * Math.sin(s * Math.PI), pu.restPos.z, rec);
            rz = THREE.MathUtils.lerp((isBaritoRig ? -0.78 : -0.64) + (isBaritoRig ? 2.25 : 1.96) * sv, 0, rec);
            poleX = -1.25;
            poleY = THREE.MathUtils.lerp(-0.25, 0.9, sv);

            leftSlashArc.visible = s > 0.04 && rec < 0.78;
            leftSlashArc.position.set(0.08, 0.05, 0.38);
            leftSlashArc.rotation.set(-0.22, 0.14, -1.15 + sv * (isBaritoRig ? 2.45 : 2.15));
            leftSlashArc.scale.setScalar((isBaritoRig ? 1.2 : 1.08) + sv * 0.38);
            slashMatLeft.opacity = Math.sin(s * Math.PI) * (1 - rec) * 0.98;
            if (isBaritoRig) {
              crossSlashArcB.visible = s > 0.06 && rec < 0.76;
              crossSlashArcB.position.set(0.05, 0.08, 0.42);
              crossSlashArcB.rotation.set(-0.18, 0.12, -1.05 + sv * 2.38);
              crossSlashArcB.scale.setScalar(1.08 + sv * 0.34);
              slashMatCore.opacity = Math.sin(s * Math.PI) * (1 - rec) * 0.92;
            }
          }
          emissive = isBaritoRig ? 1.88 : 1.46;
          boltInt = isBaritoRig ? 1.58 : 1.25;
        } else {
          // Hit 3: Mighty Overhead Cross Finisher!
          if (atkP < 0.26) {
            const w = atkP / 0.26;
            px = THREE.MathUtils.lerp(pu.restPos.x, -0.56, w);
            py = THREE.MathUtils.lerp(pu.restPos.y, isBaritoRig ? 2.4 : 2.26, w);
            pz = pu.restPos.z + 0.36 * w;
            rz = (isBaritoRig ? 1.75 : 1.52) * w;
            poleX = -1.15;
            poleY = 1.3;
          } else {
            const s = THREE.MathUtils.clamp((atkP - 0.26) / 0.4, 0, 1);
            const rec = atkP > 0.66 ? (atkP - 0.66) / 0.34 : 0;
            const sv = 1 - Math.pow(1 - s, 3);
            px = THREE.MathUtils.lerp(-0.56 + 0.84 * sv, pu.restPos.x, rec);
            py = THREE.MathUtils.lerp((isBaritoRig ? 2.4 : 2.26) - (isBaritoRig ? 1.74 : 1.58) * sv, pu.restPos.y, rec);
            pz = THREE.MathUtils.lerp(pu.restPos.z + 0.32 + 0.56 * Math.sin(s * Math.PI), pu.restPos.z, rec);
            rz = THREE.MathUtils.lerp((isBaritoRig ? 1.75 : 1.52) - (isBaritoRig ? 2.65 : 2.28) * sv, 0, rec);
            poleX = -0.85;
            poleY = THREE.MathUtils.lerp(1.3, 0.4, sv);

            crossSlashArcA.visible = s > 0.04 && rec < 0.78;
            rightSlashArc.visible = s > 0.04 && rec < 0.78;
            crossSlashArcA.position.set(0.0, 0.06, 0.4);
            crossSlashArcA.rotation.set(0.24, -0.1, 1.35 - sv * 2.35);
            crossSlashArcA.scale.setScalar((isBaritoRig ? 1.22 : 1.06) + sv * 0.52);
            rightSlashArc.position.set(0.06, 0.02, 0.32);
            rightSlashArc.rotation.set(0.32, 0.1, 1.15 - sv * 2.15);
            rightSlashArc.scale.setScalar((isBaritoRig ? 1.26 : 1.12) + sv * 0.55);
            const op = Math.sin(s * Math.PI) * (1 - rec);
            slashMatCore.opacity = op * 0.98;
            slashMatRight.opacity = op * 0.96;
            if (isBaritoRig) {
              crossSlashArcB.visible = s > 0.05 && rec < 0.78;
              crossSlashArcB.position.set(-0.04, 0.06, 0.44);
              crossSlashArcB.rotation.set(-0.28, 0.16, -0.95 + sv * 2.35);
              crossSlashArcB.scale.setScalar(1.16 + sv * 0.48);
              leftSlashArc.visible = s > 0.06 && rec < 0.76;
              leftSlashArc.position.set(0.0, 0.02, 0.36);
              leftSlashArc.rotation.set(-0.2, -0.14, 0.75 - sv * 2.0);
              leftSlashArc.scale.setScalar(1.15 + sv * 0.4);
              slashMatLeft.opacity = op * 0.92;
            }
          }
          emissive = isBaritoRig ? 2.0 : 1.62;
          boltInt = isBaritoRig ? 1.7 : 1.38;
        }
      } else if (opts.isGuarding) {
        px = -0.14;
        py = 0.86;
        pz = pu.restPos.z + 0.32;
        rz = 1.5;
        poleX = -0.95;
        poleY = 0.2;
        poleZ = -0.65;
        emissive = isBaritoRig ? 1.65 : 1.25;
        boltInt = isBaritoRig ? 1.38 : 1.05;
        if (isBaritoRig) {
          crossSlashArcA.visible = true;
          crossSlashArcA.position.set(0.0, 0.06, 0.4);
          crossSlashArcA.rotation.set(0, 0, elapsed * 3.8);
          crossSlashArcA.scale.setScalar(0.95);
          slashMatCore.opacity = 0.56;
        }
      } else if (opts.isDashing) {
        px = pu.restPos.x - 0.36;
        py = pu.restPos.y + 0.24;
        pz = pu.restPos.z - 0.08;
        rz = isBaritoRig ? -0.62 : -0.45;
        poleX = -1.35;
        poleY = 0.9;
        poleZ = -0.7;
        emissive = isBaritoRig ? 1.65 : 1.18;
        boltInt = isBaritoRig ? 1.35 : 0.95;
        if (isBaritoRig) {
          rightSlashArc.visible = true;
          rightSlashArc.position.set(-0.08, 0.06, 0.28);
          rightSlashArc.rotation.set(0.35, -0.2, -0.8 + Math.sin(elapsed * 20) * 0.25);
          rightSlashArc.scale.setScalar(1.08);
          slashMatRight.opacity = 0.78;
        }
      } else if (saluteAnim > 0.01) {
        const sp = Math.sin(saluteAnim * Math.PI);
        px = THREE.MathUtils.lerp(pu.restPos.x, isBaritoRig ? -0.52 : -0.58, sp);
        py = THREE.MathUtils.lerp(pu.restPos.y, isBaritoRig ? 1.62 : 1.34, sp);
        pz = pu.restPos.z + (isBaritoRig ? 0.38 : 0.28) * sp;
        rz = (isBaritoRig ? 1.18 : 0.92) * sp;
        poleX = -1.25;
        poleY = 0.7;
        emissive = (isBaritoRig ? 0.8 : 0.4) + sp * 1.25;
        boltInt = (isBaritoRig ? 0.65 : 0.3) + sp * 1.15;
        rightSlashArc.visible = sp > 0.2;
        rightSlashArc.position.set(0.0, 0.05, 0.34);
        rightSlashArc.rotation.set(0.28, 0.05, -0.35 + sp * (isBaritoRig ? 1.85 : 1.35));
        rightSlashArc.scale.setScalar((isBaritoRig ? 1.05 : 0.9) + sp * 0.48);
        slashMatRight.opacity = Math.min(1, sp * 0.95);
        if (isBaritoRig) {
          crossSlashArcA.visible = sp > 0.3;
          crossSlashArcA.position.set(0.0, 0.08, 0.4);
          crossSlashArcA.rotation.set(-0.22, 0.1, 0.45 - sp * 1.6);
          crossSlashArcA.scale.setScalar(0.95 + sp * 0.38);
          slashMatCore.opacity = Math.min(0.9, (sp - 0.25) * 1.1);
        }
      }

      const dampRate = atkP >= 0 || ultP >= 0 ? 28 : 14;
      pu.pivot.position.x = THREE.MathUtils.damp(pu.pivot.position.x, px, dampRate, dt);
      pu.pivot.position.y = THREE.MathUtils.damp(pu.pivot.position.y, py, dampRate, dt);
      pu.pivot.position.z = THREE.MathUtils.damp(pu.pivot.position.z, pz, dampRate, dt);
      pu.pivot.rotation.x = THREE.MathUtils.damp(pu.pivot.rotation.x, rx, dampRate, dt);
      pu.pivot.rotation.y = THREE.MathUtils.damp(pu.pivot.rotation.y, ry, dampRate, dt);
      pu.pivot.rotation.z = THREE.MathUtils.damp(pu.pivot.rotation.z, rz, dampRate, dt);
      pu.mat.emissiveIntensity = emissive;

      // Subtle torso twist & shoulder weight shift following the sword hand
      const handShiftX = pu.pivot.position.x - pu.restPos.x;
      const handShiftY = pu.pivot.position.y - pu.restPos.y;
      artContainer.rotation.y = THREE.MathUtils.damp(
        artContainer.rotation.y,
        THREE.MathUtils.clamp(handShiftX * 0.16, -0.18, 0.24),
        12,
        dt
      );
      artContainer.rotation.z = THREE.MathUtils.damp(
        artContainer.rotation.z,
        THREE.MathUtils.clamp(-handShiftX * 0.045, -0.07, 0.07),
        12,
        dt
      );

      // Dynamic shoulder blade flex slightly following the reaching hand
      _ikShoulder.set(
        arm.shoulderBase.x + THREE.MathUtils.clamp(handShiftX * 0.16, -0.06, 0.22),
        arm.shoulderBase.y + THREE.MathUtils.clamp(handShiftY * 0.14, -0.08, 0.2),
        arm.shoulderBase.z + THREE.MathUtils.clamp((pu.pivot.position.z - pu.restPos.z) * 0.18, -0.04, 0.12)
      );
      arm.shoulderCuff.position.copy(_ikShoulder);

      // Compute exact world-space wrist joint anchored at the bottom of PSIS's palm
      _wristLocalOff.copy(arm.wristAttachOffset).applyEuler(pu.pivot.rotation);
      _ikWrist.copy(pu.pivot.position).add(_wristLocalOff);

      // Analytical 2-bone IK solver keeping forearm & upper arm rigidly linked from shoulder to wrist
      _ikDir.subVectors(_ikWrist, _ikShoulder);
      const rawDist = _ikDir.length();
      const maxReach = (arm.upperLen + arm.foreLen) * 0.985;
      const minReach = 0.24;
      const dist = THREE.MathUtils.clamp(rawDist, minReach, maxReach);
      if (rawDist > 0.0001) {
        _ikDir.multiplyScalar(1 / rawDist);
      } else {
        _ikDir.set(0, -1, 0);
      }
      // Pull hand + sword slightly back onto the sphere of reach only if over-extended
      if (rawDist > maxReach) {
        const pullBack = rawDist - maxReach;
        _ikWrist.addScaledVector(_ikDir, -pullBack);
        pu.pivot.position.addScaledVector(_ikDir, -pullBack);
      }

      // Law of cosines for elbow bend height & projection along shoulder->wrist axis
      const a =
        (arm.upperLen * arm.upperLen - arm.foreLen * arm.foreLen + dist * dist) / (2 * dist);
      const hSq = Math.max(0.0001, arm.upperLen * arm.upperLen - a * a);
      const hLen = Math.sqrt(hSq);

      // Project pole direction perpendicular to shoulder->wrist axis
      _ikPole.set(poleX, poleY, poleZ);
      const dotPole = _ikPole.dot(_ikDir);
      _ikBend.copy(_ikPole).addScaledVector(_ikDir, -dotPole);
      if (_ikBend.lengthSq() < 0.0001) {
        _ikBend.set(-1, 0, -1);
        _ikBend.addScaledVector(_ikDir, -_ikBend.dot(_ikDir));
      }
      _ikBend.normalize();

      _ikElbow
        .copy(_ikShoulder)
        .addScaledVector(_ikDir, a)
        .addScaledVector(_ikBend, hLen);

      // Position & orient Upper Arm (shoulder -> elbow)
      arm.upperArmPivot.position.copy(_ikShoulder);
      _ikSeg.subVectors(_ikElbow, _ikShoulder);
      const uLen = Math.max(0.001, _ikSeg.length());
      _ikSeg.multiplyScalar(1 / uLen);
      arm.upperArmPivot.quaternion.setFromUnitVectors(_upAxis, _ikSeg);
      arm.upperArmPivot.scale.set(1, uLen / arm.upperLen, 1);

      // Position Elbow Joint cap
      arm.elbowBall.position.copy(_ikElbow);

      // Position & orient Forearm + Batik Bracer (elbow -> wrist)
      arm.forearmPivot.position.copy(_ikElbow);
      _ikSeg.subVectors(_ikWrist, _ikElbow);
      const fLen = Math.max(0.001, _ikSeg.length());
      _ikSeg.multiplyScalar(1 / fLen);
      arm.forearmPivot.quaternion.setFromUnitVectors(_upAxis, _ikSeg);
      arm.forearmPivot.scale.set(1, fLen / arm.foreLen, 1);

      updateSwordBolt(pu, elapsed, boltInt, 3.9);
    }

    // Flickering flames
    animatedFlames.forEach((fl, idx) => {
      const pulse = 0.8 + Math.sin(elapsed * 18 + idx * 1.7) * 0.24 + opts.ultimateAnim * 0.55;
      fl.scale.set(1, pulse, 1);
    });

    // Spin runes and orbiting elemental props
    const spinBoost = 1 + opts.energyRatio * 1.2 + (opts.isDashing ? 2.4 : 0) + opts.ultimateAnim * 2.2;
    runeRing.rotation.z = elapsed * 0.52 * spinBoost;
    runeMat.opacity = 0.46 + opts.energyRatio * 0.36;
    orbitGroup.rotation.y = elapsed * (1.15 + opts.energyRatio * 1.1);
    orbitGroup.position.y = 1.42 + Math.sin(elapsed * 2.5) * 0.1;

    // Hit flash / dash glow
    if (opts.hitFlash > 0.02) {
      frontMat.color.copy(hitTint);
      frontMat.emissiveIntensity = 0.78;
      pointLight.intensity = 16;
    } else if (opts.isDashing || opts.ultimateAnim > 0.1) {
      frontMat.color.copy(dashTint);
      frontMat.emissiveIntensity = 0.65;
      pointLight.intensity = 14;
    } else {
      frontMat.color.copy(baseWhite);
      frontMat.emissiveIntensity = 0.38;
      pointLight.intensity = 7.0 + opts.energyRatio * 4.5;
    }

    // Guard shield visibility
    const targetShield = opts.isGuarding ? 0.36 : 0;
    shieldMat.opacity += (targetShield - shieldMat.opacity) * 0.24;
    guardShield.visible = shieldMat.opacity > 0.01;
    if (guardShield.visible) {
      guardShield.rotation.y = elapsed * 2.0;
    }

    // Target reticle visibility
    const targetRet = opts.isTargeted ? 0.75 + Math.sin(elapsed * 6) * 0.14 : 0;
    reticleMat.opacity += (targetRet - reticleMat.opacity) * 0.2;
    targetReticle.visible = reticleMat.opacity > 0.01;

    // KO fall
    if (opts.koProgress > 0) {
      bodyGroup.rotation.x = opts.koProgress * 1.18;
      orbitGroup.visible = opts.koProgress < 0.5;
      runeRing.visible = opts.koProgress < 0.6;
    } else {
      bodyGroup.rotation.x = 0;
      orbitGroup.visible = true;
      runeRing.visible = true;
    }

    void frontMesh;
    void depthMeshes;
  };

  const dispose = () => {
    while (swordDisposables.length > 0) {
      swordDisposables.pop()?.dispose();
    }
    while (artContainer.children.length > 0) {
      const child = artContainer.children[0];
      artContainer.remove(child);
      if ((child as THREE.Mesh).geometry) {
        (child as THREE.Mesh).geometry.dispose();
      }
    }
    if (currentAsset) {
      currentAsset.texture.dispose();
      currentAsset.overlayTexture.dispose();
      currentAsset.swords?.left.texture.dispose();
      currentAsset.swords?.right.texture.dispose();
      currentAsset.psisSword?.texture.dispose();
      currentAsset.baritoSword?.texture.dispose();
    }
    for (const d of disposables) {
      d.dispose();
    }
  };

  return {
    root,
    bodyGroup,
    runeRing,
    guardShield,
    orbitGroup,
    targetReticle,
    pointLight,
    setAsset,
    triggerBlinkNow,
    getSwordTipWorldPositions,
    updateVisuals,
    dispose,
  };
}
