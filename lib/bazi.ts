// Bazi (four pillars) wrappers around lunar-javascript (6tail).
// We use the library for the Chinese calendar / Ganzhi; the favorable-element
// heuristic is ours and documented below.
import { Solar } from "lunar-javascript";
import {
  STEMS,
  BRANCHES,
  producerOf,
  controllerOf,
  controlledBy,
  outputOf,
  elementEnglish,
} from "./elements";
import type { BaziContext, BirthInput, Element, Pillar } from "./types";

function makePillar(ganZhi: string): Pillar {
  const stem = ganZhi.charAt(0);
  const branch = ganZhi.charAt(1);
  const s = STEMS[stem];
  const b = BRANCHES[branch];
  return {
    ganZhi,
    stem,
    branch,
    stemElement: s.element,
    branchElement: b.element,
    stemPinyin: s.pinyin,
    stemEnglish: elementEnglish(s.element, s.polarity),
  };
}

/**
 * Favorable-element heuristic (MVP, documented):
 *  - Day Master (DM) = element of the day stem.
 *  - "Support" elements for the DM are its Resource (the element that produces
 *    it) and its Peer (the same element). "Drain/balance" elements are its
 *    Output, Wealth, and Officer.
 *  - We tally the element of every other stem and branch across the chart,
 *    giving the Month branch (the seasonal root) double weight.
 *  - If support >= drain the DM is "strong" → it wants the draining elements
 *    (Output / Wealth / Officer) to flow and balance it. If weak → it wants the
 *    supporting elements (Resource / Peer). Favorable elements are returned
 *    accordingly; the rest are unfavorable.
 * This is a deliberately simple strong/weak model suitable for an MVP.
 */
function computeFavorable(
  dmElement: Element,
  pillars: Pillar[],
  monthBranchElement: Element
): { strength: "strong" | "weak"; favorable: Element[]; unfavorable: Element[] } {
  const resource = producerOf(dmElement);
  const peer = dmElement;
  const supportSet = new Set<Element>([resource, peer]);

  let support = 0;
  let drain = 0;

  const tally = (el: Element, weight = 1) => {
    if (supportSet.has(el)) support += weight;
    else drain += weight;
  };

  // Count every stem + branch element (the DM's own day stem is excluded;
  // its day branch still counts as environment).
  for (const p of pillars) {
    tally(p.stemElement);
    tally(p.branchElement);
  }
  // Remove the DM's own day stem contribution (it was counted as a peer once).
  support -= 1;
  // Season weight: the month branch carries the chart's strength the most.
  tally(monthBranchElement, 1);

  const strong = support >= drain;

  const output = outputOf(dmElement);
  const wealth = controlledBy(dmElement);
  const officer = controllerOf(dmElement);

  const favorable = strong
    ? [output, wealth, officer]
    : [resource, peer];
  const all: Element[] = ["Wood", "Fire", "Earth", "Metal", "Water"];
  const favSet = new Set(favorable);
  const unfavorable = all.filter((e) => !favSet.has(e));

  return {
    strength: strong ? "strong" : "weak",
    favorable: dedupe(favorable),
    unfavorable: dedupe(unfavorable),
  };
}

function dedupe<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

export function buildBazi(input: BirthInput): BaziContext {
  const timeKnown = Boolean(input.time);
  const [y, m, d] = input.date.split("-").map(Number);
  let hour = 12;
  let minute = 0;
  if (timeKnown && input.time) {
    const [hh, mm] = input.time.split(":").map(Number);
    hour = hh;
    minute = mm;
  }

  const solar = Solar.fromYmdHms(y, m, d, hour, minute, 0);
  const ec = solar.getLunar().getEightChar();

  const year = makePillar(ec.getYear());
  const month = makePillar(ec.getMonth());
  const day = makePillar(ec.getDay());
  const hourPillar = timeKnown ? makePillar(ec.getTime()) : null;

  const dmStem = ec.getDayGan();
  const dm = STEMS[dmStem];

  const allPillars = [year, month, day, ...(hourPillar ? [hourPillar] : [])];
  const { strength, favorable, unfavorable } = computeFavorable(
    dm.element,
    allPillars,
    month.branchElement
  );

  // Luck pillar (大运). Direction depends on gender; MVP assumes male (1) and
  // documents that assumption. Find the pillar active for the current year.
  let luckPillar: BaziContext["luckPillar"] = null;
  try {
    const yun = ec.getYun(1); // 1 = male
    const daYunList = yun.getDaYun();
    const currentYear = new Date().getFullYear();
    let active = null;
    for (let i = 0; i < daYunList.length; i++) {
      const dy = daYunList[i];
      const start = dy.getStartYear();
      const next =
        i + 1 < daYunList.length ? daYunList[i + 1].getStartYear() : start + 10;
      const gz = dy.getGanZhi();
      if (gz && currentYear >= start && currentYear < next) {
        active = dy;
        break;
      }
    }
    if (active && active.getGanZhi()) {
      const lp = makePillar(active.getGanZhi());
      luckPillar = {
        ganZhi: lp.ganZhi,
        startAge: active.getStartAge(),
        startYear: active.getStartYear(),
        element: lp.stemElement,
        favorable: favorable.includes(lp.stemElement),
      };
    }
  } catch {
    luckPillar = null;
  }

  // Today's day pillar = the "day energy".
  const todaySolar = Solar.fromDate(new Date());
  const todayEc = todaySolar.getLunar().getEightChar();
  const todayPillar = makePillar(todayEc.getDay());
  const todayElement = todayPillar.stemElement;

  return {
    timeKnown,
    dayMaster: {
      stem: dmStem,
      pinyin: dm.pinyin,
      element: dm.element,
      polarity: dm.polarity,
      english: elementEnglish(dm.element, dm.polarity),
    },
    strength,
    favorableElements: favorable,
    unfavorableElements: unfavorable,
    pillars: { year, month, day, hour: hourPillar },
    luckPillar,
    today: {
      ganZhi: todayPillar.ganZhi,
      element: todayElement,
      favorable: favorable.includes(todayElement),
    },
    genderAssumption: "male",
  };
}
