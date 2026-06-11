/**
 * 달리는 강아지 애니메이션 (`--run`).
 *
 * 의존성 없이 ANSI 이스케이프(`\r`, 커서 이동)만으로 옆모습 강아지가
 * 터미널 폭을 가로질러 뛰어가게 한다. 다리 위치가 다른 두 프레임을
 * 번갈아 그려 달리는 착시를 준다.
 *
 * - TTY 가 아니면(파이프/리다이렉트) 애니메이션 없이 결과 한 줄만 출력한다.
 */
import { getTheme } from "./theme.js";
import { pickRandom } from "./random.js";
import { MESSAGES } from "./messages.js";

/** 지정한 밀리초만큼 기다린다. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** 터미널 폭을 안전하게 얻는다. 알 수 없으면 80을 기본값으로 쓴다. */
function terminalWidth(): number {
  const cols = process.stdout.columns;
  return Number.isFinite(cols) && cols! > 0 ? cols! : 80;
}

/** 오른쪽을 향해 달리는 강아지. 다리 위치만 다른 두 프레임. */
const RUN_FRAMES: readonly (readonly string[])[] = [
  ["    ____", "   /o  o\\___", " ~(________)", "   ||    ||"],
  ["    ____", "   /o  o\\___", " ~(________)", "   /\\    /\\"],
];

/** 프레임의 시각적 폭(가장 긴 줄 길이). */
const DOG_WIDTH = Math.max(
  ...RUN_FRAMES.flatMap((frame) => frame.map((line) => line.length)),
);
const DOG_HEIGHT = RUN_FRAMES[0]!.length;

/** `--run` 의 동작을 제어하는 옵션. */
export interface RunOptions {
  /** 도착 후 강아지가 외칠 메시지. 없으면 무작위. */
  message?: string;
  /** 색상 사용 여부(기본 true). */
  color?: boolean;
  /** 프레임 간 지연(ms, 기본 90). */
  speed?: number;
}

/**
 * 달리는 강아지를 출력한다. 도착하면 결승선(🏁)을 통과하고 응원 메시지를 외친다.
 */
export async function runDog(options: RunOptions = {}): Promise<void> {
  const { message, color = true, speed = 90 } = options;
  const theme = getTheme(color);
  const text = message ?? pickRandom(MESSAGES);

  const width = terminalWidth();
  // 결승선(🏁, 약 2칸)과 약간의 여유를 빼서 달릴 수 있는 거리를 잡는다.
  const track = Math.max(0, width - DOG_WIDTH - 4);

  // TTY 가 아니면 애니메이션 없이 결과만 한 번 출력한다.
  if (!process.stdout.isTTY) {
    process.stdout.write(`${RUN_FRAMES[0]!.join("\n")}\n\n${text}\n`);
    return;
  }

  // 한 프레임 그리기: 매번 이전 그림 위로 커서를 올려 같은 자리에 다시 그린다.
  let first = true;
  const drawAt = (frame: readonly string[], offset: number, finish: boolean): void => {
    if (!first) process.stdout.write(`\x1b[${DOG_HEIGHT}A`);
    first = false;
    const pad = " ".repeat(offset);
    frame.forEach((line, i) => {
      // 결승선은 강아지 몸통 높이(가운데 줄)에 그린다.
      const flag = finish && i === DOG_HEIGHT - 2 ? "  🏁" : "";
      process.stdout.write(`\r\x1b[2K${pad}${theme.art(line)}${flag}\n`);
    });
  };

  // 한 번에 2칸씩 이동하며 다리 프레임을 번갈아 쓴다.
  const step = 2;
  let legFrame = 0;
  for (let pos = 0; pos <= track; pos += step) {
    drawAt(RUN_FRAMES[legFrame % RUN_FRAMES.length]!, pos, false);
    legFrame += 1;
    await sleep(speed);
  }

  // 결승선에 멈춰 깃발을 통과한 모습으로 마무리.
  drawAt(RUN_FRAMES[0]!, track, true);

  // 도착! 응원 메시지를 외친다.
  const wrapped = wrapText(text, Math.max(10, width - 4));
  process.stdout.write(`\n${theme.message(wrapped)}\n`);
}

/**
 * 메시지를 주어진 폭에 맞춰 단어 단위로 줄바꿈한다.
 * (render.ts 와 동일한 정책 — 한 단어가 폭보다 길면 그대로 둔다.)
 */
function wrapText(text: string, width: number): string {
  if (width <= 0) return text;
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (current === "") {
      current = word;
    } else if (current.length + 1 + word.length <= width) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.join("\n");
}
