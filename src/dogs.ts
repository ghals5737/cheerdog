import type { Dog } from "./types.js";

/**
 * 강아지 ASCII 아트 모음.
 *
 * 새 강아지를 추가하려면 이 배열에 객체 하나만 더하면 된다.
 * `art` 의 들여쓰기를 유지하기 위해 의도적으로 공백을 살린 템플릿 문자열을 사용한다.
 */
export const DOGS: readonly Dog[] = [
  {
    name: "puppy",
    label: "쫑긋 강아지",
    art: String.raw`
   / \__
  (    @\___
  /         O
 /   (_____/
/_____/   U
`,
  },
  {
    name: "shiba",
    label: "시바",
    art: String.raw`
      ___
     /   \__
    |  o o   \
    |  >      |
    |  ___    |
     \_____\__/
      ||   ||
`,
  },
  {
    name: "loaf",
    label: "식빵 굽는 댕댕이",
    art: String.raw`
    |\_/|
   / @ @ \
  ( > º < )
   \`>>x<<´/
   /  O  \
`,
  },
  {
    name: "happy",
    label: "신난 강아지",
    art: String.raw`
   /^ ^\
  / 0 0 \
  V\ Y /V
   / - \
  /    |
 V__) ||
`,
  },
  {
    name: "wizard",
    label: "코딩 마법사 댕댕이",
    art: String.raw`
     /\___/\
    (  o o  )
    (  =^=  )
     (______)  < let me cook! >
    /        \
   /  CODE!   \
`,
  },
  {
    name: "sleepy",
    label: "잠꾸러기 댕댕이",
    art: String.raw`
        z Z
    ______
   / -   - \
  (    ω    )
   \_(")_(")/
`,
  },
  {
    name: "corgi",
    label: "코기",
    art: String.raw`
   |\__/|
   | o o |
   |  ω  |
   |_____|
   (_) (_)
`,
  },
  {
    name: "pug",
    label: "퍼그",
    art: String.raw`
     ____
    /o  o\
   ( >ww< )
    \____/
     ^  ^
`,
  },
  {
    name: "husky",
    label: "허스키",
    art: String.raw`
    /^--^\
   ( O  O )
   (  ><  )
    \_ww_/
    /    \
`,
  },
  {
    name: "poodle",
    label: "복슬복슬 푸들",
    art: String.raw`
   (( oo ))
   (  --  )
    | ww |
    |    |
   _|    |_
`,
  },
  {
    name: "sausage",
    label: "기다란 소시지 댕댕이",
    art: String.raw`
    __
   (o o)___________
   (  o            )
    TT           TT
`,
  },
  {
    name: "detective",
    label: "명탐정 댕댕이",
    art: String.raw`
     ____
    / o o\   🔍
    \  ^  /
     |___|
   /명탐정 \
`,
  },
  {
    name: "king",
    label: "왕관 쓴 댕댕이",
    art: String.raw`
      ♔
    /^ ^\
   ( o o )
   ( =ω= )
    \___/
`,
  },
  {
    name: "party",
    label: "파티 댕댕이",
    art: String.raw`
     /\
    /  \   🎉
   ( o o )
   (  ▽  )
    \___/
`,
  },
  {
    name: "ninja",
    label: "닌자 댕댕이",
    art: String.raw`
    _______
   | _____ |
   |(o   o)|
   |  ---  |
   |_______|
`,
  },
] as const;

/** 이름으로 강아지를 찾는다. 없으면 undefined. */
export function findDog(name: string): Dog | undefined {
  const key = name.trim().toLowerCase();
  return DOGS.find((d) => d.name === key);
}

/**
 * 🌭 핫도그 꿈 — 숨은 이스터에그.
 *
 * 일반 무작위 로테이션(`DOGS`)과 `--list` 에는 일부러 넣지 않는다.
 * `--hotdog` 로 직접 부르거나, 아주 가끔(1/50) 무작위로 꿈에 나온다.
 */
export const HOTDOG_DREAM: Dog = {
  name: "hotdog",
  label: "🌭 꿈에 나온 핫도그",
  art: String.raw`
        z Z
     ______
    / -   - \    . o O ( 🌭 )
   (    ω    )
    \_(")_(")/
   ~( ﹏🌭﹏ )~
`,
};

/**
 * 😢 완료 래퍼(`cheerdog -- <명령>`)에서 명령이 실패했을 때 쓰는 시무룩 강아지.
 * 일반 로테이션/`--list` 에는 넣지 않는다.
 */
export const SAD_DOG: Dog = {
  name: "sad",
  label: "😢 시무룩 강아지",
  art: String.raw`
     ____
    /;  ;\___
   (   o    )  💧
    \______/
     |    |
`,
};
