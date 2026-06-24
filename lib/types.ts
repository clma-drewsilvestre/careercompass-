// Shared types for the Career Compass compute layer.
// Everything here is deterministic, plain JSON — the LLM only narrates it.

export type CompassState = "GO" | "PLAN" | "HOLD" | "HARVEST";

export type Element = "Wood" | "Fire" | "Earth" | "Metal" | "Water";

export interface BirthInput {
  // ISO date string "YYYY-MM-DD" (required)
  date: string;
  // "HH:MM" 24h (optional)
  time?: string | null;
  // free-text city (optional, not geocoded in MVP)
  place?: string | null;
}

export interface NatalPlanet {
  name: string;
  sign: string;
  degree: number; // 0–360 absolute ecliptic longitude
  house?: number | null;
  retrograde: boolean;
}

export interface TransitAspect {
  transiting: string; // transiting planet
  natal: string; // natal planet being activated
  aspect: "conjunction" | "opposition" | "square" | "trine" | "sextile";
  orb: number; // degrees from exact
  tone: "supportive" | "hard" | "neutral";
}

export interface WesternContext {
  timeKnown: boolean;
  sun: { sign: string; degree: number };
  moon: { sign: string; degree: number };
  natal: NatalPlanet[];
  transits: { name: string; sign: string; degree: number; retrograde: boolean }[];
  activeAspects: TransitAspect[];
  mercuryRetrograde: boolean;
}

export interface Pillar {
  ganZhi: string; // e.g. "庚午"
  stem: string; // 天干
  branch: string; // 地支
  stemElement: Element;
  branchElement: Element;
  stemPinyin: string;
  stemEnglish: string; // e.g. "Yang Metal"
}

export interface BaziContext {
  timeKnown: boolean;
  dayMaster: {
    stem: string;
    pinyin: string;
    element: Element;
    polarity: "Yang" | "Yin";
    english: string; // "Yang Metal"
  };
  strength: "strong" | "weak";
  favorableElements: Element[];
  unfavorableElements: Element[];
  pillars: {
    year: Pillar;
    month: Pillar;
    day: Pillar;
    hour?: Pillar | null;
  };
  luckPillar: {
    ganZhi: string;
    startAge: number;
    startYear: number;
    element: Element;
    favorable: boolean;
  } | null;
  today: {
    ganZhi: string;
    element: Element; // day-stem element of today
    favorable: boolean;
  };
  // documented assumption for the luck-pillar direction
  genderAssumption: "male";
}

export interface CompassResult {
  today: CompassState;
  month: CompassState;
  drivers: string[];
}

export interface ChartContext {
  meta: {
    date: string;
    timeKnown: boolean;
    placeKnown: boolean;
    place?: string | null;
    generatedFor: string; // today's date the reading is for
  };
  western: WesternContext;
  bazi: BaziContext;
  compass: CompassResult;
}
