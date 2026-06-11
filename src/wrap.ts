/**
 * 완료 알림 래퍼 (`cheerdog -- <명령> [인자...]`).
 *
 * `--` 뒤에 온 명령을 감싸 그대로 실행하고(자식의 출력은 화면에 그대로 흘려보낸다),
 * 명령이 끝나면 소요 시간과 성공/실패에 따라 강아지가 보고한다.
 *
 * - 성공(종료코드 0): 신난 강아지 + 소요 시간
 * - 실패: 시무룩 강아지 + 위로 + 종료코드
 * - 자식 프로세스의 종료코드를 그대로 우리 종료코드로 물려준다.
 * - 완료 시 터미널 벨(\x07)을 울려 자리를 비웠어도 알아챌 수 있게 한다.
 */
import { spawn } from "node:child_process";
import { render } from "./render.js";
import { getTheme } from "./theme.js";
import { pickRandom } from "./random.js";
import { findDog, SAD_DOG } from "./dogs.js";
import type { Dog } from "./types.js";

/** 완료 래퍼 동작 옵션. */
export interface WrapOptions {
  /** 색상 사용 여부(기본 true). */
  color?: boolean;
  /** 박스 사용 여부(기본 true). */
  box?: boolean;
  /** 보고 메시지를 직접 지정(기본: 결과에 맞춰 자동 생성). */
  message?: string;
}

/** 소요 시간(ms)을 사람이 읽기 좋은 한국어로 만든다. */
function formatDuration(ms: number): string {
  const totalSeconds = ms / 1000;
  if (totalSeconds < 60) return `${totalSeconds.toFixed(1)}초`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.round(totalSeconds % 60);
  return `${minutes}분 ${seconds}초`;
}

/** 성공 메시지 후보(소요 시간을 끼워 넣는다). */
function successMessage(duration: string): string {
  return pickRandom([
    `다 했다멍! ${duration} 만에 끝냈다멍! 🎉`,
    `명령 성공이다멍! ${duration} 걸렸다멍! 잘했다멍! ✅`,
    `초록불이다멍! ${duration} 만에 통과했다멍! 🌱`,
    `깔끔하게 끝났다멍! ${duration} 수고했다멍! 🏆`,
  ]);
}

/** 실패 메시지 후보(종료코드를 끼워 넣는다). */
function failMessage(code: number): string {
  return pickRandom([
    `으앙... 에러 코드 ${code}가 났다멍. 같이 고쳐보자멍! 🩹`,
    `이번엔 안 됐다멍(코드 ${code}). 괜찮다멍, 다시 해보자멍! 💪`,
    `실패해도 괜찮다멍. 로그 천천히 읽어보자멍(코드 ${code})! 🔍`,
    `코드 ${code}라니 속상하다멍... 그래도 넌 잘하고 있다멍! 🐾`,
  ]);
}

/** 결과 보고 박스를 출력한다. */
function report(dog: Dog, message: string, options: WrapOptions): void {
  const output = render({
    dog,
    message,
    theme: getTheme(options.color ?? true),
    box: options.box ?? true,
  });
  // 자식 출력과 보고 사이에 한 줄 띄우고, 완료를 알리는 벨을 울린다.
  process.stdout.write(`\n${output}\n\x07`);
}

/**
 * `--` 뒤 명령을 감싸 실행하고, 끝나면 강아지가 결과를 보고한다.
 *
 * @param argv 실행할 명령과 인자 (예: `["npm", "test"]`)
 */
export function wrapCommand(argv: readonly string[], options: WrapOptions = {}): Promise<void> {
  return new Promise((resolve) => {
    const [command, ...args] = argv;
    if (!command) {
      report(SAD_DOG, "감쌀 명령이 없다멍. 예: cheerdog -- npm test 🐾", options);
      process.exitCode = 1;
      resolve();
      return;
    }

    const start = Date.now();
    // stdio: "inherit" — 자식의 출력/입력을 우리 터미널에 그대로 연결한다.
    const child = spawn(command, args, { stdio: "inherit" });

    // spawn 실패 시 'error' 와 'close' 가 둘 다 올 수 있어 한 번만 보고하도록 가드.
    let reported = false;
    const finish = (): void => {
      reported = true;
      resolve();
    };

    child.on("error", (err) => {
      if (reported) return;
      const reason = err instanceof Error ? err.message : String(err);
      report(SAD_DOG, `명령을 실행할 수 없었다멍: ${reason} 😢`, options);
      process.exitCode = 127;
      finish();
    });

    child.on("close", (code, signal) => {
      if (reported) return;
      const duration = formatDuration(Date.now() - start);
      const exitCode = code ?? 1;
      const ok = code === 0;

      const dog = ok ? findDog("happy")! : SAD_DOG;
      const message =
        options.message ??
        (ok
          ? successMessage(duration)
          : signal
            ? `명령이 ${signal} 신호로 멈췄다멍. 괜찮냐멍? 🐾`
            : failMessage(exitCode));

      report(dog, message, options);
      // 자식의 종료코드를 그대로 물려준다(스크립트/CI 에서 자연스럽게 동작).
      process.exitCode = exitCode;
      finish();
    });
  });
}
