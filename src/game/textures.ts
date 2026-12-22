import * as THREE from 'three';
import { FighterId } from './types';

export interface EyeBoxNorm {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface SwordLayerAsset {
  texture: THREE.CanvasTexture;
  pivotU: number;
  pivotV: number;
  minXNorm: number;
  maxXNorm: number;
  minYNorm: number;
  maxYNorm: number;
  tipUNorm: number;
  tipVNorm: number;
  angleRad: number;
}

export interface PersibSwordAssets {
  left: SwordLayerAsset;
  right: SwordLayerAsset;
}

export interface CharacterArtAsset {
  baseCanvas: HTMLCanvasElement;
  eyeMaskCanvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  overlayCanvas: HTMLCanvasElement;
  overlayTexture: THREE.CanvasTexture;
  aspect: number;
  eyeBoxes: [EyeBoxNorm, EyeBoxNorm];
  lidColor: string;
  lidShadeColor: string;
  lashColor: string;
  lashGlowColor?: string;
  swords?: PersibSwordAssets;
  psisSword?: SwordLayerAsset;
  baritoSword?: SwordLayerAsset;
}

/**
 * Exact measured pixel-normalized eye regions & cheek palette from each attached image.
 */
const ART_EYE_SPECS: Record<
  FighterId,
  {
    boxes: [EyeBoxNorm, EyeBoxNorm];
    lidColor: string;
    lidShadeColor: string;
    lashColor: string;
    lashGlowColor?: string;
    isEyePixel: (r: number, g: number, b: number, a: number) => boolean;
    stripWhiteBg: boolean;
  }
> = {
  borneo: {
    boxes: [
      { x0: 0.37, x1: 0.565, y0: 0.485, y1: 0.625 },
      { x0: 0.585, x1: 0.775, y0: 0.478, y1: 0.618 },
    ],
    lidColor: '#f67310',
    lidShadeColor: '#b93b0a',
    lashColor: '#451a03',
    lashGlowColor: '#fde047',
    isEyePixel: (r, g, b, a) => a > 180 && r > 228 && g > 188 && b > 125,
    stripWhiteBg: false,
  },
  persib: {
    boxes: [
      { x0: 0.545, x1: 0.695, y0: 0.495, y1: 0.635 },
      { x0: 0.695, x1: 0.825, y0: 0.515, y1: 0.642 },
    ],
    lidColor: '#1d4ed8',
    lidShadeColor: '#172554',
    lashColor: '#0c4a6e',
    lashGlowColor: '#67e8f9',
    isEyePixel: (r, g, b, a) => a > 180 && r > 175 && g > 225 && b > 235,
    stripWhiteBg: false,
  },
  persija: {
    boxes: [
      { x0: 0.405, x1: 0.59, y0: 0.468, y1: 0.572 },
      { x0: 0.6, x1: 0.788, y0: 0.468, y1: 0.572 },
    ],
    lidColor: '#c82628',
    lidShadeColor: '#7f1d1d',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 175 && g > 175 && b > 175 && Math.max(r, g, b) - Math.min(r, g, b) < 42,
    stripWhiteBg: true,
  },
  psis: {
    boxes: [
      { x0: 0.36, x1: 0.535, y0: 0.485, y1: 0.59 },
      { x0: 0.615, x1: 0.78, y0: 0.465, y1: 0.565 },
    ],
    lidColor: '#f8fafc',
    lidShadeColor: '#cbd5e1',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 220 && g > 220 && b > 220,
    stripWhiteBg: false,
  },
  barito: {
    boxes: [
      { x0: 0.36, x1: 0.53, y0: 0.495, y1: 0.59 },
      { x0: 0.62, x1: 0.78, y0: 0.485, y1: 0.58 },
    ],
    lidColor: '#facc15',
    lidShadeColor: '#ca8a04',
    lashColor: '#0f172a',
    lashGlowColor: '#fef08a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 220 && g > 220 && b > 210,
    stripWhiteBg: false,
  },
  psim: {
    boxes: [
      { x0: 0.28, x1: 0.46, y0: 0.49, y1: 0.62 },
      { x0: 0.54, x1: 0.72, y0: 0.49, y1: 0.62 },
    ],
    lidColor: '#1d4ed8',
    lidShadeColor: '#1e3a8a',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  persipura: {
    boxes: [
      { x0: 0.28, x1: 0.45, y0: 0.56, y1: 0.68 },
      { x0: 0.55, x1: 0.72, y0: 0.56, y1: 0.68 },
    ],
    lidColor: '#dc2626',
    lidShadeColor: '#7f1d1d',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  sriwijaya: {
    boxes: [
      { x0: 0.24, x1: 0.43, y0: 0.5, y1: 0.62 },
      { x0: 0.57, x1: 0.76, y0: 0.5, y1: 0.62 },
    ],
    lidColor: '#facc15',
    lidShadeColor: '#b45309',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  semen_padang: {
    boxes: [
      { x0: 0.24, x1: 0.43, y0: 0.52, y1: 0.64 },
      { x0: 0.57, x1: 0.76, y0: 0.52, y1: 0.64 },
    ],
    lidColor: '#eab308',
    lidShadeColor: '#b91c1c',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  persela: {
    boxes: [
      { x0: 0.22, x1: 0.41, y0: 0.5, y1: 0.62 },
      { x0: 0.59, x1: 0.78, y0: 0.5, y1: 0.62 },
    ],
    lidColor: '#7dd3fc',
    lidShadeColor: '#0284c7',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  psms: {
    boxes: [
      { x0: 0.21, x1: 0.39, y0: 0.49, y1: 0.61 },
      { x0: 0.53, x1: 0.71, y0: 0.49, y1: 0.61 },
    ],
    lidColor: '#16a34a',
    lidShadeColor: '#14532d',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  persikota: {
    boxes: [
      { x0: 0.22, x1: 0.44, y0: 0.42, y1: 0.56 },
      { x0: 0.56, x1: 0.78, y0: 0.42, y1: 0.56 },
    ],
    lidColor: '#1e3a8a',
    lidShadeColor: '#0f172a',
    lashColor: '#0f172a',
    isEyePixel: () => false,
    stripWhiteBg: false,
  },
  gresik: {
    boxes: [
      { x0: 0.24, x1: 0.42, y0: 0.36, y1: 0.49 },
      { x0: 0.54, x1: 0.72, y0: 0.36, y1: 0.49 },
    ],
    lidColor: '#facc15',
    lidShadeColor: '#0284c7',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  pskc: {
    boxes: [
      { x0: 0.21, x1: 0.4, y0: 0.5, y1: 0.63 },
      { x0: 0.58, x1: 0.77, y0: 0.5, y1: 0.63 },
    ],
    lidColor: '#10b981',
    lidShadeColor: '#0f172a',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  persiraja: {
    boxes: [
      { x0: 0.32, x1: 0.5, y0: 0.49, y1: 0.61 },
      { x0: 0.6, x1: 0.78, y0: 0.49, y1: 0.61 },
    ],
    lidColor: '#dc2626',
    lidShadeColor: '#7f1d1d',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  persita: {
    boxes: [
      { x0: 0.19, x1: 0.34, y0: 0.44, y1: 0.56 },
      { x0: 0.52, x1: 0.67, y0: 0.44, y1: 0.56 },
    ],
    lidColor: '#6d28d9',
    lidShadeColor: '#4c1d95',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  persebaya: {
    boxes: [
      { x0: 0.2, x1: 0.38, y0: 0.36, y1: 0.52 },
      { x0: 0.58, x1: 0.76, y0: 0.36, y1: 0.52 },
    ],
    lidColor: '#15803d',
    lidShadeColor: '#14532d',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  dewa_united: {
    boxes: [
      { x0: 0.28, x1: 0.45, y0: 0.44, y1: 0.55 },
      { x0: 0.56, x1: 0.73, y0: 0.44, y1: 0.55 },
    ],
    lidColor: '#1e293b',
    lidShadeColor: '#0f172a',
    lashColor: '#0c4a6e',
    lashGlowColor: '#67e8f9',
    isEyePixel: (r, g, b, a) => a > 180 && r > 185 && g > 220 && b > 225,
    stripWhiteBg: false,
  },
  arema: {
    boxes: [
      { x0: 0.21, x1: 0.39, y0: 0.5, y1: 0.64 },
      { x0: 0.58, x1: 0.76, y0: 0.5, y1: 0.64 },
    ],
    lidColor: '#1d4ed8',
    lidShadeColor: '#1e3a8a',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  bhayangkara: {
    boxes: [
      { x0: 0.25, x1: 0.4, y0: 0.43, y1: 0.54 },
      { x0: 0.59, x1: 0.74, y0: 0.43, y1: 0.54 },
    ],
    lidColor: '#facc15',
    lidShadeColor: '#a16207',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  garudayaksa: {
    boxes: [
      { x0: 0.32, x1: 0.42, y0: 0.44, y1: 0.55 },
      { x0: 0.58, x1: 0.68, y0: 0.44, y1: 0.55 },
    ],
    lidColor: '#dc2626',
    lidShadeColor: '#7f1d1d',
    lashColor: '#0f172a',
    lashGlowColor: '#fde68a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  nusantara: {
    boxes: [
      { x0: 0.14, x1: 0.45, y0: 0.37, y1: 0.6 },
      { x0: 0.55, x1: 0.86, y0: 0.37, y1: 0.6 },
    ],
    lidColor: '#14532d',
    lidShadeColor: '#052e16',
    lashColor: '#0f172a',
    isEyePixel: () => false,
    stripWhiteBg: false,
  },
  adhyaksa: {
    boxes: [
      { x0: 0.19, x1: 0.33, y0: 0.42, y1: 0.54 },
      { x0: 0.52, x1: 0.66, y0: 0.42, y1: 0.54 },
    ],
    lidColor: '#1d4ed8',
    lidShadeColor: '#1e3a8a',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  pss: {
    boxes: [
      { x0: 0.2, x1: 0.35, y0: 0.44, y1: 0.59 },
      { x0: 0.52, x1: 0.67, y0: 0.44, y1: 0.59 },
    ],
    lidColor: '#15803d',
    lidShadeColor: '#14532d',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  madura: {
    boxes: [
      { x0: 0.22, x1: 0.38, y0: 0.46, y1: 0.59 },
      { x0: 0.6, x1: 0.76, y0: 0.46, y1: 0.59 },
    ],
    lidColor: '#dc2626',
    lidShadeColor: '#991b1b',
    lashColor: '#0f172a',
    isEyePixel: (r, g, b, a) => a > 180 && r > 225 && g > 225 && b > 225,
    stripWhiteBg: false,
  },
  persik_kediri: {
    boxes: [
      { x0: 0.26, x1: 0.41, y0: 0.46, y1: 0.58 },
      { x0: 0.58, x1: 0.73, y0: 0.46, y1: 0.58 },
    ],
    lidColor: '#7e22ce',
    lidShadeColor: '#4c1d95',
    lashColor: '#0c4a6e',
    lashGlowColor: '#a5f3fc',
    isEyePixel: (r, g, b, a) => a > 180 && r > 185 && g > 225 && b > 235,
    stripWhiteBg: false,
  },
  ...(() => {
    const std = (lidColor: string, lidShadeColor: string, y0 = 0.42, y1 = 0.55) => ({
      boxes: [
        { x0: 0.22, x1: 0.41, y0, y1 },
        { x0: 0.59, x1: 0.78, y0, y1 },
      ] as [EyeBoxNorm, EyeBoxNorm],
      lidColor,
      lidShadeColor,
      lashColor: '#0f172a',
      isEyePixel: (r: number, g: number, b: number, a: number) =>
        a > 180 && r > 225 && g > 225 && b > 225,
      stripWhiteBg: false,
    });
    const noBlink = (lidColor: string, lidShadeColor: string) => ({
      boxes: [
        { x0: 0.22, x1: 0.4, y0: 0.42, y1: 0.54 },
        { x0: 0.6, x1: 0.78, y0: 0.42, y1: 0.54 },
      ] as [EyeBoxNorm, EyeBoxNorm],
      lidColor,
      lidShadeColor,
      lashColor: '#0f172a',
      isEyePixel: () => false,
      stripWhiteBg: false,
    });
    return {
      eu_aek: std('#eab308', '#a16207', 0.49, 0.62),
      eu_arsenal: noBlink('#dc2626', '#7f1d1d'),
      eu_arsenal_petir: {
        ...noBlink('#38bdf8', '#dc2626'),
        lashGlowColor: '#67e8f9',
      },
      eu_aston_villa: std('#7e1d3f', '#4c1125', 0.36, 0.48),
      eu_atletico: std('#dc2626', '#7f1d1d', 0.42, 0.54),
      eu_barcelona: std('#1e3a8a', '#0f172a', 0.36, 0.47),
      eu_bayern: std('#dc2626', '#7f1d1d', 0.4, 0.52),
      eu_bodo: std('#facc15', '#a16207', 0.55, 0.68),
      eu_dortmund: std('#facc15', '#a16207', 0.45, 0.58),
      eu_brugge: std('#1d4ed8', '#0f172a', 0.41, 0.54),
      eu_como: std('#0284c7', '#1e3a8a', 0.41, 0.54),
      eu_fenerbahce: std('#1e3a8a', '#0f172a', 0.44, 0.56),
      eu_feyenoord: std('#dc2626', '#7f1d1d', 0.42, 0.54),
      eu_galatasaray: std('#b91c1c', '#7f1d1d', 0.41, 0.54),
      eu_inter: std('#1d4ed8', '#0f172a', 0.4, 0.53),
      eu_lask: std('#15803d', '#0f172a', 0.5, 0.64),
      eu_leipzig: std('#dc2626', '#991b1b', 0.43, 0.56),
      eu_lens: std('#dc2626', '#a16207', 0.37, 0.48),
      eu_lille: std('#dc2626', '#1e3a8a', 0.38, 0.51),
      eu_liverpool: std('#dc2626', '#7f1d1d', 0.36, 0.49),
      eu_man_city: std('#38bdf8', '#0369a1', 0.46, 0.59),
      eu_man_utd: std('#dc2626', '#7f1d1d', 0.44, 0.58),
      eu_napoli: std('#0ea5e9', '#0369a1', 0.35, 0.47),
      eu_psg: std('#1e3a8a', '#0f172a', 0.36, 0.47),
      eu_porto: std('#1d4ed8', '#1e3a8a', 0.34, 0.46),
      eu_psv: std('#dc2626', '#991b1b', 0.41, 0.54),
      eu_betis: std('#16a34a', '#14532d', 0.4, 0.52),
      eu_real_madrid: {
        ...std('#e2e8f0', '#94a3b8', 0.41, 0.56),
        lashGlowColor: '#67e8f9',
      },
      eu_roma: std('#991b1b', '#7f1d1d', 0.42, 0.54),
      eu_sabah: std('#ec4899', '#831843', 0.41, 0.53),
      eu_shakhtar: std('#f97316', '#9a3412', 0.39, 0.52),
      eu_slavia: std('#dc2626', '#991b1b', 0.41, 0.54),
      eu_bratislava: std('#38bdf8', '#0369a1', 0.44, 0.57),
      eu_sporting: std('#16a34a', '#14532d', 0.4, 0.54),
      eu_stuttgart: std('#dc2626', '#991b1b', 0.43, 0.56),
      eu_viking: std('#1e3a8a', '#0f172a', 0.47, 0.62),
      eu_villarreal: std('#facc15', '#a16207', 0.48, 0.6),
    };
  })(),
};

/**
 * Loads the EXACT user-attached PNG at crisp resolution, preserves RGBA transparency
 * (or removes connected white background + bottom flat gray shadow via BFS flood fill),
 * crops tightly around the character while transforming exact eye coordinates,
 * and builds a pixel-accurate eye-mask canvas for seamless animated blinking!
 */
export function loadExactCharacterAsset(
  id: FighterId,
  url: string,
  maxAnisotropy: number
): Promise<CharacterArtAsset> {
  const spec = ART_EYE_SPECS[id];
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const targetMax = 960;
      const scale = Math.min(1, targetMax / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const rawCanvas = document.createElement('canvas');
      rawCanvas.width = w;
      rawCanvas.height = h;
      const rctx = rawCanvas.getContext('2d', { willReadFrequently: true });
      if (!rctx) {
        reject(new Error('Could not acquire 2D canvas context'));
        return;
      }
      rctx.drawImage(img, 0, 0, w, h);
      const imageData = rctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Remove connected outer white background + flat gray sticker shadow (Persija only)
      if (spec.stripWhiteBg) {
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isBg = (x: number, y: number): boolean => {
          const i = (y * w + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 24) return true;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC - minC;
          if (r > 234 && g > 234 && b > 234 && sat < 24) return true;
          // Strip flat neutral gray oval sticker shadow touching bottom exterior of Persija
          if (y > Math.floor(h * 0.76) && sat < 18 && minC > 112) return true;
          return false;
        };

        const push = (x: number, y: number) => {
          const p = y * w + x;
          if (visited[p] || !isBg(x, y)) return;
          visited[p] = 1;
          queue[tail++] = p;
        };
        for (let x = 0; x < w; x++) {
          push(x, 0);
          push(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          push(0, y);
          push(w - 1, y);
        }
        while (head < tail) {
          const p = queue[head++];
          const x = p % w;
          const y = (p - x) / w;
          data[p * 4 + 3] = 0;
          if (x > 0) push(x - 1, y);
          if (x < w - 1) push(x + 1, y);
          if (y > 0) push(x, y - 1);
          if (y < h - 1) push(x, y + 1);
        }

        // Smooth 1px outer anti-aliasing fringe removal
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const p = y * w + x;
            if (visited[p]) continue;
            const nVis = visited[p - 1] + visited[p + 1] + visited[p - w] + visited[p + w];
            if (nVis > 0) {
              const i = p * 4;
              const bright = (data[i] + data[i + 1] + data[i + 2]) / 3;
              if (bright > 215 && Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) < 30) {
                data[i + 3] = Math.round(data[i + 3] * (1 - Math.min(0.88, nVis * 0.24)));
              }
            }
          }
        }
        rctx.putImageData(imageData, 0, 0);
      }

      // Clean faint translucent sticker ground shadow beneath PSIS so only the real 3D contact shadow shows
      if (id === 'psis') {
        const yStart = Math.floor(h * 0.8);
        for (let y = yStart; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const a = data[i + 3];
            if (a > 0 && a < 185) {
              const bright = Math.max(data[i], data[i + 1], data[i + 2]);
              if (bright < 52) {
                data[i + 3] = 0;
              }
            }
          }
        }
        rctx.putImageData(imageData, 0, 0);
      }

      // Compute tight bounding box of character pixels
      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 28) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      const pad = 8;
      minX = Math.max(0, minX - pad);
      minY = Math.max(0, minY - pad);
      maxX = Math.min(w - 1, maxX + pad);
      maxY = Math.min(h - 1, maxY + pad);
      const cw = Math.max(1, maxX - minX + 1);
      const ch = Math.max(1, maxY - minY + 1);

      // Copy tight-cropped art onto immutable baseCanvas
      const baseCanvas = document.createElement('canvas');
      baseCanvas.width = cw;
      baseCanvas.height = ch;
      const bctx = baseCanvas.getContext('2d')!;
      bctx.drawImage(rawCanvas, minX, minY, cw, ch, 0, 0, cw, ch);

      // Transform normalized eye boxes from full image coords -> cropped coords
      const transformBox = (b: EyeBoxNorm): EyeBoxNorm => ({
        x0: Math.max(0, (b.x0 * w - minX) / cw),
        x1: Math.min(1, (b.x1 * w - minX) / cw),
        y0: Math.max(0, (b.y0 * h - minY) / ch),
        y1: Math.min(1, (b.y1 * h - minY) / ch),
      });
      const eyeBoxes: [EyeBoxNorm, EyeBoxNorm] = [
        transformBox(spec.boxes[0]),
        transformBox(spec.boxes[1]),
      ];

      // Build pixel-exact eye mask inside the transformed eye boxes!
      // Only actual glowing/white eye pixels are flagged so blinking never clips feathers/shields/flowers.
      const eyeMaskCanvas = document.createElement('canvas');
      eyeMaskCanvas.width = cw;
      eyeMaskCanvas.height = ch;
      const mctx = eyeMaskCanvas.getContext('2d')!;
      const bData = bctx.getImageData(0, 0, cw, ch).data;
      const maskImg = mctx.createImageData(cw, ch);
      const mData = maskImg.data;

      for (const box of eyeBoxes) {
        const px0 = Math.max(0, Math.floor(box.x0 * cw));
        const px1 = Math.min(cw - 1, Math.ceil(box.x1 * cw));
        const py0 = Math.max(0, Math.floor(box.y0 * ch));
        const py1 = Math.min(ch - 1, Math.ceil(box.y1 * ch));

        for (let y = py0; y <= py1; y++) {
          for (let x = px0; x <= px1; x++) {
            const idx = (y * cw + x) * 4;
            if (spec.isEyePixel(bData[idx], bData[idx + 1], bData[idx + 2], bData[idx + 3])) {
              mData[idx] = 255;
              mData[idx + 1] = 255;
              mData[idx + 2] = 255;
              mData[idx + 3] = 255;
            }
          }
        }
      }
      mctx.putImageData(maskImg, 0, 0);

      // Slightly dilate mask by 2px smoothly so eyelids cover soft inner glows cleanly
      const dilate = document.createElement('canvas');
      dilate.width = cw;
      dilate.height = ch;
      const dctx = dilate.getContext('2d')!;
      const offsets = [
        [0, 0],
        [-2, 0],
        [2, 0],
        [0, -2],
        [0, 2],
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ];
      for (const [ox, oy] of offsets) {
        dctx.drawImage(eyeMaskCanvas, ox, oy);
      }

      // Live transparent eyelid overlay canvas (drawn ONLY inside eye mask when blinking!)
      const overlayCanvas = document.createElement('canvas');
      overlayCanvas.width = Math.min(512, cw);
      overlayCanvas.height = Math.min(512, ch);

      // For Persib Bandung, precisely separate both exact katana swords into articulated layers
      // so each sword pivots authentically from its real gold guard/grip while keeping the exact artwork!
      let swords: PersibSwordAssets | undefined;
      if (id === 'persib') {
        swords = extractPersibDualSwords(baseCanvas, maxAnisotropy);
      }

      // For PSIS Semarang, separate the carved Javanese pusaka sword anchored at its golden guard
      let psisSword: SwordLayerAsset | undefined;
      if (id === 'psis') {
        psisSword = extractPsisPusakaSword(baseCanvas, maxAnisotropy);
      }

      // For Barito Putera, separate the electrified golden mech-pusaka sword anchored at its handle grip
      let baritoSword: SwordLayerAsset | undefined;
      if (id === 'barito') {
        baritoSword = extractBaritoGoldenSword(baseCanvas, maxAnisotropy);
      }

      const texture = new THREE.CanvasTexture(baseCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, maxAnisotropy);
      texture.needsUpdate = true;

      const overlayTexture = new THREE.CanvasTexture(overlayCanvas);
      overlayTexture.colorSpace = THREE.SRGBColorSpace;
      overlayTexture.anisotropy = Math.min(4, maxAnisotropy);
      overlayTexture.needsUpdate = true;

      resolve({
        baseCanvas,
        eyeMaskCanvas: dilate,
        texture,
        overlayCanvas,
        overlayTexture,
        aspect: cw / ch,
        eyeBoxes,
        lidColor: spec.lidColor,
        lidShadeColor: spec.lidShadeColor,
        lashColor: spec.lashColor,
        lashGlowColor: spec.lashGlowColor,
        swords,
        psisSword,
        baritoSword,
      });
    };
    img.onerror = () => reject(new Error(`Failed to load character art: ${url}`));
    img.src = url;
  });
}

function pointInPolygon(x: number, y: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Separates Persib Bandung's two exact katana swords from the tight-cropped PNG
 * using measured pixel-accurate polygons, builds tight-cropped textures anchored at each
 * sword's real gold guard/grip pivot, and smoothly heals the tiny wing overlap left behind
 * when the left blade swings away.
 */
function extractPersibDualSwords(
  baseCanvas: HTMLCanvasElement,
  maxAnisotropy: number
): PersibSwordAssets {
  const cw = baseCanvas.width;
  const ch = baseCanvas.height;
  const bctx = baseCanvas.getContext('2d', { willReadFrequently: true })!;
  const bodyImg = bctx.getImageData(0, 0, cw, ch);
  const src = new Uint8ClampedArray(bodyImg.data);
  const dst = bodyImg.data;

  // Measured normalized polygons enclosing each complete katana (blade + gold guard + handle + pommel)
  const leftPolyNorm: Array<[number, number]> = [
    [0.0, 0.14],
    [0.044, 0.14],
    [0.118, 0.31],
    [0.215, 0.495],
    [0.292, 0.618],
    [0.378, 0.695],
    [0.415, 0.785],
    [0.452, 0.865],
    [0.455, 0.99],
    [0.382, 0.99],
    [0.36, 0.88],
    [0.328, 0.805],
    [0.275, 0.745],
    [0.205, 0.645],
    [0.112, 0.495],
    [0.024, 0.335],
    [0.0, 0.25],
  ];

  // Right katana sits almost wholly in open air; inner edge hugs the outer outline past the gold visor beak
  const rightPolyNorm: Array<[number, number]> = [
    [0.952, 0.0],
    [1.0, 0.0],
    [1.0, 0.23],
    [0.976, 0.45],
    [0.946, 0.62],
    [0.958, 0.785],
    [0.885, 0.815],
    [0.868, 0.955],
    [0.812, 0.955],
    [0.832, 0.785],
    [0.846, 0.66],
    [0.916, 0.612],
    [0.913, 0.495],
    [0.922, 0.36],
    [0.925, 0.21],
  ];

  const leftPoly = leftPolyNorm.map(([u, v]): [number, number] => [u * cw, v * ch]);
  const rightPoly = rightPolyNorm.map(([u, v]): [number, number] => [u * cw, v * ch]);

  const cutMask = new Uint8Array(cw * ch);

  const buildSword = (
    poly: Array<[number, number]>,
    pivotU: number,
    pivotV: number,
    tipU: number,
    tipV: number,
    isLeft: boolean
  ): SwordLayerAsset => {
    let minX = cw;
    let minY = ch;
    let maxX = 0;
    let maxY = 0;
    for (const [px, py] of poly) {
      if (px < minX) minX = Math.floor(px);
      if (py < minY) minY = Math.floor(py);
      if (px > maxX) maxX = Math.ceil(px);
      if (py > maxY) maxY = Math.ceil(py);
    }
    minX = Math.max(0, minX - 2);
    minY = Math.max(0, minY - 2);
    maxX = Math.min(cw - 1, maxX + 2);
    maxY = Math.min(ch - 1, maxY + 2);

    const sw = Math.max(1, maxX - minX + 1);
    const sh = Math.max(1, maxY - minY + 1);
    const sCanvas = document.createElement('canvas');
    sCanvas.width = sw;
    sCanvas.height = sh;
    const sctx = sCanvas.getContext('2d')!;
    const sImg = sctx.createImageData(sw, sh);
    const sData = sImg.data;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (!pointInPolygon(x, y, poly)) continue;
        const p = y * cw + x;
        const idx = p * 4;
        const a = src[idx + 3];
        if (a < 10) continue;

        // Protect golden beak tip pixels on the right edge if they happen to stray inside the inner boundary
        if (!isLeft && y > ch * 0.38 && y < ch * 0.56 && x < cw * 0.922) {
          const r = src[idx];
          const g = src[idx + 1];
          const b = src[idx + 2];
          if (r > 155 && g > 115 && b < 95) continue;
        }

        const outIdx = ((y - minY) * sw + (x - minX)) * 4;
        sData[outIdx] = src[idx];
        sData[outIdx + 1] = src[idx + 1];
        sData[outIdx + 2] = src[idx + 2];
        sData[outIdx + 3] = a;

        // Clear sword pixel from the body canvas (leave subtle wing fill pass below for left crossing)
        dst[idx + 3] = 0;
        cutMask[p] = isLeft ? 1 : 2;
      }
    }

    sctx.putImageData(sImg, 0, 0);

    const tex = new THREE.CanvasTexture(sCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, maxAnisotropy);
    tex.needsUpdate = true;

    const dx = (tipU - pivotU) * cw;
    const dy = (pivotV - tipV) * ch;
    return {
      texture: tex,
      pivotU,
      pivotV,
      minXNorm: minX / cw,
      maxXNorm: (maxX + 1) / cw,
      minYNorm: minY / ch,
      maxYNorm: (maxY + 1) / ch,
      tipUNorm: tipU,
      tipVNorm: tipV,
      angleRad: Math.atan2(dy, dx),
    };
  };

  const left = buildSword(leftPoly, 0.358, 0.765, 0.017, 0.18, true);
  const right = buildSword(rightPoly, 0.871, 0.725, 0.985, 0.035, false);

  // Seamlessly heal the narrow strip where the left sword blade crossed over the blue-silver wing
  // by sampling the closest surviving opaque pixels horizontally on both sides of the cut.
  for (let y = Math.floor(ch * 0.48); y <= Math.floor(ch * 0.78); y++) {
    for (let x = Math.floor(cw * 0.08); x <= Math.floor(cw * 0.34); x++) {
      const p = y * cw + x;
      if (cutMask[p] !== 1) continue;

      let lx = x - 1;
      let lDist = 0;
      while (lx >= 0 && lDist < 42 && (cutMask[y * cw + lx] === 1 || dst[(y * cw + lx) * 4 + 3] < 160)) {
        lx--;
        lDist++;
      }
      let rx = x + 1;
      let rDist = 0;
      while (rx < cw && rDist < 42 && (cutMask[y * cw + rx] === 1 || dst[(y * cw + rx) * 4 + 3] < 160)) {
        rx++;
        rDist++;
      }

      const lValid = lx >= 0 && lDist < 42 && dst[(y * cw + lx) * 4 + 3] >= 160;
      const rValid = rx < cw && rDist < 42 && dst[(y * cw + rx) * 4 + 3] >= 160;
      if (!lValid || !rValid) continue;

      // Only fill if both neighboring opaque edges are cool wing/armor tones (never fill transparent sky gaps)
      const li = (y * cw + lx) * 4;
      const ri = (y * cw + rx) * 4;
      const t = (lDist + 1) / (lDist + rDist + 2);
      const out = p * 4;
      dst[out] = Math.round(dst[li] * (1 - t) + dst[ri] * t);
      dst[out + 1] = Math.round(dst[li + 1] * (1 - t) + dst[ri + 1] * t);
      dst[out + 2] = Math.round(dst[li + 2] * (1 - t) + dst[ri + 2] * t);
      dst[out + 3] = 255;
    }
  }

  bctx.putImageData(bodyImg, 0, 0);
  return { left, right };
}

/**
 * Separates PSIS Semarang's carved wooden-and-gold pusaka sword anchored at its golden guard,
 * and smoothly heals the lower white sphere & batik waist band directly behind it so PSIS
 * remains completely seamless mid-swing.
 */
function extractPsisPusakaSword(
  baseCanvas: HTMLCanvasElement,
  maxAnisotropy: number
): SwordLayerAsset {
  const cw = baseCanvas.width;
  const ch = baseCanvas.height;
  const bctx = baseCanvas.getContext('2d', { willReadFrequently: true })!;
  const bodyImg = bctx.getImageData(0, 0, cw, ch);
  const src = new Uint8ClampedArray(bodyImg.data);
  const dst = bodyImg.data;

  // Exact polygon hugging the curved pommel, gold crossguard, carved wooden body, and gold tip chape
  const swordPolyNorm: Array<[number, number]> = [
    [0.004, 0.68],
    [0.075, 0.648],
    [0.185, 0.648],
    [0.258, 0.662],
    [0.34, 0.692],
    [0.455, 0.74],
    [0.62, 0.788],
    [0.76, 0.832],
    [0.895, 0.878],
    [0.996, 0.902],
    [0.996, 0.946],
    [0.92, 0.978],
    [0.85, 0.988],
    [0.715, 0.942],
    [0.555, 0.89],
    [0.42, 0.84],
    [0.305, 0.802],
    [0.22, 0.78],
    [0.145, 0.752],
    [0.055, 0.794],
    [0.004, 0.77],
  ];

  const poly = swordPolyNorm.map(([u, v]): [number, number] => [u * cw, v * ch]);

  let minX = cw;
  let minY = ch;
  let maxX = 0;
  let maxY = 0;
  for (const [px, py] of poly) {
    if (px < minX) minX = Math.floor(px);
    if (py < minY) minY = Math.floor(py);
    if (px > maxX) maxX = Math.ceil(px);
    if (py > maxY) maxY = Math.ceil(py);
  }
  minX = Math.max(0, minX - 2);
  minY = Math.max(0, minY - 2);
  maxX = Math.min(cw - 1, maxX + 2);
  maxY = Math.min(ch - 1, maxY + 2);

  const sw = Math.max(1, maxX - minX + 1);
  const sh = Math.max(1, maxY - minY + 1);
  const sCanvas = document.createElement('canvas');
  sCanvas.width = sw;
  sCanvas.height = sh;
  const sctx = sCanvas.getContext('2d')!;
  const sImg = sctx.createImageData(sw, sh);
  const sData = sImg.data;
  const cutMask = new Uint8Array(cw * ch);

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!pointInPolygon(x, y, poly)) continue;
      const p = y * cw + x;
      const idx = p * 4;
      const a = src[idx + 3];
      if (a < 10) continue;

      const outIdx = ((y - minY) * sw + (x - minX)) * 4;
      sData[outIdx] = src[idx];
      sData[outIdx + 1] = src[idx + 1];
      sData[outIdx + 2] = src[idx + 2];
      sData[outIdx + 3] = a;

      dst[idx + 3] = 0;
      cutMask[p] = 1;
    }
  }
  sctx.putImageData(sImg, 0, 0);

  // Seamlessly heal the narrow horizontal curve on PSIS's white lower belly & batik waist
  // by blending closest surviving opaque pixels vertically above and below inside the sphere body.
  for (let x = Math.floor(cw * 0.16); x <= Math.floor(cw * 0.85); x++) {
    for (let y = minY; y <= maxY; y++) {
      const p = y * cw + x;
      if (cutMask[p] !== 1) continue;

      let ty = y - 1;
      let tDist = 0;
      while (ty >= 0 && tDist < 95 && (cutMask[ty * cw + x] === 1 || dst[(ty * cw + x) * 4 + 3] < 180)) {
        ty--;
        tDist++;
      }
      let by = y + 1;
      let bDist = 0;
      while (by < ch && bDist < 95 && (cutMask[by * cw + x] === 1 || dst[(by * cw + x) * 4 + 3] < 180)) {
        by++;
        bDist++;
      }

      const tValid = ty >= 0 && tDist < 95 && dst[(ty * cw + x) * 4 + 3] >= 180;
      const bValid = by < ch && bDist < 95 && dst[(by * cw + x) * 4 + 3] >= 180;
      if (!tValid || !bValid) continue;

      const ti = (ty * cw + x) * 4;
      const bi = (by * cw + x) * 4;
      const ratio = (tDist + 1) / (tDist + bDist + 2);
      const out = p * 4;
      dst[out] = Math.round(dst[ti] * (1 - ratio) + dst[bi] * ratio);
      dst[out + 1] = Math.round(dst[ti + 1] * (1 - ratio) + dst[bi + 1] * ratio);
      dst[out + 2] = Math.round(dst[ti + 2] * (1 - ratio) + dst[bi + 2] * ratio);
      dst[out + 3] = 255;
    }
  }

  bctx.putImageData(bodyImg, 0, 0);

  const tex = new THREE.CanvasTexture(sCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;

  const pivotU = 0.185;
  const pivotV = 0.708;
  const tipU = 0.988;
  const tipV = 0.922;
  const dx = (tipU - pivotU) * cw;
  const dy = (pivotV - tipV) * ch;

  return {
    texture: tex,
    pivotU,
    pivotV,
    minXNorm: minX / cw,
    maxXNorm: (maxX + 1) / cw,
    minYNorm: minY / ch,
    maxYNorm: (maxY + 1) / ch,
    tipUNorm: tipU,
    tipVNorm: tipV,
    angleRad: Math.atan2(dy, dx),
  };
}

/**
 * Generates a procedural Javanese batik parang texture matching PSIS's blangkon & waist sash
 * for the articulated forearm bracer and shoulder cuff.
 */
export function createBatikBracerTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Rich walnut brown batik base
  ctx.fillStyle = '#3b1e0f';
  ctx.fillRect(0, 0, w, h);

  // Diagonal cream parang waves
  ctx.save();
  ctx.strokeStyle = '#f2e0be';
  ctx.lineWidth = 10;
  for (let x = -h; x < w + h; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 28, h * 0.33, x - 6, h * 0.66, x + 22, h);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5c2f16';
  ctx.lineWidth = 3;
  for (let x = -h; x < w + h; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x + 2, 0);
    ctx.bezierCurveTo(x + 30, h * 0.33, x - 4, h * 0.66, x + 24, h);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle gold diamond floral dots between parang ribbons
  ctx.fillStyle = '#d9a441';
  for (let x = 18; x < w; x += 36) {
    for (let y = 26; y < h; y += 38) {
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8e9c8';
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a441';
    }
  }

  // Dark walnut + antique gold stitched trim borders along top and bottom cuffs
  ctx.fillStyle = '#241108';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, 12, w, 4);
  ctx.fillRect(0, h - 16, w, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Separates Barito Putera's electrified golden mech-pusaka sword anchored at its handle grip,
 * and smoothly heals the yellow belly & woven golden sash directly behind the blade.
 */
function extractBaritoGoldenSword(
  baseCanvas: HTMLCanvasElement,
  maxAnisotropy: number
): SwordLayerAsset {
  const cw = baseCanvas.width;
  const ch = baseCanvas.height;
  const bctx = baseCanvas.getContext('2d', { willReadFrequently: true })!;
  const bodyImg = bctx.getImageData(0, 0, cw, ch);
  const src = new Uint8ClampedArray(bodyImg.data);
  const dst = bodyImg.data;

  const swordPolyNorm: Array<[number, number]> = [
    [0.012, 0.7],
    [0.055, 0.675],
    [0.145, 0.69],
    [0.245, 0.72],
    [0.345, 0.752],
    [0.5, 0.79],
    [0.68, 0.835],
    [0.855, 0.88],
    [0.996, 0.925],
    [0.996, 0.96],
    [0.87, 0.985],
    [0.72, 0.965],
    [0.56, 0.92],
    [0.4, 0.868],
    [0.26, 0.822],
    [0.2, 0.858],
    [0.155, 0.848],
    [0.145, 0.792],
    [0.06, 0.758],
    [0.012, 0.735],
  ];

  const poly = swordPolyNorm.map(([u, v]): [number, number] => [u * cw, v * ch]);

  let minX = cw;
  let minY = ch;
  let maxX = 0;
  let maxY = 0;
  for (const [px, py] of poly) {
    if (px < minX) minX = Math.floor(px);
    if (py < minY) minY = Math.floor(py);
    if (px > maxX) maxX = Math.ceil(px);
    if (py > maxY) maxY = Math.ceil(py);
  }
  minX = Math.max(0, minX - 2);
  minY = Math.max(0, minY - 2);
  maxX = Math.min(cw - 1, maxX + 2);
  maxY = Math.min(ch - 1, maxY + 2);

  const sw = Math.max(1, maxX - minX + 1);
  const sh = Math.max(1, maxY - minY + 1);
  const sCanvas = document.createElement('canvas');
  sCanvas.width = sw;
  sCanvas.height = sh;
  const sctx = sCanvas.getContext('2d')!;
  const sImg = sctx.createImageData(sw, sh);
  const sData = sImg.data;
  const cutMask = new Uint8Array(cw * ch);

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!pointInPolygon(x, y, poly)) continue;
      const p = y * cw + x;
      const idx = p * 4;
      const a = src[idx + 3];
      if (a < 10) continue;

      const outIdx = ((y - minY) * sw + (x - minX)) * 4;
      sData[outIdx] = src[idx];
      sData[outIdx + 1] = src[idx + 1];
      sData[outIdx + 2] = src[idx + 2];
      sData[outIdx + 3] = a;

      dst[idx + 3] = 0;
      cutMask[p] = 1;
    }
  }
  sctx.putImageData(sImg, 0, 0);

  // Heal narrow strip across yellow body & golden sash behind sword
  for (let x = Math.floor(cw * 0.14); x <= Math.floor(cw * 0.86); x++) {
    for (let y = minY; y <= maxY; y++) {
      const p = y * cw + x;
      if (cutMask[p] !== 1) continue;

      let ty = y - 1;
      let tDist = 0;
      while (ty >= 0 && tDist < 95 && (cutMask[ty * cw + x] === 1 || dst[(ty * cw + x) * 4 + 3] < 180)) {
        ty--;
        tDist++;
      }
      let by = y + 1;
      let bDist = 0;
      while (by < ch && bDist < 95 && (cutMask[by * cw + x] === 1 || dst[(by * cw + x) * 4 + 3] < 180)) {
        by++;
        bDist++;
      }

      const tValid = ty >= 0 && tDist < 95 && dst[(ty * cw + x) * 4 + 3] >= 180;
      const bValid = by < ch && bDist < 95 && dst[(by * cw + x) * 4 + 3] >= 180;
      if (!tValid || !bValid) continue;

      const ti = (ty * cw + x) * 4;
      const bi = (by * cw + x) * 4;
      const ratio = (tDist + 1) / (tDist + bDist + 2);
      const out = p * 4;
      dst[out] = Math.round(dst[ti] * (1 - ratio) + dst[bi] * ratio);
      dst[out + 1] = Math.round(dst[ti + 1] * (1 - ratio) + dst[bi + 1] * ratio);
      dst[out + 2] = Math.round(dst[ti + 2] * (1 - ratio) + dst[bi + 2] * ratio);
      dst[out + 3] = 255;
    }
  }
  bctx.putImageData(bodyImg, 0, 0);

  const tex = new THREE.CanvasTexture(sCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;

  const pivotU = 0.145;
  const pivotV = 0.722;
  const tipU = 0.992;
  const tipV = 0.935;
  const dx = (tipU - pivotU) * cw;
  const dy = (pivotV - tipV) * ch;

  return {
    texture: tex,
    pivotU,
    pivotV,
    minXNorm: minX / cw,
    maxXNorm: (maxX + 1) / cw,
    minYNorm: minY / ch,
    maxYNorm: (maxY + 1) / ch,
    tipUNorm: tipU,
    tipVNorm: tipV,
    angleRad: Math.atan2(dy, dx),
  };
}

/**
 * Generates a black, crimson & gold Dayak beaded motif texture matching Barito Putera's headband
 * for his articulated forearm bracer and shoulder cuff.
 */
export function createDayakBracerTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1610';
  ctx.fillRect(0, 0, w, h);

  // Diagonal gold lattice diamonds
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 6;
  for (let x = -h; x < w + h; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 64, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 64, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Crimson & ivory beaded centers inside each diamond
  for (let x = 22; x < w; x += 44) {
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(x, 42);
    ctx.lineTo(x + 14, 64);
    ctx.lineTo(x, 86);
    ctx.lineTo(x - 14, 64);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(x, 64, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Woven gold trim cuff borders
  ctx.fillStyle = '#92400e';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 12, w, 5);
  ctx.fillRect(0, h - 17, w, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a sharp, energy-streaked tapered alpha texture for 3D sword slash crescent ribbons.
 */
export function createSlashTrailTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  // Horizontal taper: sharp bright leading head on right -> fading wispy tail on left
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1); // 0 inner, 1 outer edge
    // Blade edge bright near outer 0.72..0.92 with crisp falloff
    const edgeProfile = Math.exp(-Math.pow((v - 0.78) / 0.22, 2));
    const coreLine = Math.exp(-Math.pow((v - 0.84) / 0.06, 2));
    const streakWave = 0.72 + 0.28 * Math.sin(v * 26.0);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1); // 0 tail -> 1 head
      const lengthProfile = Math.pow(u, 0.75) * Math.pow(1 - Math.max(0, u - 0.9) / 0.1, 0.7);
      const streak = streakWave * (0.78 + 0.22 * Math.sin(u * 22.0 + v * 14.0));
      const intensity = Math.min(1, (edgeProfile * 0.82 * streak + coreLine * 0.95) * lengthProfile);
      const idx = (y * w + x) * 4;
      d[idx] = Math.min(255, Math.round(145 + coreLine * 110));
      d[idx + 1] = Math.min(255, Math.round(225 + coreLine * 30));
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(intensity * 255);
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws smooth top & bottom animated eyelids strictly clipped to the exact pixel eye mask.
 * blinkAmount: 0 (open) -> 1 (fully closed).
 */
export function drawEyelidOverlay(asset: CharacterArtAsset, blinkAmount: number): void {
  const { overlayCanvas, eyeMaskCanvas, eyeBoxes, lidColor, lidShadeColor, lashColor, lashGlowColor } = asset;
  const w = overlayCanvas.width;
  const h = overlayCanvas.height;
  const ctx = overlayCanvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);
  if (blinkAmount <= 0.02) {
    asset.overlayTexture.needsUpdate = true;
    return;
  }

  const clamped = Math.max(0, Math.min(1, blinkAmount));

  // First draw the exact eye mask
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(eyeMaskCanvas, 0, 0, w, h);

  // Paint shaded curved eyelid sweeps strictly inside the eye mask!
  ctx.globalCompositeOperation = 'source-in';

  for (const box of eyeBoxes) {
    const bx = box.x0 * w - 4;
    const by = box.y0 * h - 4;
    const bw = (box.x1 - box.x0) * w + 8;
    const bh = (box.y1 - box.y0) * h + 8;

    const topCloseH = bh * Math.min(0.68, clamped * 0.66);
    const botCloseH = bh * Math.min(0.42, clamped * 0.4);

    // Upper eyelid gradient
    const topGrad = ctx.createLinearGradient(bx, by, bx, by + topCloseH);
    topGrad.addColorStop(0, lidColor);
    topGrad.addColorStop(1, lidShadeColor);
    ctx.fillStyle = topGrad;
    ctx.fillRect(bx, by, bw, topCloseH);

    // Lower eyelid subtle rise
    const botGrad = ctx.createLinearGradient(bx, by + bh, bx, by + bh - botCloseH);
    botGrad.addColorStop(0, lidColor);
    botGrad.addColorStop(1, lidShadeColor);
    ctx.fillStyle = botGrad;
    ctx.fillRect(bx, by + bh - botCloseH, bw, botCloseH);

    // Crisp dark/glowing lash crease line along closing upper eyelid
    const lashY = by + topCloseH;
    ctx.fillStyle = lashColor;
    ctx.fillRect(bx, lashY - 3, bw, 4);
    if (lashGlowColor && clamped > 0.72) {
      ctx.fillStyle = lashGlowColor;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(bx, lashY + 1, bw, 2);
      ctx.globalAlpha = 1;
    }
  }

  ctx.globalCompositeOperation = 'source-over';
  asset.overlayTexture.needsUpdate = true;
}

/**
 * Soft vertical gradient alpha texture for volumetric stadium floodlight cones & shrine beams.
 */
export function createLightBeamTexture(): THREE.CanvasTexture {
  const w = 64;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(255,255,255,0.42)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.16)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createArenaTurfTexture(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#153a28';
  ctx.fillRect(0, 0, size, size);

  const stripeCount = 16;
  const stripeW = size / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(38, 102, 64, 0.58)' : 'rgba(16, 48, 34, 0.58)';
    ctx.fillRect(i * stripeW, 0, stripeW, size);
  }

  for (let i = 0; i < 28000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const alpha = Math.random() * 0.085;
    ctx.fillStyle = Math.random() > 0.45 ? `rgba(125, 195, 125, ${alpha})` : `rgba(8, 22, 14, ${alpha})`;
    ctx.fillRect(x, y, 2, 3);
  }

  const centerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.3);
  centerGlow.addColorStop(0, 'rgba(134, 239, 172, 0.14)');
  centerGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, size, size);

  const vignette = ctx.createRadialGradient(cx, cy, size * 0.16, cx, cy, size * 0.52);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.68, 'rgba(10, 26, 20, 0.08)');
  vignette.addColorStop(1, 'rgba(6, 12, 18, 0.88)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.65)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.44)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.17, 0, Math.PI * 2);
  ctx.stroke();

  const triadColors = ['rgba(249,115,22,0.58)', 'rgba(56,189,248,0.58)', 'rgba(244,63,94,0.58)'];
  for (let i = 0; i < 3; i++) {
    const a0 = (i * Math.PI * 2) / 3 + 0.12;
    const a1 = ((i + 1) * Math.PI * 2) / 3 - 0.12;
    ctx.strokeStyle = triadColors[i];
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.38, a0, a1);
    ctx.stroke();

    const ra = (i * Math.PI * 2) / 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ra) * size * 0.17, cy + Math.sin(ra) * size * 0.17);
    ctx.lineTo(cx + Math.cos(ra) * size * 0.42, cy + Math.sin(ra) * size * 0.42);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.058, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
  ctx.lineWidth = 4;
  ctx.stroke();

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = Math.min(8, maxAnisotropy);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = '#a8a8a8';
  rctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16; i++) {
    rctx.fillStyle = i % 2 === 0 ? '#969696' : '#bcbcbc';
    rctx.fillRect(i * 32, 0, 32, 512);
  }
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = Math.min(4, maxAnisotropy);

  return { colorMap, roughnessMap };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.36)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.78)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.22)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createRuneRingTexture(colorHex: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = colorHex;
    ctx.beginPath();
    ctx.moveTo(-6, -size * 0.36);
    ctx.lineTo(0, -size * 0.47);
    ctx.lineTo(6, -size * 0.36);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
