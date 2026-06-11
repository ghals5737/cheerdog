/**
 * 차원 강아지 — 세션 사이를 넘나드는 기억.
 *
 * `~/.cheerdog/state.json` 에 방문 기록을 남겨, 강아지가 며칠 연속 만났는지
 * (연속 출석), 얼마 만에 다시 왔는지, 누적 몇 번 만났는지를 기억한다.
 *
 * 상태 파일을 읽고 쓰지 못하는 환경(권한 등)에서도 절대 cheerdog 본체를
 * 망가뜨리지 않도록, 모든 IO 는 조용히 실패하고 기본값으로 흘러간다.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** 디스크에 저장되는 누적 상태. */
export interface StreakState {
  /** 처음 만난 날 (YYYY-MM-DD). */
  firstVisit: string;
  /** 마지막으로 만난 날 (YYYY-MM-DD). */
  lastVisit: string;
  /** 현재 연속 출석 일수. */
  streak: number;
  /** 역대 최장 연속 출석 일수. */
  longestStreak: number;
  /** 누적 만난 횟수(호출 횟수). */
  totalVisits: number;
}

/** 한 번의 방문을 기록한 뒤 계산된 결과. */
export interface VisitInfo extends StreakState {
  /** 이번이 첫 만남인가. */
  isFirst: boolean;
  /** 마지막 방문 이후 비어 있던 날 수(연속이 끊긴 경우만 1 이상). */
  daysAway: number;
}

const STATE_DIR = join(homedir(), ".cheerdog");
const STATE_PATH = join(STATE_DIR, "state.json");

/** 오늘 날짜를 로컬 기준 YYYY-MM-DD 로 만든다. */
function today(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** YYYY-MM-DD 문자열을 로컬 자정 Date 로 파싱한다. */
function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1);
}

/** 두 날짜 문자열 사이의 일수 차이(b - a). */
function daysBetween(a: string, b: string): number {
  const ms = parseDate(b).getTime() - parseDate(a).getTime();
  return Math.round(ms / 86_400_000);
}

/** 저장된 상태를 읽는다. 없거나 깨졌으면 null. */
export function readState(): StreakState | null {
  try {
    const raw = readFileSync(STATE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StreakState>;
    // 최소한의 형태 검증 — 깨진 파일은 null 로 취급해 새로 시작한다.
    if (
      typeof parsed.firstVisit === "string" &&
      typeof parsed.lastVisit === "string" &&
      typeof parsed.streak === "number" &&
      typeof parsed.totalVisits === "number"
    ) {
      return {
        firstVisit: parsed.firstVisit,
        lastVisit: parsed.lastVisit,
        streak: parsed.streak,
        longestStreak: parsed.longestStreak ?? parsed.streak,
        totalVisits: parsed.totalVisits,
      };
    }
  } catch {
    // 파일 없음/권한/깨짐 — 조용히 새 출발.
  }
  return null;
}

/** 상태를 디스크에 쓴다. 실패해도 조용히 넘어간다. */
function writeState(state: StreakState): void {
  try {
    mkdirSync(STATE_DIR, { recursive: true });
    writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  } catch {
    // 디스크 쓰기 실패는 무시 — 기억은 잃어도 응원은 계속된다.
  }
}

/**
 * 이번 방문을 기록하고, 연속 출석 등 계산 결과를 돌려준다.
 * IO 가 막혀도 안전하게 합리적인 값을 반환한다.
 */
export function recordVisit(): VisitInfo {
  const now = today();
  const prev = readState();

  if (!prev) {
    const fresh: StreakState = {
      firstVisit: now,
      lastVisit: now,
      streak: 1,
      longestStreak: 1,
      totalVisits: 1,
    };
    writeState(fresh);
    return { ...fresh, isFirst: true, daysAway: 0 };
  }

  const diff = daysBetween(prev.lastVisit, now);
  let streak = prev.streak;
  let daysAway = 0;

  if (diff <= 0) {
    // 같은 날(또는 시계가 거꾸로) — 연속일 유지.
    streak = prev.streak;
  } else if (diff === 1) {
    // 어제 만났음 — 연속 +1.
    streak = prev.streak + 1;
  } else {
    // 하루 이상 비었음 — 연속 끊김, 오랜만.
    streak = 1;
    daysAway = diff - 1;
  }

  const next: StreakState = {
    firstVisit: prev.firstVisit,
    lastVisit: now,
    streak,
    longestStreak: Math.max(prev.longestStreak, streak),
    totalVisits: prev.totalVisits + 1,
  };
  writeState(next);
  return { ...next, isFirst: false, daysAway };
}

/**
 * 방문 결과를 강아지 한마디로 만든다. 특별할 게 없으면(같은 날·연속 1일) null.
 */
export function streakNote(info: VisitInfo): string | null {
  if (info.isFirst) {
    return "처음 만났다멍! 반갑다멍! 🐶";
  }
  if (info.daysAway >= 1) {
    return `${info.daysAway}일 만이다멍! 보고 싶었다멍! 🥺`;
  }
  if (info.streak >= 2) {
    const milestone = info.totalVisits % 50 === 0 ? ` (누적 ${info.totalVisits}번 만났다멍!)` : "";
    return `${info.streak}일 연속 만났다멍! 🔥${milestone}`;
  }
  // 같은 날 다시 만났고 연속 기록도 없으면 굳이 알리지 않는다.
  return null;
}

/** `--stats` 용 — 저장된 기록을 여러 줄 요약으로 만든다. */
export function formatStats(state: StreakState | null): string {
  if (!state) {
    return "아직 기록이 없다멍. 처음 만나서 반갑다멍! 🐶";
  }
  return [
    "🐶 우리가 함께한 기록이다멍!",
    "",
    `  처음 만난 날 : ${state.firstVisit}`,
    `  마지막 만남  : ${state.lastVisit}`,
    `  연속 출석    : ${state.streak}일째 🔥`,
    `  최장 연속    : ${state.longestStreak}일`,
    `  누적 만남    : ${state.totalVisits}번`,
  ].join("\n");
}
