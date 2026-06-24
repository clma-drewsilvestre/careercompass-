// Shape of the /api/reading response consumed by the client UI.
import type { CompassResult, Element } from "./types";

export interface Reading {
  headline: string;
  business: string;
  money: string;
  career: string;
  groundingLine: string;
  compassNote: string;
}

export interface Blueprint {
  dayMaster: string;
  dayMasterElement: Element;
  strength: "strong" | "weak";
  favorableElements: Element[];
  sun: string;
  moon: string;
  timeKnown: boolean;
  luckPillar: { ganZhi: string; element: Element; startAge: number } | null;
  todayEnergy: { element: Element; favorable: boolean };
}

export interface ReadingResponse {
  reading: Reading;
  compass: CompassResult;
  blueprint: Blueprint;
}
