// Minimal ambient types for the subset of lunar-javascript (6tail) we use.
declare module "lunar-javascript" {
  interface DaYun {
    getStartYear(): number;
    getStartAge(): number;
    getGanZhi(): string;
  }
  interface Yun {
    getDaYun(): DaYun[];
  }
  interface EightChar {
    getYear(): string;
    getMonth(): string;
    getDay(): string;
    getTime(): string;
    getYearGan(): string;
    getMonthGan(): string;
    getDayGan(): string;
    getTimeGan(): string;
    getYun(gender: number, sect?: number): Yun;
  }
  interface Lunar {
    getEightChar(): EightChar;
  }
  export class Solar {
    static fromYmdHms(
      y: number,
      m: number,
      d: number,
      h: number,
      min: number,
      s: number
    ): Solar;
    static fromDate(date: Date): Solar;
    getLunar(): Lunar;
  }
  export class Lunar {
    static fromDate(date: Date): Lunar;
  }
}
