// Career Compass state machine: maps deterministic signals to one of four
// states for today and this month. Returned to the LLM as a hint to honor.
import type {
  BaziContext,
  CompassResult,
  CompassState,
  WesternContext,
} from "./types";

const SUPPORT_BENEFICS = ["jupiter", "venus"];
const LAUNCH_PLANETS = ["sun", "jupiter", "mars"];

export function buildCompass(
  western: WesternContext,
  bazi: BaziContext
): CompassResult {
  const drivers: string[] = [];

  const supportive = western.activeAspects.filter((a) => a.tone === "supportive");
  const hard = western.activeAspects.filter((a) => a.tone === "hard");

  const supportiveToLaunch = supportive.filter((a) =>
    LAUNCH_PLANETS.includes(a.natal)
  );
  const beneficSupport = supportive.filter((a) =>
    SUPPORT_BENEFICS.includes(a.transiting)
  );
  const hardSaturnMars = hard.filter(
    (a) => a.transiting === "saturn" || a.transiting === "mars"
  );

  const dayFavorable = bazi.today.favorable;

  // ---- TODAY ----------------------------------------------------------------
  let today: CompassState;
  if (western.mercuryRetrograde) {
    today = "HOLD";
    drivers.push(
      "Mercury is retrograde — communication, contracts, and details are error-prone, so protect rather than commit."
    );
  } else if (hardSaturnMars.length > 0) {
    today = "HOLD";
    drivers.push(
      "A demanding planetary angle is pressing on your chart — friction and resistance are high, so avoid signing or forcing moves."
    );
  } else if (!dayFavorable && supportiveToLaunch.length === 0) {
    today = "HOLD";
    drivers.push(
      `Today's elemental energy (${bazi.today.element}) runs against your makeup — a day to conserve, not push.`
    );
  } else if (supportiveToLaunch.length > 0 && dayFavorable) {
    today = "GO";
    drivers.push(
      "Encouraging angles to your drive and growth points line up with a favorable elemental day — momentum is on your side."
    );
  } else if (beneficSupport.length > 0 && dayFavorable) {
    today = "HARVEST";
    drivers.push(
      "Benefic support without raw launch pressure favors collecting and consolidating what's already in motion."
    );
  } else {
    today = "PLAN";
    drivers.push(
      "Energy is mixed and building rather than peaking — a day for groundwork, strategy, and preparation."
    );
  }

  // ---- MONTH ----------------------------------------------------------------
  // Slower view: weigh Jupiter/Saturn transits + the active luck pillar.
  const slow = western.activeAspects.filter(
    (a) => a.transiting === "jupiter" || a.transiting === "saturn"
  );
  const slowSupport = slow.filter((a) => a.tone === "supportive");
  const slowHard = slow.filter((a) => a.tone === "hard");
  const luckFavorable = bazi.luckPillar ? bazi.luckPillar.favorable : null;

  let month: CompassState;
  if (slowHard.length > 0 && (luckFavorable === false || luckFavorable === null)) {
    month = "HOLD";
  } else if (
    slowSupport.some((a) => a.transiting === "jupiter") &&
    luckFavorable
  ) {
    month = "GO";
  } else if (slowSupport.some((a) => a.transiting === "jupiter")) {
    month = "HARVEST";
  } else if (slowHard.length > 0) {
    month = "PLAN";
  } else {
    month = luckFavorable ? "HARVEST" : "PLAN";
  }

  if (bazi.luckPillar) {
    drivers.push(
      `Your current multi-year luck pillar (${bazi.luckPillar.ganZhi}, ${bazi.luckPillar.element}) is ${
        bazi.luckPillar.favorable ? "broadly supportive" : "a stretch"
      } for your makeup.`
    );
  }

  return { today, month, drivers };
}
