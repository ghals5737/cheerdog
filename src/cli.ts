#!/usr/bin/env node
import { parseArgs } from "node:util";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { cheer } from "./index.js";
import { DOGS } from "./dogs.js";
import { animate } from "./animate.js";
import { runDog } from "./run.js";
import { wrapCommand } from "./wrap.js";
import { recordVisit, readState, streakNote, formatStats } from "./streak.js";

/** package.json 에서 버전을 읽는다(빌드/개발 양쪽에서 ../ 위치 동일). */
function readVersion(): string {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8")) as {
      version?: string;
    };
    return pkg.version ?? "0.0.0";
  } catch {
    return "0.0.0";
  }
}

const HELP = `
🐶 cheerdog — 귀여운 강아지가 오늘도 당신을 응원합니다.

사용법:
  cheerdog [옵션]

옵션:
  -d, --dog <name>      특정 강아지 선택 (예: shiba)
  -m, --message <text>  직접 응원 메시지 지정
  -a, --animate         한 줄씩 등장하는 애니메이션 효과
  -r, --run             강아지가 터미널을 가로질러 달린다 🏁
      --hotdog          🌭 꿈에 나온 핫도그를 부른다 (이스터에그)
      --speed <ms>      애니메이션 간격(ms, 기본 60 / --run 은 90)
      --no-color        색상 끄기
      --no-box          박스 테두리 끄기
  -l, --list            사용 가능한 강아지 목록 보기
      --stats           🔥 연속 출석 등 그동안의 만남 기록 보기
      --no-streak       이번 출력에서 연속 출석 한마디를 끄기
  -v, --version         버전 출력
  -h, --help            이 도움말 출력

  -- <명령>             명령을 감싸 실행하고, 끝나면 강아지가 결과를 보고한다
                        (성공/실패·소요시간에 따라 표정이 바뀜)

예시:
  cheerdog
  cheerdog --dog shiba --animate
  cheerdog --run
  cheerdog -m "오늘도 화이팅!" --no-box
  cheerdog -- npm test
  cheerdog -- sleep 3
`;

function printDogList(): void {
  console.log("🐶 사용 가능한 강아지:\n");
  for (const dog of DOGS) {
    console.log(`  ${dog.name.padEnd(10)} ${dog.label}`);
  }
}

async function main(): Promise<void> {
  // `--` 를 기준으로 잘라, 뒤쪽은 감쌀 명령으로 따로 모은다.
  // (예: `cheerdog --no-color -- npm test` → 옵션은 앞, 명령은 뒤)
  const raw = process.argv.slice(2);
  const sep = raw.indexOf("--");
  const cliArgs = sep === -1 ? raw : raw.slice(0, sep);
  const wrapped = sep === -1 ? [] : raw.slice(sep + 1);

  const { values } = parseArgs({
    args: cliArgs,
    options: {
      dog: { type: "string", short: "d" },
      message: { type: "string", short: "m" },
      animate: { type: "boolean", short: "a", default: false },
      run: { type: "boolean", short: "r", default: false },
      hotdog: { type: "boolean", default: false },
      speed: { type: "string" },
      "no-color": { type: "boolean", default: false },
      "no-box": { type: "boolean", default: false },
      list: { type: "boolean", short: "l", default: false },
      stats: { type: "boolean", default: false },
      "no-streak": { type: "boolean", default: false },
      version: { type: "boolean", short: "v", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  // 🐕 완료 알림 래퍼: `--` 뒤에 명령이 있으면 그걸 감싸 실행한다.
  if (wrapped.length > 0) {
    await wrapCommand(wrapped, {
      color: !values["no-color"],
      box: !values["no-box"],
      message: values.message,
    });
    return;
  }

  if (values.help) {
    console.log(HELP);
    return;
  }
  if (values.version) {
    console.log(readVersion());
    return;
  }
  if (values.list) {
    printDogList();
    return;
  }
  if (values.stats) {
    console.log(formatStats(readState()));
    return;
  }

  // --run 은 자체 간격 기본값(90)을 쓰고, 그 외에는 60.
  const speed = values.speed ? Number(values.speed) : values.run ? 90 : 60;
  if (Number.isNaN(speed) || speed < 0) {
    throw new Error(`--speed 값이 올바르지 않습니다: "${values.speed}"`);
  }

  // 🏁 달리는 강아지: 박스 대신 가로 애니메이션을 보여준다.
  if (values.run) {
    await runDog({
      message: values.message,
      color: !values["no-color"],
      speed,
    });
    return;
  }

  // 차원 강아지: 이번 방문을 기록하고, 특별할 때만 한마디를 덧붙인다.
  const note = values["no-streak"] ? undefined : (streakNote(recordVisit()) ?? undefined);

  const output = cheer({
    dog: values.dog,
    message: values.message,
    color: !values["no-color"],
    box: !values["no-box"],
    hotdog: values.hotdog,
    note,
  });

  if (values.animate) {
    await animate(output, speed);
  } else {
    console.log(output);
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`\n🐶 이런! ${message}\n`);
  process.exitCode = 1;
});
