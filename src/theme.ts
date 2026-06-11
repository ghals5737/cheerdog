import chalk from "chalk";
import type { Theme } from "./types.js";
import { pickRandom } from "./random.js";

const identity = (s: string): string => s;

/** 색상이 꺼졌을 때 쓰는 무채색 테마. */
const PLAIN_THEME: Theme = {
  art: identity,
  message: identity,
  border: "white",
};

/** 색상이 켜졌을 때 무작위로 고를 수 있는 테마들. */
const COLOR_THEMES: readonly Theme[] = [
  { art: chalk.yellowBright, message: chalk.cyanBright.bold, border: "cyan" },
  { art: chalk.magentaBright, message: chalk.greenBright.bold, border: "magenta" },
  { art: chalk.blueBright, message: chalk.yellowBright.bold, border: "blue" },
  { art: chalk.greenBright, message: chalk.magentaBright.bold, border: "green" },
];

/**
 * 사용할 테마를 고른다.
 * @param color 색상 사용 여부. false 면 무채색 테마를 반환한다.
 */
export function getTheme(color: boolean): Theme {
  if (!color) return PLAIN_THEME;
  return pickRandom(COLOR_THEMES);
}
