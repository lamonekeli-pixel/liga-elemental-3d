import * as THREE from 'three';
import { createArenaTurfTexture, createGlowSpriteTexture, createLightBeamTexture } from './textures';
import { STADIUM_CONFIGS, StadiumId } from './types';

export const ARENA_RADIUS = 13.8;

export interface ArenaHandles {
  group: THREE.Group;
  stadiumId: StadiumId;
  update: (elapsed: number, dt: number) => void;
  flashSky: (color: number, intensity: number) => void;
  dispose: () => void;
}

interface StadiumPalette {
  outerGround: number;
  pitchSide: number;
  curb: number;
  railEmissive: number;
  standBase: number;
  trim: number;
  tierBands: [number, number, number];
  fanPalette: number[];
  shrineColors: Array<{ angle: number; color: number; glow: number }>;
  dustPalette: string[];
  floodColor: number;
  hasMountains: boolean;
  mountainColor: number;
  roofStyle: 'none' | 'bernabeu_ring' | 'trafford_truss' | 'etihad_masts' | 'barca_canopy';
}

const STADIUM_PALETTES: Record<StadiumId, StadiumPalette> = {
  kanjuruhan: {
    outerGround: 0x0f1a24,
    pitchSide: 0x1e293b,
    curb: 0x334155,
    railEmissive: 0xfbbf24,
    standBase: 0x1e2636,
    trim: 0x475569,
    tierBands: [0x2563eb, 0xeab308, 0xdc2626],
    fanPalette: [0x2563eb, 0x3b82f6, 0xeab308, 0xf8fafc, 0xef4444, 0x1e40af],
    shrineColors: [
      { angle: -Math.PI * 0.5, color: 0x2563eb, glow: 0x60a5fa },
      { angle: Math.PI / 6, color: 0xf59e0b, glow: 0xfde047 },
      { angle: (Math.PI * 5) / 6, color: 0xef4444, glow: 0xfca5a5 },
    ],
    dustPalette: ['#fdba74', '#7dd3fc', '#fde047', '#fda4af'],
    floodColor: 0xfff7ed,
    hasMountains: true,
    mountainColor: 0x111a2a,
    roofStyle: 'none',
  },
  bernabeu: {
    outerGround: 0x0a1326,
    pitchSide: 0xcbd5e1,
    curb: 0xe2e8f0,
    railEmissive: 0xfef08a,
    standBase: 0x162447,
    trim: 0xcbd5e1,
    tierBands: [0xf8fafc, 0xeab308, 0x1d4ed8],
    fanPalette: [0xf8fafc, 0xe2e8f0, 0x1e3a8a, 0xfacc15, 0xcbd5e1, 0x172554],
    shrineColors: [
      { angle: -Math.PI * 0.5, color: 0xf8fafc, glow: 0xffffff },
      { angle: Math.PI / 6, color: 0xeab308, glow: 0xfef08a },
      { angle: (Math.PI * 5) / 6, color: 0x3b82f6, glow: 0x93c5fd },
    ],
    dustPalette: ['#fef9c3', '#ffffff', '#bfdbfe', '#fde047'],
    floodColor: 0xf8fafc,
    hasMountains: false,
    mountainColor: 0x0f172a,
    roofStyle: 'bernabeu_ring',
  },
  old_trafford: {
    outerGround: 0x180e14,
    pitchSide: 0x2b1218,
    curb: 0x991b1b,
    railEmissive: 0xef4444,
    standBase: 0x3b0f18,
    trim: 0xd1d5db,
    tierBands: [0xdc2626, 0xf8fafc, 0x991b1b],
    fanPalette: [0xdc2626, 0xb91c1c, 0xf8fafc, 0x1f2937, 0xef4444, 0xfde047],
    shrineColors: [
      { angle: -Math.PI * 0.5, color: 0xef4444, glow: 0xfca5a5 },
      { angle: Math.PI / 6, color: 0xf8fafc, glow: 0xffffff },
      { angle: (Math.PI * 5) / 6, color: 0xdc2626, glow: 0xf87171 },
    ],
    dustPalette: ['#fca5a5', '#fef08a', '#f8fafc', '#fb7185'],
    floodColor: 0xfff1dc,
    hasMountains: false,
    mountainColor: 0x1c1018,
    roofStyle: 'trafford_truss',
  },
  etihad: {
    outerGround: 0x071526,
    pitchSide: 0x0c2e4e,
    curb: 0x0ea5e9,
    railEmissive: 0x38bdf8,
    standBase: 0x0c2440,
    trim: 0xe0f2fe,
    tierBands: [0x38bdf8, 0xf8fafc, 0x0284c7],
    fanPalette: [0x38bdf8, 0x7dd3fc, 0xf8fafc, 0x0ea5e9, 0x1e3a8a, 0xe0f2fe],
    shrineColors: [
      { angle: -Math.PI * 0.5, color: 0x38bdf8, glow: 0xbae6fd },
      { angle: Math.PI / 6, color: 0x06b6d4, glow: 0x67e8f9 },
      { angle: (Math.PI * 5) / 6, color: 0x0ea5e9, glow: 0xe0f2fe },
    ],
    dustPalette: ['#7dd3fc', '#bae6fd', '#e0f2fe', '#38bdf8'],
    floodColor: 0xf0f9ff,
    hasMountains: false,
    mountainColor: 0x081a2e,
    roofStyle: 'etihad_masts',
  },
  barca: {
    outerGround: 0x11102a,
    pitchSide: 0x1e1b4b,
    curb: 0x004d98,
    railEmissive: 0xfacc15,
    standBase: 0x1c1545,
    trim: 0xfbbf24,
    tierBands: [0x004d98, 0xa50044, 0xfacc15],
    fanPalette: [0x004d98, 0xa50044, 0xfacc15, 0x1d4ed8, 0xbe123c, 0xf8fafc],
    shrineColors: [
      { angle: -Math.PI * 0.5, color: 0x004d98, glow: 0x60a5fa },
      { angle: Math.PI / 6, color: 0xa50044, glow: 0xf43f5e },
      { angle: (Math.PI * 5) / 6, color: 0xfacc15, glow: 0xfef08a },
    ],
    dustPalette: ['#fde047', '#60a5fa', '#fb7185', '#fef08a'],
    floodColor: 0xfff5db,
    hasMountains: true,
    mountainColor: 0x181336,
    roofStyle: 'barca_canopy',
  },
};

export function buildStadiumArena(
  maxAnisotropy: number,
  stadiumId: StadiumId = 'kanjuruhan'
): ArenaHandles {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const cfg = STADIUM_CONFIGS[stadiumId];
  const pal = STADIUM_PALETTES[stadiumId];

  // 1. Custom sky dome shader matched to each iconic stadium's dusk/night palette
  const skyGeo = new THREE.SphereGeometry(140, 32, 20);
  const skyUniforms = {
    topColor: { value: new THREE.Color(cfg.skyTop) },
    midColor: { value: new THREE.Color(cfg.skyMid) },
    horizonColor: { value: new THREE.Color(cfg.skyHorizon) },
    glowColor: { value: new THREE.Color(cfg.skyGlow) },
    flashColor: { value: new THREE.Color('#ffffff') },
    flashAmount: { value: 0 },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPosition;
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 glowColor;
      uniform vec3 flashColor;
      uniform float flashAmount;
      void main() {
        vec3 dir = normalize(vWorldPosition);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
        col = mix(col, topColor, smoothstep(0.22, 0.85, h));
        float sunGlow = pow(max(0.0, dot(dir, normalize(vec3(0.45, 0.14, -0.88)))), 10.0);
        col += glowColor * sunGlow * 0.42;
        col = mix(col, flashColor, clamp(flashAmount, 0.0, 0.55));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  group.add(skyMesh);
  disposables.push(skyGeo, skyMat);

  // 2. Expansive outer ground extending into horizon fog
  const outerGroundGeo = new THREE.CircleGeometry(135, 48);
  const outerGroundMat = new THREE.MeshStandardMaterial({
    color: pal.outerGround,
    roughness: 0.94,
    metalness: 0.05,
  });
  const outerGround = new THREE.Mesh(outerGroundGeo, outerGroundMat);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.35;
  outerGround.receiveShadow = true;
  group.add(outerGround);
  disposables.push(outerGroundGeo, outerGroundMat);

  // 3. Elevated sculpted circular battle pitch with procedural PBR turf
  const turfTex = createArenaTurfTexture(maxAnisotropy);
  const pitchGeo = new THREE.CylinderGeometry(ARENA_RADIUS + 1.8, ARENA_RADIUS + 2.4, 0.36, 64);
  const pitchTopMat = new THREE.MeshPhysicalMaterial({
    map: turfTex.colorMap,
    roughnessMap: turfTex.roughnessMap,
    roughness: stadiumId === 'bernabeu' || stadiumId === 'etihad' ? 0.56 : 0.64,
    metalness: 0.08,
    clearcoat: stadiumId === 'old_trafford' ? 0.42 : 0.34,
    clearcoatRoughness: 0.28,
  });
  const pitchSideMat = new THREE.MeshStandardMaterial({
    color: pal.pitchSide,
    roughness: 0.55,
    metalness: 0.4,
  });
  const pitchMesh = new THREE.Mesh(pitchGeo, [pitchSideMat, pitchTopMat, pitchSideMat]);
  pitchMesh.position.y = -0.18;
  pitchMesh.receiveShadow = true;
  group.add(pitchMesh);
  disposables.push(pitchGeo, pitchTopMat, pitchSideMat, turfTex.colorMap, turfTex.roughnessMap);

  // 4. Outer metallic curb + glowing LED perimeter pitch rail
  const curbGeo = new THREE.TorusGeometry(ARENA_RADIUS + 0.65, 0.28, 12, 72);
  const curbMat = new THREE.MeshStandardMaterial({
    color: pal.curb,
    roughness: 0.32,
    metalness: 0.74,
  });
  const curb = new THREE.Mesh(curbGeo, curbMat);
  curb.rotation.x = Math.PI / 2;
  curb.position.y = 0.08;
  curb.receiveShadow = true;
  group.add(curb);
  disposables.push(curbGeo, curbMat);

  const railGeo = new THREE.TorusGeometry(ARENA_RADIUS + 0.15, 0.065, 8, 72);
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: pal.railEmissive,
    emissiveIntensity: 1.35,
    roughness: 0.16,
    metalness: 0.62,
  });
  const rail = new THREE.Mesh(railGeo, railMat);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.06;
  group.add(rail);
  disposables.push(railGeo, railMat);

  // Subtle illuminated inner midfield energy ring beneath fighters
  const innerRingGeo = new THREE.RingGeometry(4.45, 4.72, 64);
  const innerRingMat = new THREE.MeshBasicMaterial({
    color: pal.railEmissive,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.025;
  group.add(innerRing);
  disposables.push(innerRingGeo, innerRingMat);

  // 5. Tiered colosseum stadium grandstands (Barca gets 4 soaring tiers; others get 3 rich tiers)
  const tierCount = stadiumId === 'barca' ? 4 : 3;
  const standMat = new THREE.MeshStandardMaterial({
    color: pal.standBase,
    roughness: 0.8,
    metalness: 0.18,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: pal.trim,
    roughness: 0.32,
    metalness: 0.74,
  });
  disposables.push(standMat, trimMat);

  for (let tier = 0; tier < tierCount; tier++) {
    const innerR = ARENA_RADIUS + 3.0 + tier * 2.65;
    const outerR = innerR + 2.48;
    const h = 1.65 + tier * (stadiumId === 'barca' || stadiumId === 'old_trafford' ? 1.85 : 1.6);
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const tierGeo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.12,
      bevelSegments: 2,
      curveSegments: 48,
    });
    const tierMesh = new THREE.Mesh(tierGeo, standMat);
    tierMesh.rotation.x = -Math.PI / 2;
    tierMesh.position.y = -0.3;
    tierMesh.receiveShadow = true;
    group.add(tierMesh);
    disposables.push(tierGeo);

    const bandColor = pal.tierBands[tier % pal.tierBands.length];
    const bandGeo = new THREE.TorusGeometry(innerR + 0.12, 0.16, 8, 64);
    const bandMat = new THREE.MeshStandardMaterial({
      color: bandColor,
      emissive: bandColor,
      emissiveIntensity: stadiumId === 'bernabeu' || stadiumId === 'etihad' ? 0.55 : 0.36,
      roughness: 0.4,
      metalness: 0.35,
    });
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = h - 0.18;
    group.add(band);
    disposables.push(bandGeo, bandMat);
  }

  // 6. Signature Stadium Roof / Architectural Landmarks
  const roofPulseMats: THREE.MeshStandardMaterial[] = [];

  if (pal.roofStyle === 'bernabeu_ring') {
    // Sleek futuristic metallic louvered exterior + gleaming white/silver retractable halo roof
    const facadeGeo = new THREE.CylinderGeometry(ARENA_RADIUS + 11.4, ARENA_RADIUS + 10.6, 8.6, 48, 1, true);
    const facadeMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.24,
      metalness: 0.88,
      side: THREE.DoubleSide,
    });
    const facade = new THREE.Mesh(facadeGeo, facadeMat);
    facade.position.y = 4.2;
    group.add(facade);
    disposables.push(facadeGeo, facadeMat);

    // Metallic ring roof overhang + glowing white LED halo ring
    const canopyGeo = new THREE.TorusGeometry(ARENA_RADIUS + 7.2, 1.45, 10, 64);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.2,
      metalness: 0.84,
    });
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.rotation.x = Math.PI / 2;
    canopy.scale.set(1, 1, 0.38);
    canopy.position.y = 9.8;
    group.add(canopy);
    disposables.push(canopyGeo, canopyMat);

    const haloGeo = new THREE.TorusGeometry(ARENA_RADIUS + 5.75, 0.16, 8, 64);
    const haloMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 1.45,
      roughness: 0.15,
      metalness: 0.4,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 9.3;
    group.add(halo);
    roofPulseMats.push(haloMat);
    disposables.push(haloGeo, haloMat);
  } else if (pal.roofStyle === 'trafford_truss') {
    // Iconic Old Trafford cantilevered red-steel truss roof + bold white overhead arches
    const roofRingGeo = new THREE.TorusGeometry(ARENA_RADIUS + 8.6, 1.55, 8, 48);
    const roofRingMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.55,
      metalness: 0.35,
    });
    const roofRing = new THREE.Mesh(roofRingGeo, roofRingMat);
    roofRing.rotation.x = Math.PI / 2;
    roofRing.scale.set(1, 1, 0.34);
    roofRing.position.y = 9.2;
    group.add(roofRing);
    disposables.push(roofRingGeo, roofRingMat);

    const girderGeo = new THREE.BoxGeometry(0.42, 0.48, 7.6);
    const girderMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.38,
      metalness: 0.72,
    });
    disposables.push(girderGeo, girderMat);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const g = new THREE.Mesh(girderGeo, girderMat);
      g.position.set(
        Math.cos(a) * (ARENA_RADIUS + 7.2),
        9.45,
        Math.sin(a) * (ARENA_RADIUS + 7.2)
      );
      g.rotation.y = -a + Math.PI * 0.5;
      g.rotation.x = 0.08;
      group.add(g);
    }

    const redLedGeo = new THREE.TorusGeometry(ARENA_RADIUS + 5.8, 0.14, 8, 64);
    const redLedMat = new THREE.MeshStandardMaterial({
      color: 0xff6b6b,
      emissive: 0xef4444,
      emissiveIntensity: 1.35,
      roughness: 0.25,
    });
    const redLed = new THREE.Mesh(redLedGeo, redLedMat);
    redLed.rotation.x = Math.PI / 2;
    redLed.position.y = 8.7;
    group.add(redLed);
    roofPulseMats.push(redLedMat);
    disposables.push(redLedGeo, redLedMat);
  } else if (pal.roofStyle === 'etihad_masts') {
    // Iconic Etihad translucent curved roof + 8 soaring white spiral tension masts & cables
    const canopyGeo = new THREE.TorusGeometry(ARENA_RADIUS + 7.8, 1.55, 8, 64);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x0284c7,
      emissiveIntensity: 0.32,
      roughness: 0.22,
      metalness: 0.55,
      transparent: true,
      opacity: 0.88,
    });
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.rotation.x = Math.PI / 2;
    canopy.scale.set(1, 1, 0.32);
    canopy.position.y = 9.0;
    group.add(canopy);
    disposables.push(canopyGeo, canopyMat);

    const mastGeo = new THREE.CylinderGeometry(0.18, 0.34, 21.5, 8);
    const mastMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.28,
      metalness: 0.82,
    });
    const mastTipGeo = new THREE.OctahedronGeometry(0.35, 0);
    const mastTipMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.5,
    });
    disposables.push(mastGeo, mastMat, mastTipGeo, mastTipMat);
    roofPulseMats.push(mastTipMat);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const mx = Math.cos(a) * (ARENA_RADIUS + 11.2);
      const mz = Math.sin(a) * (ARENA_RADIUS + 11.2);
      const mast = new THREE.Mesh(mastGeo, mastMat);
      mast.position.set(mx, 10.6, mz);
      group.add(mast);

      const tip = new THREE.Mesh(mastTipGeo, mastTipMat);
      tip.position.set(mx, 21.6, mz);
      group.add(tip);

      // Tension cable from mast top down to sky-blue inner canopy ring
      const pts = [
        new THREE.Vector3(mx, 20.6, mz),
        new THREE.Vector3(Math.cos(a) * (ARENA_RADIUS + 5.8), 9.2, Math.sin(a) * (ARENA_RADIUS + 5.8)),
      ];
      const cableGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const cableMat = new THREE.LineBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72 });
      group.add(new THREE.Line(cableGeo, cableMat));
      disposables.push(cableGeo, cableMat);
    }

    const cyanHaloGeo = new THREE.TorusGeometry(ARENA_RADIUS + 6.1, 0.16, 8, 64);
    const cyanHaloMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.45,
      roughness: 0.2,
    });
    const cyanHalo = new THREE.Mesh(cyanHaloGeo, cyanHaloMat);
    cyanHalo.rotation.x = Math.PI / 2;
    cyanHalo.position.y = 8.6;
    group.add(cyanHalo);
    roofPulseMats.push(cyanHaloMat);
    disposables.push(cyanHaloGeo, cyanHaloMat);
  } else if (pal.roofStyle === 'barca_canopy') {
    // Grand Spotify Camp Nou sweeping cantilevered golden-rimmed Blaugrana canopy
    const canopyGeo = new THREE.TorusGeometry(ARENA_RADIUS + 10.6, 1.8, 10, 64);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.36,
      metalness: 0.7,
    });
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.rotation.x = Math.PI / 2;
    canopy.scale.set(1, 1, 0.32);
    canopy.position.y = 11.4;
    group.add(canopy);
    disposables.push(canopyGeo, canopyMat);

    // Iconic Blaugrana + Gold glowing triple overhead ring lights
    const ringSpecs = [
      { r: ARENA_RADIUS + 8.6, y: 11.1, color: 0x004d98, em: 0x3b82f6 },
      { r: ARENA_RADIUS + 9.0, y: 10.85, color: 0xa50044, em: 0xf43f5e },
      { r: ARENA_RADIUS + 9.35, y: 10.6, color: 0xfacc15, em: 0xfde047 },
    ];
    for (const rs of ringSpecs) {
      const rGeo = new THREE.TorusGeometry(rs.r, 0.14, 8, 64);
      const rMat = new THREE.MeshStandardMaterial({
        color: rs.color,
        emissive: rs.em,
        emissiveIntensity: 1.25,
        roughness: 0.25,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.rotation.x = Math.PI / 2;
      rMesh.position.y = rs.y;
      group.add(rMesh);
      roofPulseMats.push(rMat);
      disposables.push(rGeo, rMat);
    }
  }

  // 7. Instanced stadium crowd silhouettes dressed in each club's colors
  const crowdGeo = new THREE.BoxGeometry(0.45, 0.85, 0.45);
  const crowdMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.0,
  });
  const crowdCount = stadiumId === 'barca' ? 250 : 210;
  const crowdInst = new THREE.InstancedMesh(crowdGeo, crowdMat, crowdCount);
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();
  for (let i = 0; i < crowdCount; i++) {
    const tier = i % tierCount;
    const angle = (i / crowdCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
    const radius = ARENA_RADIUS + 4.05 + tier * 2.65 + (Math.random() - 0.5) * 1.05;
    const y = 1.7 + tier * (stadiumId === 'barca' || stadiumId === 'old_trafford' ? 1.85 : 1.6) + (Math.random() - 0.5) * 0.12;
    dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    dummy.rotation.set(0, -angle, 0);
    const sc = 0.82 + Math.random() * 0.38;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    crowdInst.setMatrixAt(i, dummy.matrix);
    colorTmp.setHex(pal.fanPalette[i % pal.fanPalette.length] ?? 0xe2e8f0);
    crowdInst.setColorAt(i, colorTmp);
  }
  crowdInst.instanceMatrix.needsUpdate = true;
  if (crowdInst.instanceColor) crowdInst.instanceColor.needsUpdate = true;
  crowdInst.computeBoundingSphere();
  group.add(crowdInst);
  disposables.push(crowdGeo, crowdMat);

  // 8. Three Elemental Shrine Pillars tuned to the stadium's signature palette
  const floatingCrystals: THREE.Mesh[] = [];
  const shrineLights: THREE.PointLight[] = [];

  for (let i = 0; i < pal.shrineColors.length; i++) {
    const sc = pal.shrineColors[i];
    const dist = ARENA_RADIUS + 2.35;
    const pillarGroup = new THREE.Group();
    pillarGroup.position.set(Math.cos(sc.angle) * dist, 0, Math.sin(sc.angle) * dist);
    pillarGroup.rotation.y = -sc.angle;

    const baseGeo = new THREE.CylinderGeometry(0.9, 1.15, 0.7, 6);
    const baseMesh = new THREE.Mesh(baseGeo, trimMat);
    baseMesh.position.y = 0.35;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    pillarGroup.add(baseMesh);

    const shaftGeo = new THREE.CylinderGeometry(0.42, 0.62, 4.2, 6);
    const shaftMesh = new THREE.Mesh(shaftGeo, standMat);
    shaftMesh.position.y = 2.7;
    shaftMesh.castShadow = true;
    pillarGroup.add(shaftMesh);

    const capGeo = new THREE.TorusGeometry(0.72, 0.11, 8, 24);
    const capMat = new THREE.MeshStandardMaterial({
      color: sc.color,
      emissive: sc.glow,
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.7,
    });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.y = 4.95;
    pillarGroup.add(cap);

    const crystalGeo = new THREE.OctahedronGeometry(0.58, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: sc.glow,
      emissive: sc.color,
      emissiveIntensity: 1.5,
      roughness: 0.12,
      metalness: 0.85,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.y = 5.9;
    pillarGroup.add(crystal);
    floatingCrystals.push(crystal);

    const light = new THREE.PointLight(sc.glow, 22, 24, 1.5);
    light.position.y = 6.0;
    pillarGroup.add(light);
    shrineLights.push(light);

    const beamTex = createLightBeamTexture();
    const skyBeamGeo = new THREE.CylinderGeometry(0.18, 0.78, 28, 14, 1, true);
    const skyBeamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      color: sc.glow,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const skyBeam = new THREE.Mesh(skyBeamGeo, skyBeamMat);
    skyBeam.position.y = 19.2;
    pillarGroup.add(skyBeam);

    group.add(pillarGroup);
    disposables.push(baseGeo, shaftGeo, capGeo, capMat, crystalGeo, crystalMat, beamTex, skyBeamGeo, skyBeamMat);
  }

  // 9. Six Towering Stadium Floodlight Pylons (tall & classic on Kanjuruhan/Barca/Old Trafford, sleek on Bernabeu/Etihad)
  const poleHeight = stadiumId === 'kanjuruhan' ? 17.5 : stadiumId === 'barca' ? 19.5 : 15.5;
  const poleGeo = new THREE.CylinderGeometry(0.24, 0.42, poleHeight, 8);
  const headGeo = new THREE.BoxGeometry(3.4, 1.1, 0.65);
  const bulbMat = new THREE.MeshBasicMaterial({ color: pal.floodColor });
  const headMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.8 });
  const bulbGeo = new THREE.PlaneGeometry(3.0, 0.72);
  disposables.push(poleGeo, headGeo, bulbMat, headMat, bulbGeo);

  const pylonCount = stadiumId === 'etihad' ? 4 : 6;
  for (let i = 0; i < pylonCount; i++) {
    const a = (i / pylonCount) * Math.PI * 2 + Math.PI / 6;
    const r = ARENA_RADIUS + (stadiumId === 'barca' ? 12.6 : 11.4);
    const pylon = new THREE.Group();
    pylon.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    pylon.lookAt(0, 0, 0);

    const pole = new THREE.Mesh(poleGeo, trimMat);
    pole.position.y = poleHeight * 0.5;
    pylon.add(pole);

    const head = new THREE.Mesh(headGeo, headMat);
    head.position.set(0, poleHeight + 0.2, 0.35);
    head.rotation.x = 0.48;
    pylon.add(head);

    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(0, poleHeight + 0.02, 0.72);
    bulb.rotation.x = 0.48;
    pylon.add(bulb);

    const coneGeo = new THREE.ConeGeometry(6.2, 24.5, 16, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: pal.floodColor,
      transparent: true,
      opacity: stadiumId === 'bernabeu' || stadiumId === 'etihad' ? 0.095 : 0.072,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(0, 9.6, 9.6);
    cone.rotation.x = -0.78;
    pylon.add(cone);
    disposables.push(coneGeo, coneMat);

    group.add(pylon);
  }

  // 10. Natural Horizon Silhouette (mountains for Kanjuruhan & Barcelona; low urban skyline towers for Europe nights)
  const horizonMat = new THREE.MeshStandardMaterial({
    color: pal.mountainColor,
    roughness: pal.hasMountains ? 0.96 : 0.78,
    metalness: pal.hasMountains ? 0.0 : 0.25,
  });
  disposables.push(horizonMat);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const dist = 56 + (i % 3) * 14;
    if (pal.hasMountains) {
      const mh = 16 + Math.sin(i * 2.1) * 7 + (i % 4) * 3.5;
      const mr = 14 + (i % 3) * 5;
      const mGeo = new THREE.ConeGeometry(mr, mh, 7);
      const mMesh = new THREE.Mesh(mGeo, horizonMat);
      mMesh.position.set(Math.cos(a) * dist, mh * 0.42 - 1.5, Math.sin(a) * dist);
      mMesh.rotation.y = i * 0.7;
      group.add(mMesh);
      disposables.push(mGeo);
    } else {
      const bh = 10 + (i % 4) * 6.5 + Math.sin(i * 1.9) * 3;
      const bw = 7 + (i % 3) * 4;
      const bGeo = new THREE.BoxGeometry(bw, bh, bw * 0.8);
      const bMesh = new THREE.Mesh(bGeo, horizonMat);
      bMesh.position.set(Math.cos(a) * dist, bh * 0.46 - 1.5, Math.sin(a) * dist);
      bMesh.rotation.y = -a;
      group.add(bMesh);
      disposables.push(bGeo);
    }
  }

  // 11. Floating ambient stadium embers / sparkles matched to venue mood
  const dustCount = 210;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustColors = new Float32Array(dustCount * 3);
  const dustSpeeds = new Float32Array(dustCount);
  const emberPalette = pal.dustPalette.map((hex) => new THREE.Color(hex));
  for (let i = 0; i < dustCount; i++) {
    const r = Math.random() * (ARENA_RADIUS + 6);
    const a = Math.random() * Math.PI * 2;
    dustPositions[i * 3] = Math.cos(a) * r;
    dustPositions[i * 3 + 1] = 0.5 + Math.random() * 12;
    dustPositions[i * 3 + 2] = Math.sin(a) * r;
    const c = emberPalette[i % emberPalette.length];
    dustColors[i * 3] = c.r;
    dustColors[i * 3 + 1] = c.g;
    dustColors[i * 3 + 2] = c.b;
    dustSpeeds[i] = 0.4 + Math.random() * 0.9;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
  const glowTex = createGlowSpriteTexture();
  const dustMat = new THREE.PointsMaterial({
    size: 0.38,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  group.add(dust);
  disposables.push(dustGeo, dustMat, glowTex);

  const flashColorObj = new THREE.Color();
  const update = (elapsed: number, dt: number) => {
    floatingCrystals.forEach((crystal, idx) => {
      crystal.rotation.y = elapsed * (0.95 + idx * 0.16);
      crystal.rotation.x = Math.sin(elapsed * 1.45 + idx) * 0.28;
      crystal.position.y = 5.9 + Math.sin(elapsed * 2.25 + idx * 2.1) * 0.28;
    });
    shrineLights.forEach((l, idx) => {
      l.intensity = 18 + Math.sin(elapsed * 3.1 + idx * 1.8) * 4.5;
    });
    roofPulseMats.forEach((m, idx) => {
      m.emissiveIntensity = 1.25 + Math.sin(elapsed * 2.6 + idx * 1.1) * 0.35;
    });
    railMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 2.8) * 0.32;
    innerRingMat.opacity = 0.18 + Math.sin(elapsed * 2.2) * 0.08 + skyUniforms.flashAmount.value * 0.4;
    innerRing.scale.setScalar(1 + Math.sin(elapsed * 1.8) * 0.015);

    const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < dustCount; i++) {
      let y = posAttr.getY(i) + dustSpeeds[i] * dt;
      if (y > 12.8) y = 0.4;
      posAttr.setY(i, y);
      posAttr.setX(i, posAttr.getX(i) + Math.sin(elapsed * 0.9 + i) * dt * 0.22);
    }
    posAttr.needsUpdate = true;

    if (skyUniforms.flashAmount.value > 0) {
      skyUniforms.flashAmount.value = Math.max(0, skyUniforms.flashAmount.value - dt * 1.8);
    }
  };

  const flashSky = (color: number, intensity: number) => {
    flashColorObj.setHex(color);
    skyUniforms.flashColor.value.copy(flashColorObj);
    skyUniforms.flashAmount.value = Math.min(0.55, intensity);
  };

  const dispose = () => {
    for (const d of disposables) {
      d.dispose();
    }
  };

  return { group, stadiumId, update, flashSky, dispose };
}
