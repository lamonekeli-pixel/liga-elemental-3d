export type FighterId =
  | 'borneo'
  | 'persib'
  | 'persija'
  | 'psis'
  | 'barito'
  | 'psim'
  | 'persipura'
  | 'sriwijaya'
  | 'semen_padang'
  | 'persela'
  | 'psms'
  | 'persikota'
  | 'gresik'
  | 'pskc'
  | 'persiraja'
  | 'persita'
  | 'persebaya'
  | 'dewa_united'
  | 'arema'
  | 'bhayangkara'
  | 'garudayaksa'
  | 'nusantara'
  | 'adhyaksa'
  | 'pss'
  | 'madura'
  | 'persik_kediri'
  | 'eu_aek'
  | 'eu_arsenal'
  | 'eu_aston_villa'
  | 'eu_atletico'
  | 'eu_barcelona'
  | 'eu_bayern'
  | 'eu_bodo'
  | 'eu_dortmund'
  | 'eu_brugge'
  | 'eu_como'
  | 'eu_fenerbahce'
  | 'eu_feyenoord'
  | 'eu_galatasaray'
  | 'eu_inter'
  | 'eu_lask'
  | 'eu_leipzig'
  | 'eu_lens'
  | 'eu_lille'
  | 'eu_liverpool'
  | 'eu_man_city'
  | 'eu_man_utd'
  | 'eu_napoli'
  | 'eu_psg'
  | 'eu_porto'
  | 'eu_psv'
  | 'eu_betis'
  | 'eu_real_madrid'
  | 'eu_roma'
  | 'eu_sabah'
  | 'eu_shakhtar'
  | 'eu_slavia'
  | 'eu_bratislava'
  | 'eu_sporting'
  | 'eu_stuttgart'
  | 'eu_viking'
  | 'eu_villarreal'
  | 'eu_arsenal_petir';

export type ElementType = 'api' | 'petir' | 'alam' | 'tanah' | 'cahaya';

export type GamePhase = 'title' | 'intro' | 'playing' | 'paused' | 'ended';

export type GameMode = 'duel' | 'royale' | 'ucl';

export type CameraMode = 'dynamic' | 'arena' | 'chase';

export type StadiumId = 'kanjuruhan' | 'bernabeu' | 'old_trafford' | 'etihad' | 'barca';

export const EXCLUSIVE_SHOP_PRICE = 67000;
export const PACK_SHOP_PRICE = 20000;
export const MYTHIC_SHOP_PRICE = 30000;
export const ROBOT_SHOP_PRICE = 260000;
export const EURO_RARE_PRICE = 15000;
export const EURO_EXCLUSIVE_PRICE = 90000;
export const TOTAL_ROUNDS = 3;
export const INITIAL_COINS = 10000;
export const STORAGE_COINS_KEY = 'liga_elemental_coins_v1';
export const STORAGE_UNLOCKED_KEY = 'liga_elemental_unlocked_v1';
export const STORAGE_STADIUM_KEY = 'liga_elemental_stadium_v1';
export const DEFAULT_STADIUM_ID: StadiumId = 'kanjuruhan';

// Update UCL Constants
export const UCL_SPIN_PRICE = 300000;
export const UCL_SPIN_DUPLICATE_CASHBACK = 60000;
export const UCL_SPIN_PITY_LIMIT = 5;
export const UCL_CONSOLATION_COINS = 60000;
export const UCL_DURATION_SEC = 1200; // 20 menit
export const UCL_MIN_ROUNDS = 5;
export const UCL_MAX_ROUNDS = 10;
export const UCL_MVP_UNLOCK_COUNT = 3;
export const STORAGE_UCL_KEY = 'liga_elemental_ucl_v1';

export interface StadiumConfig {
  id: StadiumId;
  order: number;
  name: string;
  shortName: string;
  city: string;
  accentHex: string;
  secondaryHex: string;
  bgColor: number;
  fogColor: number;
  fogDensity: number;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  skyGlow: string;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  keyColor: number;
  keyIntensity: number;
  rimColor: number;
  rimIntensity: number;
  exposure: number;
}

export const STADIUM_CONFIGS: Record<StadiumId, StadiumConfig> = {
  kanjuruhan: {
    id: 'kanjuruhan',
    order: 1,
    name: 'Stadion Kanjuruhan',
    shortName: 'Kanjuruhan',
    city: 'Malang',
    accentHex: '#3b82f6',
    secondaryHex: '#f59e0b',
    bgColor: 0x0b1325,
    fogColor: 0x161f33,
    fogDensity: 0.011,
    skyTop: '#091326',
    skyMid: '#1d2d4e',
    skyHorizon: '#5a3548',
    skyGlow: '#f59e0b',
    hemiSky: 0x93c5fd,
    hemiGround: 0x1c2b22,
    hemiIntensity: 0.82,
    keyColor: 0xfff1d6,
    keyIntensity: 2.2,
    rimColor: 0x60a5fa,
    rimIntensity: 1.1,
    exposure: 1.12,
  },
  bernabeu: {
    id: 'bernabeu',
    order: 2,
    name: 'Santiago Bernabéu',
    shortName: 'Bernabéu',
    city: 'Madrid',
    accentHex: '#f8fafc',
    secondaryHex: '#eab308',
    bgColor: 0x071022,
    fogColor: 0x0f1f3d,
    fogDensity: 0.0095,
    skyTop: '#060c1d',
    skyMid: '#12264d',
    skyHorizon: '#2a4375',
    skyGlow: '#fde68a',
    hemiSky: 0xdbeafe,
    hemiGround: 0x172554,
    hemiIntensity: 0.96,
    keyColor: 0xf8fafc,
    keyIntensity: 2.55,
    rimColor: 0xfde047,
    rimIntensity: 1.05,
    exposure: 1.16,
  },
  old_trafford: {
    id: 'old_trafford',
    order: 3,
    name: 'Old Trafford',
    shortName: 'Old Trafford',
    city: 'Manchester',
    accentHex: '#ef4444',
    secondaryHex: '#f8fafc',
    bgColor: 0x0e0912,
    fogColor: 0x22121d,
    fogDensity: 0.012,
    skyTop: '#0c0710',
    skyMid: '#261422',
    skyHorizon: '#56212c',
    skyGlow: '#f87171',
    hemiSky: 0xfecaca,
    hemiGround: 0x1c1917,
    hemiIntensity: 0.85,
    keyColor: 0xfff0dc,
    keyIntensity: 2.25,
    rimColor: 0xef4444,
    rimIntensity: 1.25,
    exposure: 1.13,
  },
  etihad: {
    id: 'etihad',
    order: 4,
    name: 'Etihad Stadium',
    shortName: 'Etihad',
    city: 'Manchester',
    accentHex: '#38bdf8',
    secondaryHex: '#e0f2fe',
    bgColor: 0x051120,
    fogColor: 0x0b2540,
    fogDensity: 0.01,
    skyTop: '#040e1c',
    skyMid: '#0c2947',
    skyHorizon: '#145275',
    skyGlow: '#7dd3fc',
    hemiSky: 0xbae6fd,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.94,
    keyColor: 0xf0f9ff,
    keyIntensity: 2.45,
    rimColor: 0x38bdf8,
    rimIntensity: 1.35,
    exposure: 1.16,
  },
  barca: {
    id: 'barca',
    order: 5,
    name: 'Stadion Barca',
    shortName: 'Stadion Barca',
    city: 'Barcelona',
    accentHex: '#a50044',
    secondaryHex: '#004d98',
    bgColor: 0x0b102b,
    fogColor: 0x1c1942,
    fogDensity: 0.0105,
    skyTop: '#090d26',
    skyMid: '#212054',
    skyHorizon: '#5c284e',
    skyGlow: '#facc15',
    hemiSky: 0xc7d2fe,
    hemiGround: 0x29172e,
    hemiIntensity: 0.9,
    keyColor: 0xfff3d4,
    keyIntensity: 2.35,
    rimColor: 0x3b82f6,
    rimIntensity: 1.2,
    exposure: 1.15,
  },
};

export const STADIUM_LIST: StadiumConfig[] = [
  STADIUM_CONFIGS.kanjuruhan,
  STADIUM_CONFIGS.bernabeu,
  STADIUM_CONFIGS.old_trafford,
  STADIUM_CONFIGS.etihad,
  STADIUM_CONFIGS.barca,
];

export interface FighterConfig {
  id: FighterId;
  name: string;
  shortName: string;
  city: string;
  imageUrl: string;
  level: number;
  rank: 'Legendary' | 'Mythic' | 'Epic' | 'Rare' | 'Exclusive';
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  skillName: string;
  skillDesc: string;
  element: ElementType;
  elementLabel: string;
  elementTitle: string;
  strongAgainst: ElementType;
  weakAgainst: ElementType;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  primaryColor: number;
  secondaryColor: number;
  accentColor: number;
  aspectRatioHint: number;
  price?: number;
  isExclusive?: boolean;
  isRobot?: boolean;
  region?: 'indonesia' | 'eropa';
  unlockSource?: 'shop' | 'spin' | 'mvp';
}

const ELEMENT_META: Record<
  ElementType,
  { label: string; strongAgainst: ElementType; weakAgainst: ElementType }
> = {
  api: { label: 'Api', strongAgainst: 'alam', weakAgainst: 'petir' },
  petir: { label: 'Petir', strongAgainst: 'api', weakAgainst: 'tanah' },
  alam: { label: 'Alam', strongAgainst: 'tanah', weakAgainst: 'api' },
  tanah: { label: 'Tanah', strongAgainst: 'petir', weakAgainst: 'alam' },
  cahaya: { label: 'Cahaya', strongAgainst: 'tanah', weakAgainst: 'cahaya' },
};

function makeEuroClub(spec: {
  id: FighterId;
  name: string;
  shortName: string;
  city: string;
  level: number;
  rank: FighterConfig['rank'];
  element: ElementType;
  elementTitle: string;
  skillName: string;
  skillDesc: string;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  aspectRatioHint: number;
  price: number;
  isExclusive?: boolean;
  isRobot?: boolean;
  unlockSource?: 'shop' | 'spin' | 'mvp';
}): FighterConfig {
  const em = ELEMENT_META[spec.element];
  return {
    id: spec.id,
    name: spec.name,
    shortName: spec.shortName,
    city: spec.city,
    imageUrl: `./assets/fighters/${spec.id}.png`,
    level: spec.level,
    rank: spec.rank,
    maxHp: spec.hp,
    atk: spec.atk,
    def: spec.def,
    spd: spec.spd,
    skillName: spec.skillName,
    skillDesc: spec.skillDesc,
    element: spec.element,
    elementLabel: em.label,
    elementTitle: spec.elementTitle,
    strongAgainst: em.strongAgainst,
    weakAgainst: em.weakAgainst,
    primaryHex: spec.primaryHex,
    secondaryHex: spec.secondaryHex,
    accentHex: spec.accentHex,
    primaryColor: Number.parseInt(spec.primaryHex.slice(1), 16),
    secondaryColor: Number.parseInt(spec.secondaryHex.slice(1), 16),
    accentColor: Number.parseInt(spec.accentHex.slice(1), 16),
    aspectRatioHint: spec.aspectRatioHint,
    price: spec.price,
    isExclusive: spec.isExclusive,
    isRobot: spec.isRobot,
    region: 'eropa',
    unlockSource: spec.unlockSource,
  };
}

export const FIGHTER_CONFIGS: Record<FighterId, FighterConfig> = {
  borneo: {
    id: 'borneo',
    name: 'Borneo FC',
    shortName: 'Borneo',
    city: 'Samarinda',
    imageUrl: './assets/aistudio/image_3dcf8919.png',
    level: 100,
    rank: 'Legendary',
    maxHp: 100000,
    atk: 9800,
    def: 9500,
    spd: 9700,
    skillName: 'Pesut Mahakam Fury',
    skillDesc: 'Semburan api Mahakam berantai dan pilar magma meledak di bawah lawan.',
    element: 'api',
    elementLabel: 'Api',
    elementTitle: 'Bara Mahakam',
    strongAgainst: 'alam',
    weakAgainst: 'petir',
    primaryHex: '#f97316',
    secondaryHex: '#dc2626',
    accentHex: '#fde047',
    primaryColor: 0xf97316,
    secondaryColor: 0xdc2626,
    accentColor: 0xfde047,
    aspectRatioHint: 1.0,
  },
  persib: {
    id: 'persib',
    name: 'Persib Bandung',
    shortName: 'Persib',
    city: 'Bandung',
    imageUrl: './assets/aistudio/image_1102ff3a.png',
    level: 95,
    rank: 'Mythic',
    maxHp: 95000,
    atk: 9500,
    def: 9800,
    spd: 9200,
    skillName: 'Maung Thunder Strike',
    skillDesc: 'Sambaran halilintar biru dari langit dan tebasan dua pedang listrik.',
    element: 'petir',
    elementLabel: 'Petir',
    elementTitle: 'Halilintar Biru',
    strongAgainst: 'api',
    weakAgainst: 'tanah',
    primaryHex: '#2563eb',
    secondaryHex: '#06b6d4',
    accentHex: '#e0f2fe',
    primaryColor: 0x2563eb,
    secondaryColor: 0x06b6d4,
    accentColor: 0xe0f2fe,
    aspectRatioHint: 1.65,
  },
  persija: {
    id: 'persija',
    name: 'Persija Jakarta',
    shortName: 'Persija',
    city: 'Jakarta',
    imageUrl: './assets/aistudio/image_e652cd72.png',
    level: 90,
    rank: 'Epic',
    maxHp: 90000,
    atk: 9300,
    def: 9000,
    spd: 9600,
    skillName: 'Macan Kemayoran Rage',
    skillDesc: 'Pusaran kelopak merah membara dan cakaran badai angin ke arah lawan.',
    element: 'alam',
    elementLabel: 'Alam',
    elementTitle: 'Badai Kelopak',
    strongAgainst: 'tanah',
    weakAgainst: 'api',
    primaryHex: '#e11d48',
    secondaryHex: '#fb7185',
    accentHex: '#fef08a',
    primaryColor: 0xe11d48,
    secondaryColor: 0xfb7185,
    accentColor: 0xfef08a,
    aspectRatioHint: 1.0,
  },
  psis: {
    id: 'psis',
    name: 'PSIS Semarang',
    shortName: 'PSIS',
    city: 'Semarang',
    imageUrl: './assets/aistudio/image_1a47eb85.png',
    level: 93,
    rank: 'Mythic',
    maxHp: 93000,
    atk: 9450,
    def: 9350,
    spd: 9550,
    skillName: 'Mahesa Jenar Slash',
    skillDesc: 'Tebasan pusaka emas bertuah dan hentakan batu bumi menghancurkan lawan.',
    element: 'tanah',
    elementLabel: 'Tanah',
    elementTitle: 'Pusaka Bumi',
    strongAgainst: 'petir',
    weakAgainst: 'alam',
    primaryHex: '#d97706',
    secondaryHex: '#1e40af',
    accentHex: '#fde68a',
    primaryColor: 0xd97706,
    secondaryColor: 0x1e40af,
    accentColor: 0xfde68a,
    aspectRatioHint: 1.0,
  },
  barito: {
    id: 'barito',
    name: 'Barito Putera',
    shortName: 'Barito',
    city: 'Banjarmasin',
    imageUrl: './assets/aistudio/image_2939a460.png',
    level: 105,
    rank: 'Exclusive',
    maxHp: 108000,
    atk: 10500,
    def: 10200,
    spd: 10100,
    skillName: 'Antasari Golden Blade',
    skillDesc: 'Sabetan pedang petir emas bertuah dan pilar kilat surya yang membelah arena.',
    element: 'cahaya',
    elementLabel: 'Cahaya',
    elementTitle: 'Petir Surya',
    strongAgainst: 'tanah',
    weakAgainst: 'cahaya',
    primaryHex: '#facc15',
    secondaryHex: '#b45309',
    accentHex: '#fef9c3',
    primaryColor: 0xfacc15,
    secondaryColor: 0xb45309,
    accentColor: 0xfef9c3,
    aspectRatioHint: 1.0,
    price: EXCLUSIVE_SHOP_PRICE,
    isExclusive: true,
  },
  psim: {
    id: 'psim',
    name: 'PSIM Yogyakarta',
    shortName: 'PSIM',
    city: 'Yogyakarta',
    imageUrl: './assets/fighters/psim.png',
    level: 88,
    rank: 'Epic',
    maxHp: 88000,
    atk: 8950,
    def: 9100,
    spd: 8800,
    skillName: 'Mataram Stone Slam',
    skillDesc: 'Hentakan batu pusaka keraton Yogyakarta yang meretakkan arena.',
    element: 'tanah',
    elementLabel: 'Tanah',
    elementTitle: 'Batu Mataram',
    strongAgainst: 'petir',
    weakAgainst: 'alam',
    primaryHex: '#2563eb',
    secondaryHex: '#1e3a8a',
    accentHex: '#bfdbfe',
    primaryColor: 0x2563eb,
    secondaryColor: 0x1e3a8a,
    accentColor: 0xbfdbfe,
    aspectRatioHint: 1.139,
    price: PACK_SHOP_PRICE,
  },
  persipura: {
    id: 'persipura',
    name: 'Persipura Jayapura',
    shortName: 'Persipura',
    city: 'Jayapura',
    imageUrl: './assets/fighters/persipura.png',
    level: 92,
    rank: 'Epic',
    maxHp: 92000,
    atk: 9350,
    def: 8900,
    spd: 9500,
    skillName: 'Mutiara Hitam Bolt',
    skillDesc: 'Kilat Mutiara Hitam super cepat dari timur menyambar lawan beruntun.',
    element: 'petir',
    elementLabel: 'Petir',
    elementTitle: 'Kilat Papua',
    strongAgainst: 'api',
    weakAgainst: 'tanah',
    primaryHex: '#dc2626',
    secondaryHex: '#171717',
    accentHex: '#fde68a',
    primaryColor: 0xdc2626,
    secondaryColor: 0x171717,
    accentColor: 0xfde68a,
    aspectRatioHint: 0.961,
    price: PACK_SHOP_PRICE,
  },
  sriwijaya: {
    id: 'sriwijaya',
    name: 'Sriwijaya FC',
    shortName: 'Sriwijaya',
    city: 'Palembang',
    imageUrl: './assets/fighters/sriwijaya.png',
    level: 90,
    rank: 'Epic',
    maxHp: 90000,
    atk: 9200,
    def: 8850,
    spd: 9250,
    skillName: 'Elang Andalas Flare',
    skillDesc: 'Sinar mahkota emas kemaharajaan Sriwijaya yang membelah langit.',
    element: 'cahaya',
    elementLabel: 'Cahaya',
    elementTitle: 'Surya Andalas',
    strongAgainst: 'tanah',
    weakAgainst: 'cahaya',
    primaryHex: '#eab308',
    secondaryHex: '#7f1d1d',
    accentHex: '#fef08a',
    primaryColor: 0xeab308,
    secondaryColor: 0x7f1d1d,
    accentColor: 0xfef08a,
    aspectRatioHint: 0.904,
    price: PACK_SHOP_PRICE,
  },
  semen_padang: {
    id: 'semen_padang',
    name: 'Semen Padang',
    shortName: 'Padang',
    city: 'Padang',
    imageUrl: './assets/fighters/semen_padang.png',
    level: 89,
    rank: 'Epic',
    maxHp: 89000,
    atk: 9150,
    def: 9050,
    spd: 8750,
    skillName: 'Kabau Sirah Charge',
    skillDesc: 'Serudukan api kerbau merah Minangkabau yang meledakkan bara panas.',
    element: 'api',
    elementLabel: 'Api',
    elementTitle: 'Bara Minang',
    strongAgainst: 'alam',
    weakAgainst: 'petir',
    primaryHex: '#b91c1c',
    secondaryHex: '#ca8a04',
    accentHex: '#fde047',
    primaryColor: 0xb91c1c,
    secondaryColor: 0xca8a04,
    accentColor: 0xfde047,
    aspectRatioHint: 1.029,
    price: PACK_SHOP_PRICE,
  },
  persela: {
    id: 'persela',
    name: 'Persela Lamongan',
    shortName: 'Persela',
    city: 'Lamongan',
    imageUrl: './assets/fighters/persela.png',
    level: 82,
    rank: 'Rare',
    maxHp: 82000,
    atk: 8450,
    def: 8300,
    spd: 8700,
    skillName: 'Joko Tingkir Shock',
    skillDesc: 'Sengatan listrik biru muda Laskar Joko Tingkir yang melumpuhkan.',
    element: 'petir',
    elementLabel: 'Petir',
    elementTitle: 'Arus Lamongan',
    strongAgainst: 'api',
    weakAgainst: 'tanah',
    primaryHex: '#38bdf8',
    secondaryHex: '#0284c7',
    accentHex: '#e0f2fe',
    primaryColor: 0x38bdf8,
    secondaryColor: 0x0284c7,
    accentColor: 0xe0f2fe,
    aspectRatioHint: 0.893,
    price: PACK_SHOP_PRICE,
  },
  psms: {
    id: 'psms',
    name: 'PSMS Medan',
    shortName: 'PSMS',
    city: 'Medan',
    imageUrl: './assets/fighters/psms.png',
    level: 88,
    rank: 'Epic',
    maxHp: 87500,
    atk: 8950,
    def: 8700,
    spd: 9150,
    skillName: 'Ayam Kinantan Cyclone',
    skillDesc: 'Badai daun hijau berkecepatan tinggi khas Ayam Kinantan Medan.',
    element: 'alam',
    elementLabel: 'Alam',
    elementTitle: 'Badai Kinantan',
    strongAgainst: 'tanah',
    weakAgainst: 'api',
    primaryHex: '#16a34a',
    secondaryHex: '#14532d',
    accentHex: '#bbf7d0',
    primaryColor: 0x16a34a,
    secondaryColor: 0x14532d,
    accentColor: 0xbbf7d0,
    aspectRatioHint: 1.068,
    price: PACK_SHOP_PRICE,
  },
  persikota: {
    id: 'persikota',
    name: 'Persikota Tangerang',
    shortName: 'Persikota',
    city: 'Tangerang',
    imageUrl: './assets/fighters/persikota.png',
    level: 80,
    rank: 'Rare',
    maxHp: 80500,
    atk: 8300,
    def: 8150,
    spd: 8850,
    skillName: 'Bayi Ajaib Beam',
    skillDesc: 'Sorotan cahaya fokus kuning-biru tajam dari kacamata sang petarung.',
    element: 'cahaya',
    elementLabel: 'Cahaya',
    elementTitle: 'Sinar Benteng',
    strongAgainst: 'tanah',
    weakAgainst: 'cahaya',
    primaryHex: '#facc15',
    secondaryHex: '#1d4ed8',
    accentHex: '#fef9c3',
    primaryColor: 0xfacc15,
    secondaryColor: 0x1d4ed8,
    accentColor: 0xfef9c3,
    aspectRatioHint: 1.007,
    price: PACK_SHOP_PRICE,
  },
  gresik: {
    id: 'gresik',
    name: 'Gresik United',
    shortName: 'Gresik',
    city: 'Gresik',
    imageUrl: './assets/fighters/gresik.png',
    level: 81,
    rank: 'Rare',
    maxHp: 82500,
    atk: 8250,
    def: 8550,
    spd: 8400,
    skillName: 'Joko Samudro Quake',
    skillDesc: 'Gelombang getaran tanah kuning-biru yang mengguncang stadion.',
    element: 'tanah',
    elementLabel: 'Tanah',
    elementTitle: 'Getar Samudro',
    strongAgainst: 'petir',
    weakAgainst: 'alam',
    primaryHex: '#eab308',
    secondaryHex: '#0284c7',
    accentHex: '#fef08a',
    primaryColor: 0xeab308,
    secondaryColor: 0x0284c7,
    accentColor: 0xfef08a,
    aspectRatioHint: 0.965,
    price: PACK_SHOP_PRICE,
  },
  pskc: {
    id: 'pskc',
    name: 'PSKC Cimahi',
    shortName: 'PSKC',
    city: 'Cimahi',
    imageUrl: './assets/fighters/pskc.png',
    level: 80,
    rank: 'Rare',
    maxHp: 80000,
    atk: 8200,
    def: 8250,
    spd: 8650,
    skillName: 'Sangkuriang Gale',
    skillDesc: 'Pusaran angin hijau zamrud yang menyapu pertahanan lawan.',
    element: 'alam',
    elementLabel: 'Alam',
    elementTitle: 'Angin Priangan',
    strongAgainst: 'tanah',
    weakAgainst: 'api',
    primaryHex: '#10b981',
    secondaryHex: '#0f172a',
    accentHex: '#a7f3d0',
    primaryColor: 0x10b981,
    secondaryColor: 0x0f172a,
    accentColor: 0xa7f3d0,
    aspectRatioHint: 0.89,
    price: PACK_SHOP_PRICE,
  },
  persiraja: {
    id: 'persiraja',
    name: 'Persiraja Banda Aceh',
    shortName: 'Persiraja',
    city: 'Banda Aceh',
    imageUrl: './assets/fighters/persiraja.png',
    level: 83,
    rank: 'Rare',
    maxHp: 83500,
    atk: 8650,
    def: 8200,
    spd: 8800,
    skillName: 'Rencong Ember Strike',
    skillDesc: 'Sabetan api membara Laskar Rencong dengan daya serang tajam.',
    element: 'api',
    elementLabel: 'Api',
    elementTitle: 'Api Rencong',
    strongAgainst: 'alam',
    weakAgainst: 'petir',
    primaryHex: '#ef4444',
    secondaryHex: '#991b1b',
    accentHex: '#fde68a',
    primaryColor: 0xef4444,
    secondaryColor: 0x991b1b,
    accentColor: 0xfde68a,
    aspectRatioHint: 1.108,
    price: PACK_SHOP_PRICE,
  },
  persita: {
    id: 'persita',
    name: 'Persita Tangerang',
    shortName: 'Persita',
    city: 'Tangerang',
    imageUrl: './assets/fighters/persita.png',
    level: 94,
    rank: 'Mythic',
    maxHp: 94000,
    atk: 9450,
    def: 9200,
    spd: 9550,
    skillName: 'Pendekar Cisadane Slash',
    skillDesc: 'Pusaran kelopak ungu tajam dari ikat kepala sang pendekar.',
    element: 'alam',
    elementLabel: 'Alam',
    elementTitle: 'Badai Ungu',
    strongAgainst: 'tanah',
    weakAgainst: 'api',
    primaryHex: '#9333ea',
    secondaryHex: '#581c87',
    accentHex: '#e9d5ff',
    primaryColor: 0x9333ea,
    secondaryColor: 0x581c87,
    accentColor: 0xe9d5ff,
    aspectRatioHint: 1.181,
    price: MYTHIC_SHOP_PRICE,
  },
  persebaya: {
    id: 'persebaya',
    name: 'Persebaya Surabaya',
    shortName: 'Persebaya',
    city: 'Surabaya',
    imageUrl: './assets/fighters/persebaya.png',
    level: 96,
    rank: 'Mythic',
    maxHp: 96500,
    atk: 9650,
    def: 9400,
    spd: 9500,
    skillName: 'Bajul Ijo Tempest',
    skillDesc: 'Gelombang badai hijau zamrud ganas khas Bajul Ijo Surabaya.',
    element: 'alam',
    elementLabel: 'Alam',
    elementTitle: 'Angin Bajul',
    strongAgainst: 'tanah',
    weakAgainst: 'api',
    primaryHex: '#16a34a',
    secondaryHex: '#14532d',
    accentHex: '#fde047',
    primaryColor: 0x16a34a,
    secondaryColor: 0x14532d,
    accentColor: 0xfde047,
    aspectRatioHint: 1.026,
    price: MYTHIC_SHOP_PRICE,
  },
  dewa_united: {
    id: 'dewa_united',
    name: 'Dewa United',
    shortName: 'Dewa Mech',
    city: 'Tangerang',
    imageUrl: './assets/fighters/dewa_united.png',
    level: 112,
    rank: 'Exclusive',
    maxHp: 116000,
    atk: 11200,
    def: 10900,
    spd: 10400,
    skillName: 'Aegis Gold Beam',
    skillDesc: 'Tembakan plasma emas dari helm robot futuristik yang menembus pertahanan.',
    element: 'cahaya',
    elementLabel: 'Cahaya',
    elementTitle: 'Surya Mecha',
    strongAgainst: 'tanah',
    weakAgainst: 'cahaya',
    primaryHex: '#eab308',
    secondaryHex: '#1e293b',
    accentHex: '#67e8f9',
    primaryColor: 0xeab308,
    secondaryColor: 0x1e293b,
    accentColor: 0x67e8f9,
    aspectRatioHint: 1.068,
    price: ROBOT_SHOP_PRICE,
    isExclusive: true,
    isRobot: true,
  },
  arema: {
    id: 'arema',
    name: 'Arema FC',
    shortName: 'Arema',
    city: 'Malang',
    imageUrl: './assets/fighters/arema.png',
    level: 95,
    rank: 'Mythic',
    maxHp: 95500,
    atk: 9600,
    def: 9500,
    spd: 9350,
    skillName: 'Singo Edan Thunder',
    skillDesc: 'Raungan petir biru Singo Edan yang menyambar seluruh arena.',
    element: 'petir',
    elementLabel: 'Petir',
    elementTitle: 'Halilintar Singo',
    strongAgainst: 'api',
    weakAgainst: 'tanah',
    primaryHex: '#2563eb',
    secondaryHex: '#991b1b',
    accentHex: '#bae6fd',
    primaryColor: 0x2563eb,
    secondaryColor: 0x991b1b,
    accentColor: 0xbae6fd,
    aspectRatioHint: 0.896,
    price: MYTHIC_SHOP_PRICE,
  },
  bhayangkara: {
    id: 'bhayangkara',
    name: 'Bhayangkara FC',
    shortName: 'Bhayangkara',
    city: 'Bekasi',
    imageUrl: './assets/fighters/bhayangkara.png',
    level: 110,
    rank: 'Exclusive',
    maxHp: 118500,
    atk: 10850,
    def: 11400,
    spd: 9950,
    skillName: 'Titan Guardian Slam',
    skillDesc: 'Hantaman armor robot baja hitam yang meremukkan tanah dan petir lawan.',
    element: 'tanah',
    elementLabel: 'Tanah',
    elementTitle: 'Baja Guardian',
    strongAgainst: 'petir',
    weakAgainst: 'alam',
    primaryHex: '#facc15',
    secondaryHex: '#27272a',
    accentHex: '#38bdf8',
    primaryColor: 0xfacc15,
    secondaryColor: 0x27272a,
    accentColor: 0x38bdf8,
    aspectRatioHint: 1.049,
    price: ROBOT_SHOP_PRICE,
    isExclusive: true,
    isRobot: true,
  },
  garudayaksa: {
    id: 'garudayaksa',
    name: 'Garudayaksa FC',
    shortName: 'Garudayaksa',
    city: 'Indonesia',
    imageUrl: './assets/fighters/garudayaksa.png',
    level: 115,
    rank: 'Exclusive',
    maxHp: 120000,
    atk: 11500,
    def: 11100,
    spd: 11000,
    skillName: 'Cyber Garuda Dive',
    skillDesc: 'Hujaman sayap mekanik bercahaya emas-putih berkecepatan supersonik.',
    element: 'cahaya',
    elementLabel: 'Cahaya',
    elementTitle: 'Sayap Mekanik',
    strongAgainst: 'tanah',
    weakAgainst: 'cahaya',
    primaryHex: '#ef4444',
    secondaryHex: '#eab308',
    accentHex: '#fef9c3',
    primaryColor: 0xef4444,
    secondaryColor: 0xeab308,
    accentColor: 0xfef9c3,
    aspectRatioHint: 1.747,
    price: ROBOT_SHOP_PRICE,
    isExclusive: true,
    isRobot: true,
  },
  nusantara: {
    id: 'nusantara',
    name: 'Nusantara United',
    shortName: 'Nusantara',
    city: 'Nusantara',
    imageUrl: './assets/fighters/nusantara.png',
    level: 93,
    rank: 'Mythic',
    maxHp: 93500,
    atk: 9400,
    def: 9250,
    spd: 9450,
    skillName: 'Rimba Emerald Wave',
    skillDesc: 'Gelombang daun dan angin tropis berenergi emas dari jantung Nusantara.',
    element: 'alam',
    elementLabel: 'Alam',
    elementTitle: 'Angin Rimba',
    strongAgainst: 'tanah',
    weakAgainst: 'api',
    primaryHex: '#22c55e',
    secondaryHex: '#ca8a04',
    accentHex: '#fef08a',
    primaryColor: 0x22c55e,
    secondaryColor: 0xca8a04,
    accentColor: 0xfef08a,
    aspectRatioHint: 0.993,
    price: MYTHIC_SHOP_PRICE,
  },
  adhyaksa: {
    id: 'adhyaksa',
    name: 'Adhyaksa FC',
    shortName: 'Adhyaksa',
    city: 'Tangerang',
    imageUrl: './assets/fighters/adhyaksa.png',
    level: 94,
    rank: 'Mythic',
    maxHp: 94500,
    atk: 9550,
    def: 9300,
    spd: 9300,
    skillName: 'Justice Flame Surge',
    skillDesc: 'Pilar api merah-biru berdaya ledak tinggi yang membakar pertahanan lawan.',
    element: 'api',
    elementLabel: 'Api',
    elementTitle: 'Bara Keadilan',
    strongAgainst: 'alam',
    weakAgainst: 'petir',
    primaryHex: '#dc2626',
    secondaryHex: '#1d4ed8',
    accentHex: '#fde047',
    primaryColor: 0xdc2626,
    secondaryColor: 0x1d4ed8,
    accentColor: 0xfde047,
    aspectRatioHint: 1.146,
    price: MYTHIC_SHOP_PRICE,
  },
  pss: {
    id: 'pss',
    name: 'PSS Sleman',
    shortName: 'PSS Sleman',
    city: 'Sleman',
    imageUrl: './assets/fighters/pss.png',
    level: 95,
    rank: 'Mythic',
    maxHp: 96000,
    atk: 9450,
    def: 9700,
    spd: 9250,
    skillName: 'Merapi Earth Quake',
    skillDesc: 'Gempa vulkanik hijau dari lereng Merapi yang mengguncang stadion.',
    element: 'tanah',
    elementLabel: 'Tanah',
    elementTitle: 'Bumi Merapi',
    strongAgainst: 'petir',
    weakAgainst: 'alam',
    primaryHex: '#10b981',
    secondaryHex: '#065f46',
    accentHex: '#f8fafc',
    primaryColor: 0x10b981,
    secondaryColor: 0x065f46,
    accentColor: 0xf8fafc,
    aspectRatioHint: 1.082,
    price: MYTHIC_SHOP_PRICE,
  },
  madura: {
    id: 'madura',
    name: 'Madura United',
    shortName: 'Madura',
    city: 'Pamekasan',
    imageUrl: './assets/fighters/madura.png',
    level: 96,
    rank: 'Mythic',
    maxHp: 95000,
    atk: 9850,
    def: 9250,
    spd: 9550,
    skillName: 'Sape Kerrab Inferno',
    skillDesc: 'Serudukan api merah-putih berkecepatan tinggi khas Karapan Sapi Madura.',
    element: 'api',
    elementLabel: 'Api',
    elementTitle: 'Bara Sape',
    strongAgainst: 'alam',
    weakAgainst: 'petir',
    primaryHex: '#ef4444',
    secondaryHex: '#92400e',
    accentHex: '#fef2f2',
    primaryColor: 0xef4444,
    secondaryColor: 0x92400e,
    accentColor: 0xfef2f2,
    aspectRatioHint: 0.876,
    price: MYTHIC_SHOP_PRICE,
  },
  persik_kediri: {
    id: 'persik_kediri',
    name: 'Persik Kediri',
    shortName: 'Persik Mech',
    city: 'Kediri',
    imageUrl: './assets/fighters/persik_kediri.png',
    level: 114,
    rank: 'Exclusive',
    maxHp: 117000,
    atk: 11450,
    def: 10800,
    spd: 10950,
    skillName: 'Cyber Tiger Voltage',
    skillDesc: 'Serbuan kilat ungu dari tanduk robot macan yang menyambar beruntun.',
    element: 'petir',
    elementLabel: 'Petir',
    elementTitle: 'Voltase Macan',
    strongAgainst: 'api',
    weakAgainst: 'tanah',
    primaryHex: '#a855f7',
    secondaryHex: '#facc15',
    accentHex: '#67e8f9',
    primaryColor: 0xa855f7,
    secondaryColor: 0xfacc15,
    accentColor: 0x67e8f9,
    aspectRatioHint: 1.055,
    price: ROBOT_SHOP_PRICE,
    isExclusive: true,
    isRobot: true,
  },
  eu_real_madrid: makeEuroClub({
    id: 'eu_real_madrid', name: 'Real Madrid', shortName: 'Real Madrid', city: 'Madrid',
    level: 114, rank: 'Exclusive', element: 'cahaya', elementTitle: 'Mahkota Mecha',
    skillName: 'Los Blancos Crown Beam', skillDesc: 'Pancaran sinar mahkota emas dari armor putih futuristik Bernabéu.',
    hp: 118000, atk: 11400, def: 11000, spd: 10900,
    primaryHex: '#eab308', secondaryHex: '#1d4ed8', accentHex: '#67e8f9',
    aspectRatioHint: 0.838, price: UCL_SPIN_PRICE, isExclusive: true, isRobot: true, unlockSource: 'spin',
  }),
  eu_arsenal_petir: {
    id: 'eu_arsenal_petir',
    name: 'Arsenal Mode Petir',
    shortName: 'Arsenal Petir',
    city: 'London',
    imageUrl: './assets/fighters/eu_arsenal.png',
    level: 116,
    rank: 'Exclusive',
    maxHp: 120000,
    atk: 11550,
    def: 11100,
    spd: 11200,
    skillName: 'Gunners Thunder Storm',
    skillDesc: 'Meriam petir biru-kuning berdaya hancur tinggi khusus juara MVP UCL.',
    element: 'petir',
    elementLabel: 'Petir',
    elementTitle: 'Halilintar Meriam',
    strongAgainst: 'api',
    weakAgainst: 'tanah',
    primaryHex: '#38bdf8',
    secondaryHex: '#dc2626',
    accentHex: '#fde047',
    primaryColor: 0x38bdf8,
    secondaryColor: 0xdc2626,
    accentColor: 0xfde047,
    aspectRatioHint: 1.028,
    isExclusive: true,
    region: 'eropa',
    unlockSource: 'mvp',
  },
  eu_barcelona: makeEuroClub({
    id: 'eu_barcelona', name: 'FC Barcelona', shortName: 'Barcelona', city: 'Barcelona',
    level: 106, rank: 'Exclusive', element: 'cahaya', elementTitle: 'Sinar Blaugrana',
    skillName: 'Blaugrana Solar Pulse', skillDesc: 'Gelombang cahaya biru-merah ikonik yang menyinari seluruh stadion.',
    hp: 109000, atk: 10700, def: 10300, spd: 10500,
    primaryHex: '#a50044', secondaryHex: '#004d98', accentHex: '#facc15',
    aspectRatioHint: 1.028, price: EURO_EXCLUSIVE_PRICE, isExclusive: true,
  }),
  eu_bayern: makeEuroClub({
    id: 'eu_bayern', name: 'Bayern München', shortName: 'Bayern', city: 'München',
    level: 105, rank: 'Exclusive', element: 'api', elementTitle: 'Bara Bavaria',
    skillName: 'Mia San Mia Inferno', skillDesc: 'Hantaman api merah Bavaria berintensitas tinggi tanpa ampun.',
    hp: 110000, atk: 10800, def: 10400, spd: 10100,
    primaryHex: '#dc2626', secondaryHex: '#1e3a8a', accentHex: '#fef08a',
    aspectRatioHint: 1.037, price: EURO_EXCLUSIVE_PRICE, isExclusive: true,
  }),
  eu_man_city: makeEuroClub({
    id: 'eu_man_city', name: 'Manchester City', shortName: 'Man City', city: 'Manchester',
    level: 105, rank: 'Exclusive', element: 'petir', elementTitle: 'Arus Etihad',
    skillName: 'Sky Blue Overdrive', skillDesc: 'Sengatan listrik biru langit super presisi dari tengah lapangan.',
    hp: 108000, atk: 10750, def: 10350, spd: 10600,
    primaryHex: '#38bdf8', secondaryHex: '#0c4a6e', accentHex: '#e0f2fe',
    aspectRatioHint: 1.047, price: EURO_EXCLUSIVE_PRICE, isExclusive: true,
  }),
  eu_liverpool: makeEuroClub({
    id: 'eu_liverpool', name: 'Liverpool FC', shortName: 'Liverpool', city: 'Liverpool',
    level: 104, rank: 'Exclusive', element: 'api', elementTitle: 'Api Anfield',
    skillName: 'Anfield Crimson Burst', skillDesc: 'Kobaran semangat merah Anfield yang menghujani lawan dengan bara.',
    hp: 107500, atk: 10650, def: 10100, spd: 10450,
    primaryHex: '#ef4444', secondaryHex: '#7f1d1d', accentHex: '#fde047',
    aspectRatioHint: 1.038, price: EURO_EXCLUSIVE_PRICE, isExclusive: true,
  }),
  eu_psg: makeEuroClub({
    id: 'eu_psg', name: 'Paris SG', shortName: 'PSG', city: 'Paris',
    level: 104, rank: 'Exclusive', element: 'petir', elementTitle: 'Kilat Paris',
    skillName: 'Parc Voltage Strike', skillDesc: 'Sambaran petir cepat dari menara Paris yang membelah arena.',
    hp: 106500, atk: 10600, def: 10050, spd: 10700,
    primaryHex: '#2563eb', secondaryHex: '#be123c', accentHex: '#e0f2fe',
    aspectRatioHint: 1.047, price: EURO_EXCLUSIVE_PRICE, isExclusive: true,
  }),
  eu_arsenal: makeEuroClub({
    id: 'eu_arsenal', name: 'Arsenal', shortName: 'Arsenal', city: 'London',
    level: 97, rank: 'Mythic', element: 'api', elementTitle: 'Meriam Merah',
    skillName: 'Gunners Cannon Blast', skillDesc: 'Tembakan meriam api merah akurat yang mengguncang lawan.',
    hp: 97000, atk: 9800, def: 9450, spd: 9650,
    primaryHex: '#dc2626', secondaryHex: '#f8fafc', accentHex: '#fde047',
    aspectRatioHint: 1.028, price: MYTHIC_SHOP_PRICE,
  }),
  eu_atletico: makeEuroClub({
    id: 'eu_atletico', name: 'Atlético Madrid', shortName: 'Atlético', city: 'Madrid',
    level: 95, rank: 'Mythic', element: 'tanah', elementTitle: 'Benteng Madrid',
    skillName: 'Rojiblanco Wall Crash', skillDesc: 'Tebasan baja kokoh dari pertahanan granit ibu kota.',
    hp: 98000, atk: 9450, def: 9900, spd: 9200,
    primaryHex: '#ef4444', secondaryHex: '#1e3a8a', accentHex: '#f8fafc',
    aspectRatioHint: 1.028, price: MYTHIC_SHOP_PRICE,
  }),
  eu_dortmund: makeEuroClub({
    id: 'eu_dortmund', name: 'B. Dortmund', shortName: 'Dortmund', city: 'Dortmund',
    level: 96, rank: 'Mythic', element: 'petir', elementTitle: 'Tembok Kuning',
    skillName: 'Signal Volt Surge', skillDesc: 'Gelombang listrik kuning-hitam secepat kilat dari tribun selatan.',
    hp: 95500, atk: 9750, def: 9250, spd: 9800,
    primaryHex: '#facc15', secondaryHex: '#18181b', accentHex: '#fef08a',
    aspectRatioHint: 1.047, price: MYTHIC_SHOP_PRICE,
  }),
  eu_inter: makeEuroClub({
    id: 'eu_inter', name: 'Inter Milan', shortName: 'Inter', city: 'Milan',
    level: 97, rank: 'Mythic', element: 'petir', elementTitle: 'Petir Nerazzurri',
    skillName: 'Nerazzurri Storm', skillDesc: 'Badai halilintar biru-hitam tajam khas San Siro.',
    hp: 97500, atk: 9650, def: 9700, spd: 9450,
    primaryHex: '#2563eb', secondaryHex: '#0f172a', accentHex: '#93c5fd',
    aspectRatioHint: 1.047, price: MYTHIC_SHOP_PRICE,
  }),
  eu_man_utd: makeEuroClub({
    id: 'eu_man_utd', name: 'Manchester United', shortName: 'Man Utd', city: 'Manchester',
    level: 96, rank: 'Mythic', element: 'api', elementTitle: 'Bara Setan Merah',
    skillName: 'Old Trafford Blaze', skillDesc: 'Ledakan api merah klasik dari Teater Impian Manchester.',
    hp: 96500, atk: 9700, def: 9400, spd: 9550,
    primaryHex: '#dc2626', secondaryHex: '#18181b', accentHex: '#facc15',
    aspectRatioHint: 1.047, price: MYTHIC_SHOP_PRICE,
  }),
  eu_napoli: makeEuroClub({
    id: 'eu_napoli', name: 'Napoli', shortName: 'Napoli', city: 'Napoli',
    level: 95, rank: 'Mythic', element: 'petir', elementTitle: 'Petir Azzurri',
    skillName: 'Vesuvius Blue Bolt', skillDesc: 'Sambaran kilat biru cerah dari teluk Napoli yang mematikan.',
    hp: 94500, atk: 9650, def: 9300, spd: 9600,
    primaryHex: '#0ea5e9', secondaryHex: '#0c4a6e', accentHex: '#e0f2fe',
    aspectRatioHint: 1.047, price: MYTHIC_SHOP_PRICE,
  }),
  eu_porto: makeEuroClub({
    id: 'eu_porto', name: 'FC Porto', shortName: 'Porto', city: 'Porto',
    level: 94, rank: 'Mythic', element: 'petir', elementTitle: 'Naga Biru',
    skillName: 'Dragão Thunder Wave', skillDesc: 'Semburan listrik biru sang naga Atlantik.',
    hp: 94000, atk: 9450, def: 9500, spd: 9400,
    primaryHex: '#1d4ed8', secondaryHex: '#f8fafc', accentHex: '#bae6fd',
    aspectRatioHint: 1.057, price: MYTHIC_SHOP_PRICE,
  }),
  eu_sporting: makeEuroClub({
    id: 'eu_sporting', name: 'Sporting CP', shortName: 'Sporting', city: 'Lisbon',
    level: 94, rank: 'Mythic', element: 'alam', elementTitle: 'Singa Hijau',
    skillName: 'Alvalade Gale', skillDesc: 'Pusaran angin hijau Lisbon yang lincah dan bertenaga.',
    hp: 93500, atk: 9550, def: 9250, spd: 9650,
    primaryHex: '#16a34a', secondaryHex: '#14532d', accentHex: '#f8fafc',
    aspectRatioHint: 1.047, price: MYTHIC_SHOP_PRICE,
  }),
  eu_roma: makeEuroClub({
    id: 'eu_roma', name: 'AS Roma', shortName: 'Roma', city: 'Roma',
    level: 94, rank: 'Mythic', element: 'tanah', elementTitle: 'Legiun Roma',
    skillName: 'Colosseum Quake', skillDesc: 'Hentakan batu kuno Colosseum yang mengguncang tanah arena.',
    hp: 95000, atk: 9450, def: 9600, spd: 9250,
    primaryHex: '#991b1b', secondaryHex: '#eab308', accentHex: '#fde047',
    aspectRatioHint: 1.057, price: MYTHIC_SHOP_PRICE,
  }),
  eu_galatasaray: makeEuroClub({
    id: 'eu_galatasaray', name: 'Galatasaray', shortName: 'Galatasaray', city: 'Istanbul',
    level: 95, rank: 'Mythic', element: 'api', elementTitle: 'Singa Istanbul',
    skillName: 'Aslan Flame Roar', skillDesc: 'Raungan api kuning-merah membara yang menyapu lawan.',
    hp: 95500, atk: 9650, def: 9300, spd: 9500,
    primaryHex: '#b91c1c', secondaryHex: '#eab308', accentHex: '#fef08a',
    aspectRatioHint: 1.047, price: MYTHIC_SHOP_PRICE,
  }),
  eu_fenerbahce: makeEuroClub({
    id: 'eu_fenerbahce', name: 'Fenerbahçe', shortName: 'Fenerbahçe', city: 'Istanbul',
    level: 94, rank: 'Mythic', element: 'cahaya', elementTitle: 'Surya Kenari',
    skillName: 'Bosphorus Flare', skillDesc: 'Kilatan cahaya kuning-navy dari selat Bosphorus.',
    hp: 94000, atk: 9500, def: 9400, spd: 9400,
    primaryHex: '#facc15', secondaryHex: '#1e3a8a', accentHex: '#fef9c3',
    aspectRatioHint: 1.028, price: MYTHIC_SHOP_PRICE,
  }),
  eu_aston_villa: makeEuroClub({
    id: 'eu_aston_villa', name: 'Aston Villa', shortName: 'Aston Villa', city: 'Birmingham',
    level: 94, rank: 'Mythic', element: 'tanah', elementTitle: 'Singa Claret',
    skillName: 'Villa Park Slam', skillDesc: 'Hantaman tanah berenergi biru-merah marun yang tangguh.',
    hp: 95000, atk: 9400, def: 9550, spd: 9350,
    primaryHex: '#7e1d3f', secondaryHex: '#38bdf8', accentHex: '#fde047',
    aspectRatioHint: 1.037, price: MYTHIC_SHOP_PRICE,
  }),
  eu_viking: makeEuroClub({
    id: 'eu_viking', name: 'Viking FK', shortName: 'Viking FK', city: 'Stavanger',
    level: 95, rank: 'Mythic', element: 'tanah', elementTitle: 'Tanduk Nordik',
    skillName: 'Nordic Horn Breaker', skillDesc: 'Serudukan helm tanduk Viking yang menghancurkan perisai lawan.',
    hp: 96500, atk: 9600, def: 9550, spd: 9350,
    primaryHex: '#1e3a8a', secondaryHex: '#d97706', accentHex: '#e2e8f0',
    aspectRatioHint: 0.866, price: MYTHIC_SHOP_PRICE,
  }),
  eu_villarreal: makeEuroClub({
    id: 'eu_villarreal', name: 'Villarreal', shortName: 'Villarreal', city: 'Villarreal',
    level: 94, rank: 'Mythic', element: 'cahaya', elementTitle: 'Kapal Selam Emas',
    skillName: 'Yellow Sub Torpedo', skillDesc: 'Sinar torpedo kuning berdaya ledak tinggi dari kapal selam mini.',
    hp: 94500, atk: 9550, def: 9450, spd: 9400,
    primaryHex: '#facc15', secondaryHex: '#1e40af', accentHex: '#fef08a',
    aspectRatioHint: 0.878, price: MYTHIC_SHOP_PRICE,
  }),
  eu_brugge: makeEuroClub({
    id: 'eu_brugge', name: 'Club Brugge', shortName: 'Brugge', city: 'Bruges',
    level: 89, rank: 'Epic', element: 'petir', elementTitle: 'Kilat Bruges',
    skillName: 'Flanders Bolt', skillDesc: 'Sambaran arus listrik biru-hitam cepat khas Belgia.',
    hp: 89000, atk: 9050, def: 8900, spd: 9100,
    primaryHex: '#2563eb', secondaryHex: '#0f172a', accentHex: '#bae6fd',
    aspectRatioHint: 1.028, price: PACK_SHOP_PRICE,
  }),
  eu_como: makeEuroClub({
    id: 'eu_como', name: 'Como 1907', shortName: 'Como', city: 'Como',
    level: 87, rank: 'Epic', element: 'alam', elementTitle: 'Angin Danau Como',
    skillName: 'Lario Breeze Wave', skillDesc: 'Gelombang angin sejuk biru-putih yang mengejutkan lawan.',
    hp: 87500, atk: 8800, def: 8900, spd: 9050,
    primaryHex: '#0284c7', secondaryHex: '#1e3a8a', accentHex: '#f8fafc',
    aspectRatioHint: 1.084, price: PACK_SHOP_PRICE,
  }),
  eu_feyenoord: makeEuroClub({
    id: 'eu_feyenoord', name: 'Feyenoord', shortName: 'Feyenoord', city: 'Rotterdam',
    level: 90, rank: 'Epic', element: 'api', elementTitle: 'Bara De Kuip',
    skillName: 'Rotterdam Ember', skillDesc: 'Tebasan api merah-putih bersemangat tinggi dari Rotterdam.',
    hp: 90000, atk: 9150, def: 8850, spd: 9050,
    primaryHex: '#dc2626', secondaryHex: '#f8fafc', accentHex: '#fde68a',
    aspectRatioHint: 1.028, price: PACK_SHOP_PRICE,
  }),
  eu_leipzig: makeEuroClub({
    id: 'eu_leipzig', name: 'RB Leipzig', shortName: 'Leipzig', city: 'Leipzig',
    level: 91, rank: 'Epic', element: 'api', elementTitle: 'Banteng Merah',
    skillName: 'Red Bull Charge', skillDesc: 'Serudukan api merah-putih berkecepatan tinggi.',
    hp: 91000, atk: 9250, def: 8900, spd: 9300,
    primaryHex: '#e11d48', secondaryHex: '#f8fafc', accentHex: '#fde047',
    aspectRatioHint: 1.057, price: PACK_SHOP_PRICE,
  }),
  eu_lille: makeEuroClub({
    id: 'eu_lille', name: 'Lille OSC', shortName: 'Lille', city: 'Lille',
    level: 89, rank: 'Epic', element: 'api', elementTitle: 'Taring Dogues',
    skillName: 'Dogues Flame Dash', skillDesc: 'Hantaman api merah-biru gesit khas Les Dogues.',
    hp: 89000, atk: 9000, def: 8850, spd: 9150,
    primaryHex: '#dc2626', secondaryHex: '#1e3a8a', accentHex: '#f8fafc',
    aspectRatioHint: 1.057, price: PACK_SHOP_PRICE,
  }),
  eu_psv: makeEuroClub({
    id: 'eu_psv', name: 'PSV Eindhoven', shortName: 'PSV', city: 'Eindhoven',
    level: 91, rank: 'Epic', element: 'petir', elementTitle: 'Arus Phillips',
    skillName: 'Eindhoven Spark', skillDesc: 'Gelombang listrik merah-putih cepat berdaya kejut tinggi.',
    hp: 90500, atk: 9200, def: 8950, spd: 9200,
    primaryHex: '#ef4444', secondaryHex: '#f8fafc', accentHex: '#bae6fd',
    aspectRatioHint: 1.047, price: PACK_SHOP_PRICE,
  }),
  eu_betis: makeEuroClub({
    id: 'eu_betis', name: 'Real Betis', shortName: 'Real Betis', city: 'Sevilla',
    level: 90, rank: 'Epic', element: 'alam', elementTitle: 'Daun Sevilla',
    skillName: 'Heliopolis Cyclone', skillDesc: 'Badai kelopak hijau-putih anggun penuh tenaga.',
    hp: 89500, atk: 9050, def: 8950, spd: 9100,
    primaryHex: '#16a34a', secondaryHex: '#f8fafc', accentHex: '#fde047',
    aspectRatioHint: 1.038, price: PACK_SHOP_PRICE,
  }),
  eu_shakhtar: makeEuroClub({
    id: 'eu_shakhtar', name: 'Shakhtar', shortName: 'Shakhtar', city: 'Donetsk',
    level: 90, rank: 'Epic', element: 'api', elementTitle: 'Bara Oranye',
    skillName: 'Donbass Fire Wave', skillDesc: 'Ledakan bara oranye-hitam tajam dari tambang api.',
    hp: 89500, atk: 9150, def: 8800, spd: 9150,
    primaryHex: '#f97316', secondaryHex: '#18181b', accentHex: '#fde047',
    aspectRatioHint: 1.057, price: PACK_SHOP_PRICE,
  }),
  eu_bodo: makeEuroClub({
    id: 'eu_bodo', name: 'Bodø/Glimt', shortName: 'Bodø/Glimt', city: 'Bodø',
    level: 89, rank: 'Epic', element: 'petir', elementTitle: 'Kilat Arktik',
    skillName: 'Arctic Beanie Bolt', skillDesc: 'Sengatan listrik kuning terang dari kutub utara Norwegia.',
    hp: 88500, atk: 9000, def: 8850, spd: 9250,
    primaryHex: '#facc15', secondaryHex: '#18181b', accentHex: '#e0f2fe',
    aspectRatioHint: 0.857, price: PACK_SHOP_PRICE,
  }),
  eu_lask: makeEuroClub({
    id: 'eu_lask', name: 'LASK', shortName: 'LASK', city: 'Linz',
    level: 88, rank: 'Epic', element: 'tanah', elementTitle: 'Topi Alpen',
    skillName: 'Alpine Feather Slam', skillDesc: 'Hentakan batu pegunungan Alpen dari balik topi hijau.',
    hp: 89500, atk: 8850, def: 9200, spd: 8750,
    primaryHex: '#15803d', secondaryHex: '#18181b', accentHex: '#e2e8f0',
    aspectRatioHint: 0.95, price: PACK_SHOP_PRICE,
  }),
  eu_aek: makeEuroClub({
    id: 'eu_aek', name: 'AEK Athens', shortName: 'AEK', city: 'Athens',
    level: 83, rank: 'Rare', element: 'cahaya', elementTitle: 'Elang Athena',
    skillName: 'Parthenon Gleam', skillDesc: 'Sinar emas klasik Yunani yang menyilaukan lawan.',
    hp: 83000, atk: 8500, def: 8250, spd: 8550,
    primaryHex: '#eab308', secondaryHex: '#18181b', accentHex: '#fef08a',
    aspectRatioHint: 1.028, price: EURO_RARE_PRICE,
  }),
  eu_lens: makeEuroClub({
    id: 'eu_lens', name: 'RC Lens', shortName: 'Lens', city: 'Lens',
    level: 83, rank: 'Rare', element: 'api', elementTitle: 'Darah & Emas',
    skillName: 'Bollaert Spark', skillDesc: 'Semburan api merah-kuning cepat khas Prancis utara.',
    hp: 82500, atk: 8450, def: 8200, spd: 8650,
    primaryHex: '#ef4444', secondaryHex: '#eab308', accentHex: '#fde047',
    aspectRatioHint: 1.047, price: EURO_RARE_PRICE,
  }),
  eu_sabah: makeEuroClub({
    id: 'eu_sabah', name: 'Sabah FC', shortName: 'Sabah FC', city: 'Baku',
    level: 82, rank: 'Rare', element: 'alam', elementTitle: 'Kelopak Merah Muda',
    skillName: 'Caspian Petal Wind', skillDesc: 'Pusaran kelopak merah muda cepat dari ikat kepala khasnya.',
    hp: 81500, atk: 8350, def: 8150, spd: 8750,
    primaryHex: '#ec4899', secondaryHex: '#18181b', accentHex: '#fbcfe8',
    aspectRatioHint: 1.0, price: EURO_RARE_PRICE,
  }),
  eu_slavia: makeEuroClub({
    id: 'eu_slavia', name: 'Slavia Praha', shortName: 'Slavia', city: 'Prague',
    level: 83, rank: 'Rare', element: 'api', elementTitle: 'Bintang Praha',
    skillName: 'Red Star Strike', skillDesc: 'Tebasan api bintang merah terang dari Praha.',
    hp: 82500, atk: 8400, def: 8300, spd: 8500,
    primaryHex: '#dc2626', secondaryHex: '#f8fafc', accentHex: '#fecaca',
    aspectRatioHint: 1.057, price: EURO_RARE_PRICE,
  }),
  eu_bratislava: makeEuroClub({
    id: 'eu_bratislava', name: 'S. Bratislava', shortName: 'Bratislava', city: 'Bratislava',
    level: 81, rank: 'Rare', element: 'petir', elementTitle: 'Arus Danube',
    skillName: 'Danube Shockwave', skillDesc: 'Sengatan listrik biru muda dari tepian Sungai Danube.',
    hp: 81000, atk: 8250, def: 8200, spd: 8550,
    primaryHex: '#38bdf8', secondaryHex: '#1e3a8a', accentHex: '#e0f2fe',
    aspectRatioHint: 1.048, price: EURO_RARE_PRICE,
  }),
  eu_stuttgart: makeEuroClub({
    id: 'eu_stuttgart', name: 'VfB Stuttgart', shortName: 'Stuttgart', city: 'Stuttgart',
    level: 84, rank: 'Rare', element: 'tanah', elementTitle: 'Benteng Swabia',
    skillName: 'Swabian Stone Pulse', skillDesc: 'Getaran tanah merah-putih kokoh yang menahan serangan lawan.',
    hp: 84000, atk: 8450, def: 8450, spd: 8500,
    primaryHex: '#dc2626', secondaryHex: '#f8fafc', accentHex: '#fde68a',
    aspectRatioHint: 1.057, price: EURO_RARE_PRICE,
  }),
};

export const FIGHTER_LIST: FighterConfig[] = [
  FIGHTER_CONFIGS.borneo,
  FIGHTER_CONFIGS.persib,
  FIGHTER_CONFIGS.persija,
  FIGHTER_CONFIGS.psis,
  FIGHTER_CONFIGS.barito,
  FIGHTER_CONFIGS.garudayaksa,
  FIGHTER_CONFIGS.persik_kediri,
  FIGHTER_CONFIGS.dewa_united,
  FIGHTER_CONFIGS.bhayangkara,
  FIGHTER_CONFIGS.persebaya,
  FIGHTER_CONFIGS.madura,
  FIGHTER_CONFIGS.arema,
  FIGHTER_CONFIGS.pss,
  FIGHTER_CONFIGS.persita,
  FIGHTER_CONFIGS.adhyaksa,
  FIGHTER_CONFIGS.nusantara,
  FIGHTER_CONFIGS.psim,
  FIGHTER_CONFIGS.persipura,
  FIGHTER_CONFIGS.sriwijaya,
  FIGHTER_CONFIGS.semen_padang,
  FIGHTER_CONFIGS.persela,
  FIGHTER_CONFIGS.psms,
  FIGHTER_CONFIGS.persikota,
  FIGHTER_CONFIGS.gresik,
  FIGHTER_CONFIGS.pskc,
  FIGHTER_CONFIGS.persiraja,
  FIGHTER_CONFIGS.eu_real_madrid,
  FIGHTER_CONFIGS.eu_barcelona,
  FIGHTER_CONFIGS.eu_bayern,
  FIGHTER_CONFIGS.eu_man_city,
  FIGHTER_CONFIGS.eu_liverpool,
  FIGHTER_CONFIGS.eu_psg,
  FIGHTER_CONFIGS.eu_arsenal,
  FIGHTER_CONFIGS.eu_atletico,
  FIGHTER_CONFIGS.eu_dortmund,
  FIGHTER_CONFIGS.eu_inter,
  FIGHTER_CONFIGS.eu_man_utd,
  FIGHTER_CONFIGS.eu_napoli,
  FIGHTER_CONFIGS.eu_porto,
  FIGHTER_CONFIGS.eu_sporting,
  FIGHTER_CONFIGS.eu_roma,
  FIGHTER_CONFIGS.eu_galatasaray,
  FIGHTER_CONFIGS.eu_fenerbahce,
  FIGHTER_CONFIGS.eu_aston_villa,
  FIGHTER_CONFIGS.eu_viking,
  FIGHTER_CONFIGS.eu_villarreal,
  FIGHTER_CONFIGS.eu_brugge,
  FIGHTER_CONFIGS.eu_como,
  FIGHTER_CONFIGS.eu_feyenoord,
  FIGHTER_CONFIGS.eu_leipzig,
  FIGHTER_CONFIGS.eu_lille,
  FIGHTER_CONFIGS.eu_psv,
  FIGHTER_CONFIGS.eu_betis,
  FIGHTER_CONFIGS.eu_shakhtar,
  FIGHTER_CONFIGS.eu_bodo,
  FIGHTER_CONFIGS.eu_lask,
  FIGHTER_CONFIGS.eu_aek,
  FIGHTER_CONFIGS.eu_lens,
  FIGHTER_CONFIGS.eu_sabah,
  FIGHTER_CONFIGS.eu_slavia,
  FIGHTER_CONFIGS.eu_bratislava,
  FIGHTER_CONFIGS.eu_stuttgart,
  FIGHTER_CONFIGS.eu_arsenal_petir,
];

export const EURO_SKIN_IDS: FighterId[] = [
  'eu_aek', 'eu_arsenal', 'eu_aston_villa', 'eu_atletico', 'eu_barcelona', 'eu_bayern',
  'eu_bodo', 'eu_dortmund', 'eu_brugge', 'eu_como', 'eu_fenerbahce', 'eu_feyenoord',
  'eu_galatasaray', 'eu_inter', 'eu_lask', 'eu_leipzig', 'eu_lens', 'eu_lille',
  'eu_liverpool', 'eu_man_city', 'eu_man_utd', 'eu_napoli', 'eu_psg', 'eu_porto',
  'eu_psv', 'eu_betis', 'eu_real_madrid', 'eu_roma', 'eu_sabah', 'eu_shakhtar',
  'eu_slavia', 'eu_bratislava', 'eu_sporting', 'eu_stuttgart', 'eu_viking', 'eu_villarreal',
];

export const EURO_EXCLUSIVE_NON_MADRID_IDS: FighterId[] = [
  'eu_barcelona',
  'eu_bayern',
  'eu_man_city',
  'eu_liverpool',
  'eu_psg',
];

export interface UclProgress {
  wins: number;
  losses: number;
  mvpCount: number;
  spinsDone: number;
  spinPity: number;
  claimedRankExclusive: boolean;
  claimedConsolation: boolean;
  claimedArsenalMvp: boolean;
}

export const DEFAULT_UCL_PROGRESS: UclProgress = {
  wins: 0,
  losses: 0,
  mvpCount: 0,
  spinsDone: 0,
  spinPity: 0,
  claimedRankExclusive: false,
  claimedConsolation: false,
  claimedArsenalMvp: false,
};

export interface UclRankEntry {
  rank: number;
  name: string;
  clubLabel: string;
  wins: number;
  losses: number;
  mvpCount: number;
  isPlayer: boolean;
}

const UCL_RIVAL_SEEDS: Omit<UclRankEntry, 'rank' | 'isPlayer'>[] = [
  { name: 'Raka Madridista', clubLabel: 'Barcelona', wins: 12, losses: 3, mvpCount: 5 },
  { name: 'Dimas Bavaria', clubLabel: 'Bayern', wins: 11, losses: 4, mvpCount: 4 },
  { name: 'Kevin SkyBlue', clubLabel: 'Man City', wins: 10, losses: 4, mvpCount: 4 },
  { name: 'Nando Anfield', clubLabel: 'Liverpool', wins: 9, losses: 5, mvpCount: 3 },
  { name: 'Bima Parisi', clubLabel: 'PSG', wins: 9, losses: 6, mvpCount: 2 },
  { name: 'Arif Gunners', clubLabel: 'Arsenal', wins: 8, losses: 5, mvpCount: 4 },
  { name: 'Seno Nerazzurri', clubLabel: 'Inter', wins: 8, losses: 6, mvpCount: 3 },
  { name: 'Putra Dortmund', clubLabel: 'Dortmund', wins: 7, losses: 6, mvpCount: 2 },
  { name: 'Ilham Merah', clubLabel: 'Man Utd', wins: 7, losses: 7, mvpCount: 2 },
  { name: 'Bagas Atleti', clubLabel: 'Atlético', wins: 6, losses: 6, mvpCount: 2 },
  { name: 'Tegar Napoli', clubLabel: 'Napoli', wins: 6, losses: 7, mvpCount: 1 },
  { name: 'Fajar Dragão', clubLabel: 'Porto', wins: 5, losses: 7, mvpCount: 2 },
  { name: 'Yoga Aslan', clubLabel: 'Galatasaray', wins: 5, losses: 8, mvpCount: 1 },
  { name: 'Dewa Roma', clubLabel: 'Roma', wins: 4, losses: 8, mvpCount: 1 },
  { name: 'Gilang Lisbon', clubLabel: 'Sporting', wins: 4, losses: 9, mvpCount: 1 },
  { name: 'Rizal Villa', clubLabel: 'Aston Villa', wins: 3, losses: 9, mvpCount: 1 },
  { name: 'Farhan Betis', clubLabel: 'Real Betis', wins: 2, losses: 10, mvpCount: 0 },
  { name: 'Hendra Leipzig', clubLabel: 'Leipzig', wins: 2, losses: 11, mvpCount: 0 },
  { name: 'Aldi Viking', clubLabel: 'Viking FK', wins: 1, losses: 12, mvpCount: 0 },
];

export function buildUclLeaderboard(progress: UclProgress): UclRankEntry[] {
  const entries: Omit<UclRankEntry, 'rank'>[] = [
    ...UCL_RIVAL_SEEDS.map((s) => ({ ...s, isPlayer: false })),
    {
      name: 'Kamu (P1)',
      clubLabel: 'Penantang UCL',
      wins: progress.wins,
      losses: progress.losses,
      mvpCount: progress.mvpCount,
      isPlayer: true,
    },
  ];
  entries.sort((a, b) => {
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.mvpCount !== a.mvpCount) return b.mvpCount - a.mvpCount;
    if (a.losses !== b.losses) return a.losses - b.losses;
    return a.isPlayer ? -1 : b.isPlayer ? 1 : 0;
  });
  return entries.slice(0, 20).map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

export const DEVELOPER_EMAIL = 'lamonekeli@gmail.com';
export type AccountRole = 'player' | 'developer';

export const PLAYER_STARTER_IDS: FighterId[] = ['eu_stuttgart'];

export const DEFAULT_UNLOCKED_IDS: FighterId[] = ['eu_stuttgart'];

export const ALL_FIGHTER_IDS: FighterId[] = FIGHTER_LIST.map((f) => f.id);

export function getElementMultiplier(
  attacker: ElementType,
  defender: ElementType
): { multiplier: number; label: 'SUPER EFEKTIF' | 'KURANG EFEKTIF' | 'NETRAL' } {
  if (
    attacker === 'cahaya' &&
    (defender === 'tanah' || defender === 'petir')
  ) {
    return { multiplier: 1.25, label: 'SUPER EFEKTIF' };
  }
  if (
    (attacker === 'api' && defender === 'alam') ||
    (attacker === 'alam' && defender === 'tanah') ||
    (attacker === 'tanah' && defender === 'petir') ||
    (attacker === 'petir' && defender === 'api')
  ) {
    return { multiplier: 1.25, label: 'SUPER EFEKTIF' };
  }
  if (
    (attacker === 'api' && defender === 'petir') ||
    (attacker === 'petir' && defender === 'tanah') ||
    (attacker === 'tanah' && defender === 'alam') ||
    (attacker === 'alam' && defender === 'api')
  ) {
    return { multiplier: 0.85, label: 'KURANG EFEKTIF' };
  }
  return { multiplier: 1.0, label: 'NETRAL' };
}

export function formatIdNumber(n: number): string {
  return Math.max(0, Math.round(n))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function getTierCoinReward(rank: FighterConfig['rank']): number {
  if (rank === 'Exclusive') return 30000;
  if (rank === 'Mythic' || rank === 'Legendary') return 10000;
  return 6000;
}

export interface FighterHudState {
  id: FighterId;
  name: string;
  level: number;
  rank: string;
  element: ElementType;
  elementLabel: string;
  skillName: string;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  dashCooldownRatio: number;
  attackCooldownRatio: number;
  guardActive: boolean;
  isPlayer: boolean;
  alive: boolean;
  combo: number;
  screenX: number;
  screenY: number;
  screenVisible: boolean;
}

export interface FloatingTextEvent {
  id: number;
  text: string;
  subText?: string;
  color: string;
  x: number;
  y: number;
  isCrit?: boolean;
  isSuper?: boolean;
  isUltimate?: boolean;
}

export interface SkillBannerEvent {
  id: number;
  fighterName: string;
  skillName: string;
  elementLabel: string;
  accentHex: string;
}

export interface MatchResult {
  winnerId: FighterId;
  playerWon: boolean;
  durationSec: number;
  maxCombo: number;
  biggestHit: number;
  damageDealt: number;
  remainingHp: number;
  ultimatesUsed: number;
  mode: GameMode;
  coinsEarned?: number;
  matchScore: number;
  playerRoundsWon: number;
  enemyRoundsWon: number;
  totalRounds: number;
  roundWinners: ('player' | 'enemy')[];
  tierRewardBase: number;
  playerRank: FighterConfig['rank'];
  isUcl?: boolean;
  mvpPlayer?: boolean;
  p2RoundsWon?: number;
}

export interface BattleSnapshot {
  phase: GamePhase;
  mode: GameMode;
  timerSec: number;
  fighters: FighterHudState[];
  floatingTexts: FloatingTextEvent[];
  skillBanner: SkillBannerEvent | null;
  cameraMode: CameraMode;
  stadiumId: StadiumId;
  targetId: FighterId | null;
  matchResult: MatchResult | null;
  countdownText: string | null;
  currentRound: number;
  totalRounds: number;
  playerRoundsWon: number;
  enemyRoundsWon: number;
  roundBanner: string | null;
  matchScore: number;
  uclTimeLeftSec?: number;
}

export interface PlayerInputState {
  moveX: number;
  moveZ: number;
  guard: boolean;
}
