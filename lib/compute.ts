// buildChartContext(): the single deterministic entry point.
// Combines Western + Bazi + Career Compass into one plain JSON object that the
// LLM narrates. No astronomy happens in the LLM.
import { buildWestern } from "./western";
import { buildBazi } from "./bazi";
import { buildCompass } from "./compass";
import type { BirthInput, ChartContext } from "./types";

export function buildChartContext(input: BirthInput): ChartContext {
  const timeKnown = Boolean(input.time);
  const placeKnown = Boolean(input.place && input.place.trim());

  const western = buildWestern(input);
  const bazi = buildBazi(input);
  const compass = buildCompass(western, bazi);

  const today = new Date();
  const generatedFor = today.toISOString().slice(0, 10);

  return {
    meta: {
      date: input.date,
      timeKnown,
      placeKnown,
      place: placeKnown ? input.place : null,
      generatedFor,
    },
    western,
    bazi,
    compass,
  };
}

export type { ChartContext } from "./types";
