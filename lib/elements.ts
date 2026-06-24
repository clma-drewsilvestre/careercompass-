// Chinese five-element (WuXing) reference maps and cycle helpers.
import type { Element } from "./types";

// 天干 — heavenly stems
export const STEMS: Record<
  string,
  { pinyin: string; element: Element; polarity: "Yang" | "Yin" }
> = {
  甲: { pinyin: "jiǎ", element: "Wood", polarity: "Yang" },
  乙: { pinyin: "yǐ", element: "Wood", polarity: "Yin" },
  丙: { pinyin: "bǐng", element: "Fire", polarity: "Yang" },
  丁: { pinyin: "dīng", element: "Fire", polarity: "Yin" },
  戊: { pinyin: "wù", element: "Earth", polarity: "Yang" },
  己: { pinyin: "jǐ", element: "Earth", polarity: "Yin" },
  庚: { pinyin: "gēng", element: "Metal", polarity: "Yang" },
  辛: { pinyin: "xīn", element: "Metal", polarity: "Yin" },
  壬: { pinyin: "rén", element: "Water", polarity: "Yang" },
  癸: { pinyin: "guǐ", element: "Water", polarity: "Yin" },
};

// 地支 — earthly branches (main / dominant element)
export const BRANCHES: Record<string, { pinyin: string; element: Element }> = {
  子: { pinyin: "zǐ", element: "Water" },
  丑: { pinyin: "chǒu", element: "Earth" },
  寅: { pinyin: "yín", element: "Wood" },
  卯: { pinyin: "mǎo", element: "Wood" },
  辰: { pinyin: "chén", element: "Earth" },
  巳: { pinyin: "sì", element: "Fire" },
  午: { pinyin: "wǔ", element: "Fire" },
  未: { pinyin: "wèi", element: "Earth" },
  申: { pinyin: "shēn", element: "Metal" },
  酉: { pinyin: "yǒu", element: "Metal" },
  戌: { pinyin: "xū", element: "Earth" },
  亥: { pinyin: "hài", element: "Water" },
};

// Generation cycle 生: producer -> child
const GENERATES: Record<Element, Element> = {
  Wood: "Fire",
  Fire: "Earth",
  Earth: "Metal",
  Metal: "Water",
  Water: "Wood",
};

// Control cycle 克: controller -> controlled
const CONTROLS: Record<Element, Element> = {
  Wood: "Earth",
  Earth: "Water",
  Water: "Fire",
  Fire: "Metal",
  Metal: "Wood",
};

export function generates(e: Element): Element {
  return GENERATES[e];
}

// the element that produces `e` (its resource / 印)
export function producerOf(e: Element): Element {
  return (Object.keys(GENERATES) as Element[]).find((k) => GENERATES[k] === e)!;
}

// the element that `e` controls (its wealth / 财)
export function controlledBy(e: Element): Element {
  return CONTROLS[e];
}

// the element that controls `e` (its officer / 官杀)
export function controllerOf(e: Element): Element {
  return (Object.keys(CONTROLS) as Element[]).find((k) => CONTROLS[k] === e)!;
}

// the element `e` produces (its output / 食伤)
export function outputOf(e: Element): Element {
  return GENERATES[e];
}

export function elementEnglish(element: Element, polarity: "Yang" | "Yin"): string {
  return `${polarity} ${element}`;
}
