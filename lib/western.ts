// Western natal + transit wrappers around circular-natal-horoscope-js.
// We never expose astronomy to the LLM — only the digested signals below.
// The package is CommonJS exporting named members; import the namespace so the
// interop works under both Next's bundler and a plain Node/tsx run.
import * as circular from "circular-natal-horoscope-js";
import type {
  BirthInput,
  NatalPlanet,
  TransitAspect,
  WesternContext,
} from "./types";

const { Origin, Horoscope } = circular as unknown as {
  Origin: new (o: OriginInput) => unknown;
  Horoscope: new (o: HoroscopeInput) => HoroscopeLike;
};

interface OriginInput {
  year: number;
  month: number; // 0-indexed (January = 0)
  date: number;
  hour: number;
  minute: number;
  latitude: number;
  longitude: number;
}

interface HoroscopeInput {
  origin: unknown;
  houseSystem?: string;
  zodiac?: string;
  aspectPoints?: string[];
  aspectWithPoints?: string[];
  aspectTypes?: string[];
  language?: string;
}

interface BodyLike {
  Sign: { label: string };
  ChartPosition: { Ecliptic: { DecimalDegrees: number } };
  House?: { id: number } | null;
  isRetrograde: boolean;
}

interface HoroscopeLike {
  CelestialBodies: Record<string, BodyLike>;
}

const TRACKED = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
] as const;

// Slow/medium movers whose transits matter most for timing.
const TRANSIT_BODIES = ["sun", "moon", "mars", "jupiter", "saturn"] as const;

// Aspect definitions with orb (degrees) and business tone.
const ASPECTS: {
  name: TransitAspect["aspect"];
  angle: number;
  orb: number;
}[] = [
  { name: "conjunction", angle: 0, orb: 3 },
  { name: "sextile", angle: 60, orb: 3 },
  { name: "square", angle: 90, orb: 3 },
  { name: "trine", angle: 120, orb: 3 },
  { name: "opposition", angle: 180, orb: 3 },
];

function buildHoroscope(
  d: Date,
  hour: number,
  minute: number,
  lat: number,
  lon: number
): HoroscopeLike {
  const origin = new Origin({
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(), // already 0-indexed
    date: d.getUTCDate(),
    hour,
    minute,
    latitude: lat,
    longitude: lon,
  });
  return new Horoscope({
    origin,
    houseSystem: "whole-sign",
    zodiac: "tropical",
    aspectPoints: ["bodies"],
    aspectWithPoints: ["bodies"],
    aspectTypes: ["major"],
    language: "en",
  });
}

function angularDistance(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function classifyTone(
  aspect: TransitAspect["aspect"],
  transiting: string
): TransitAspect["tone"] {
  const benefic = transiting === "jupiter" || transiting === "venus";
  const malefic = transiting === "saturn" || transiting === "mars";
  if (aspect === "trine" || aspect === "sextile") return "supportive";
  if (aspect === "square" || aspect === "opposition") return "hard";
  // conjunction: depends on the planet
  if (benefic) return "supportive";
  if (malefic) return "hard";
  return "neutral";
}

export function buildWestern(input: BirthInput): WesternContext {
  const timeKnown = Boolean(input.time);
  // MVP: place is free text and not geocoded. Use a neutral location so signs
  // are correct; houses/ascendant are therefore approximate (documented).
  const lat = 0;
  const lon = 0;

  const [y, m, day] = input.date.split("-").map(Number);
  let hour = 12;
  let minute = 0;
  if (timeKnown && input.time) {
    const [hh, mm] = input.time.split(":").map(Number);
    hour = hh;
    minute = mm;
  }
  const birthDate = new Date(Date.UTC(y, m - 1, day));

  const natalChart = buildHoroscope(birthDate, hour, minute, lat, lon);
  const now = new Date();
  const transitChart = buildHoroscope(
    now,
    now.getUTCHours(),
    now.getUTCMinutes(),
    lat,
    lon
  );

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  const natal: NatalPlanet[] = TRACKED.map((key) => {
    const b = natalChart.CelestialBodies[key];
    return {
      name: cap(key),
      sign: b.Sign.label,
      degree: round(b.ChartPosition.Ecliptic.DecimalDegrees),
      house: timeKnown && b.House ? b.House.id : null,
      retrograde: b.isRetrograde,
    };
  });

  const transits = TRANSIT_BODIES.map((key) => {
    const b = transitChart.CelestialBodies[key];
    return {
      name: cap(key),
      sign: b.Sign.label,
      degree: round(b.ChartPosition.Ecliptic.DecimalDegrees),
      retrograde: b.isRetrograde,
    };
  });

  // Transit-to-natal aspects within orb.
  const activeAspects: TransitAspect[] = [];
  for (const t of transits) {
    for (const n of natal) {
      const dist = angularDistance(t.degree, n.degree);
      for (const a of ASPECTS) {
        const orb = Math.abs(dist - a.angle);
        if (orb <= a.orb) {
          activeAspects.push({
            transiting: t.name.toLowerCase(),
            natal: n.name.toLowerCase(),
            aspect: a.name,
            orb: round(orb),
            tone: classifyTone(a.name, t.name.toLowerCase()),
          });
          break; // one aspect per transit/natal pair
        }
      }
    }
  }

  const mercuryRetrograde =
    transitChart.CelestialBodies.mercury.isRetrograde === true;

  const sun = natal.find((p) => p.name === "Sun")!;
  const moon = natal.find((p) => p.name === "Moon")!;

  return {
    timeKnown,
    sun: { sign: sun.sign, degree: sun.degree },
    moon: { sign: moon.sign, degree: moon.degree },
    natal,
    transits,
    activeAspects,
    mercuryRetrograde,
  };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
