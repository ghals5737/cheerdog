/**
 * cheerdog 공개 API.
 *
 * 라이브러리로 가져다 쓸 수도 있도록 핵심 기능을 한곳에서 내보낸다.
 *
 * @example
 * ```ts
 * import { cheer } from "cheerdog";
 * console.log(cheer());
 * ```
 */
import { DOGS, findDog, HOTDOG_DREAM } from "./dogs.js";
import { MESSAGES, HOTDOG_MESSAGES } from "./messages.js";
import { pickRandom } from "./random.js";
import { getTheme } from "./theme.js";
import { render } from "./render.js";
import type { Dog } from "./types.js";

export type { Dog, Theme, RenderOptions } from "./types.js";
export { DOGS, findDog, HOTDOG_DREAM } from "./dogs.js";
export { MESSAGES, HOTDOG_MESSAGES } from "./messages.js";
export { render } from "./render.js";
export { runDog } from "./run.js";
export type { RunOptions } from "./run.js";
export { wrapCommand } from "./wrap.js";
export type { WrapOptions } from "./wrap.js";
export { recordVisit, readState, streakNote, formatStats } from "./streak.js";
export type { StreakState, VisitInfo } from "./streak.js";

/** 무작위 호출에서 핫도그 꿈이 나올 확률(1/N). */
const HOTDOG_DREAM_ODDS = 50;

/** `cheer()` 동작을 세밀하게 제어하는 옵션. */
export interface CheerOptions {
  /** 특정 강아지 이름. 없으면 무작위. */
  dog?: string;
  /** 특정 메시지. 없으면 무작위. */
  message?: string;
  /** 색상 사용 여부(기본 true). */
  color?: boolean;
  /** 박스 사용 여부(기본 true). */
  box?: boolean;
  /** 🌭 핫도그 꿈을 강제로 띄운다. */
  hotdog?: boolean;
  /** 메시지 아래에 덧붙일 한마디(연속 출석 등). */
  note?: string;
}

/**
 * 강아지 + 응원 메시지로 구성된 출력 문자열을 만든다(출력은 하지 않는다).
 * 잘못된 강아지 이름을 주면 명확한 에러를 던진다.
 *
 * 특정 강아지를 고르지 않으면 아주 가끔(1/50) 핫도그 꿈이 나오는
 * 숨은 이스터에그가 있다. `hotdog: true` 로 항상 띄울 수도 있다.
 */
export function cheer(options: CheerOptions = {}): string {
  const { dog: dogName, message, color = true, box = true, hotdog = false, note } = options;

  // 🌭 이스터에그: 명시 호출이거나, 강아지를 안 고른 채 운이 좋으면.
  const dreaming = hotdog || (!dogName && Math.floor(Math.random() * HOTDOG_DREAM_ODDS) === 0);

  let dog: Dog;
  let pool: readonly string[] = MESSAGES;
  if (dreaming) {
    dog = HOTDOG_DREAM;
    pool = HOTDOG_MESSAGES;
  } else if (dogName) {
    const found = findDog(dogName);
    if (!found) {
      const available = DOGS.map((d) => d.name).join(", ");
      throw new Error(`"${dogName}" 강아지를 찾을 수 없어요. 사용 가능: ${available}`);
    }
    dog = found;
  } else {
    dog = pickRandom(DOGS);
  }

  return render({
    dog,
    message: message ?? pickRandom(pool),
    theme: getTheme(color),
    box,
    note,
  });
}
