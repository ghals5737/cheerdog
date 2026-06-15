# 🐶 cheerdog

> 터미널에서 귀여운 강아지 ASCII 아트와 함께 오늘도 고생한 당신을 응원하는 CLI 도구.

```
╭───────────── 🐶 cheerdog ─────────────╮
│                                        │
│        ___                             │
│       /   \__                          │
│      |  o o   \                        │
│      |  >      |                       │
│      |  ___    |                       │
│       \_____\__/                       │
│        ||   ||                         │
│                                        │
│   오늘도 코딩하느라 고생했어요! 힘내세요! 🐾   │
│                                        │
╰────────────────────────────────────────╯
```

## ✨ 특징

- 🐕 15종의 귀여운 강아지 ASCII 아트 (무작위 출력)
- 💬 개발자를 응원하는 42개의 무작위 메시지
- 🎨 ANSI 컬러 테마 & `boxen` 박스 데코
- ⌨️ 한 줄씩 등장하는 애니메이션 효과 (`--animate`)
- 🏁 터미널을 가로질러 달리는 강아지 (`--run`)
- ⏱️ 명령을 감싸 실행하고 끝나면 결과를 보고하는 완료 알림 (`cheerdog -- <명령>`)
- 🔥 세션을 넘나들며 연속 출석을 기억하는 차원 강아지 (`--stats`)
- 🌭 아주 가끔 꿈에 나오는 핫도그 (숨은 이스터에그)
- 📐 터미널 폭에 맞춘 자동 줄바꿈 — 좁은 창에서도 안 깨짐
- 🧩 모듈화된 구조 + 라이브러리로도 사용 가능

## 📦 설치

```bash
# 저장소에서 직접
git clone <repo-url> cheerdog && cd cheerdog
npm install
npm run build

# 전역 링크해서 어디서나 실행
npm link
cheerdog
```

> npm 에 배포된 뒤에는 `npm install -g cheerdog` 또는 `npx cheerdog` 로 바로 쓸 수 있습니다.

## 🚀 사용법

```bash
cheerdog                       # 무작위 강아지 + 무작위 응원
cheerdog --dog shiba           # 특정 강아지 선택
cheerdog --animate             # 한 줄씩 등장하는 애니메이션
cheerdog --run                 # 강아지가 터미널을 가로질러 달린다 🏁
cheerdog --hotdog              # 🌭 꿈에 나온 핫도그 (이스터에그)
cheerdog -- npm test           # 명령을 감싸 실행 → 끝나면 강아지가 결과 보고 ⏱️
cheerdog --stats               # 🔥 연속 출석 등 그동안의 기록 보기
cheerdog -m "오늘도 화이팅!"     # 메시지 직접 지정
cheerdog --no-color --no-box   # 꾸밈 없이 순수 텍스트
cheerdog --list                # 강아지 목록 보기
```

### 🔥 차원 강아지 (연속 출석)

강아지는 만날 때마다 `~/.cheerdog/state.json` 에 살짝 기록을 남겨,
며칠 연속 만났는지·얼마 만에 다시 왔는지를 기억합니다.

```bash
cheerdog            # 특별한 날이면 한마디 덧붙임 ("3일 연속 만났어요! 🔥")
cheerdog --stats    # 처음 만난 날·연속 출석·최장 연속·누적 만남 기록 보기
cheerdog --no-streak  # 이번 출력에선 연속 출석 한마디를 끄기
```

- 첫 만남 → "처음 만났어요!", 오랜만 → "N일 만이에요! 보고 싶었어요! 🥺"
- 기록 파일을 읽고 쓰지 못하는 환경에서도 응원은 멈추지 않습니다(조용히 건너뜀).

### ⏱️ 완료 알림 래퍼

오래 걸리는 명령을 `cheerdog --` 뒤에 붙이면, 그 명령을 그대로 실행하고
끝났을 때 강아지가 **소요 시간과 성공/실패**를 보고합니다. 다른 일을 하다가도
완료를 알아챌 수 있게 터미널 벨도 한 번 울려요.

```bash
cheerdog -- npm test       # 성공하면 신난 강아지 + 소요 시간
cheerdog -- npm run build  # 실패하면 시무룩 강아지 + 위로 + 종료코드
```

- 자식 명령의 **종료코드를 그대로 물려주므로** CI·스크립트에서도 안전하게 쓸 수 있습니다.
- 복잡한 셸 문법(`&&`, 파이프 등)은 셸이 먼저 해석하니, 필요하면
  `cheerdog -- sh -c "cmd1 && cmd2"` 처럼 감싸세요.

### 옵션

| 옵션 | 설명 |
|------|------|
| `-d, --dog <name>` | 특정 강아지 선택 (`--list` 로 이름 확인) |
| `-m, --message <text>` | 응원 메시지 직접 지정 |
| `-a, --animate` | 한 줄씩 등장 애니메이션 |
| `-r, --run` | 강아지가 터미널을 가로질러 달린다 🏁 |
| `--hotdog` | 🌭 꿈에 나온 핫도그 (이스터에그) |
| `-- <명령>` | 명령을 감싸 실행하고 끝나면 결과를 보고 ⏱️ |
| `--speed <ms>` | 애니메이션 간격 (기본 60ms, `--run` 은 90ms) |
| `--no-color` | 색상 끄기 |
| `--no-box` | 박스 테두리 끄기 |
| `-l, --list` | 강아지 목록 |
| `--stats` | 🔥 연속 출석 등 만남 기록 보기 |
| `--no-streak` | 이번 출력에서 연속 출석 한마디 끄기 |
| `-v, --version` | 버전 |
| `-h, --help` | 도움말 |

## 🧑‍💻 개발

```bash
npm run dev          # tsx 로 소스 직접 실행
npm run dev -- -a    # 옵션 전달
npm run typecheck    # 타입 검사
npm run build        # dist/ 로 컴파일
```

## 🧩 라이브러리로 사용

```ts
import { cheer, runDog, wrapCommand } from "cheerdog";

console.log(cheer());                          // 무작위
console.log(cheer({ dog: "shiba", box: false }));
console.log(cheer({ hotdog: true }));          // 🌭 핫도그 꿈

await runDog();                                // 🏁 강아지가 달린다 (TTY)
await wrapCommand(["npm", "test"]);            // ⏱️ 명령 감싸 실행 + 결과 보고
```

## 🏗️ 프로젝트 구조

```
cheerdog/
├── src/
│   ├── cli.ts        # CLI 엔트리포인트 (인자 파싱)
│   ├── index.ts      # 공개 API (cheer())
│   ├── dogs.ts       # 강아지 ASCII 아트 데이터
│   ├── messages.ts   # 응원 메시지 데이터
│   ├── theme.ts      # 색상 테마
│   ├── render.ts     # 합성 & 줄바꿈 & boxen
│   ├── animate.ts    # 한 줄씩 등장 애니메이션
│   ├── run.ts        # 🏁 달리는 강아지 애니메이션
│   ├── wrap.ts       # ⏱️ 완료 알림 래퍼 (cheerdog -- <명령>)
│   ├── streak.ts     # 🔥 연속 출석 기억 (~/.cheerdog/state.json)
│   ├── random.ts     # 무작위 선택 유틸
│   └── types.ts      # 공유 타입
├── package.json
├── tsconfig.json
└── README.md
```

### 강아지/메시지 추가하기

- 강아지: `src/dogs.ts` 의 `DOGS` 배열에 `{ name, label, art }` 객체 추가
- 메시지: `src/messages.ts` 의 `MESSAGES` 배열에 문자열 추가

확장 지점이 데이터로 분리돼 있어 코드 수정 없이 콘텐츠만 늘릴 수 있습니다.

## 📄 라이선스

MIT
