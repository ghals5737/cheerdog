/**
 * cheerdog 전반에서 공유하는 타입 정의.
 */

/** 강아지 ASCII 아트 한 마리를 표현한다. */
export interface Dog {
  /** `--dog <name>` 으로 선택할 때 쓰는 고유 키 (kebab-case). */
  readonly name: string;
  /** 목록(`--list`)에 보여줄 사람이 읽기 좋은 이름. */
  readonly label: string;
  /** 여러 줄로 이루어진 ASCII 아트 본문. */
  readonly art: string;
}

/** 색상 테마 — 출력의 각 부분에 적용할 chalk 스타일러. */
export interface Theme {
  readonly art: (s: string) => string;
  readonly message: (s: string) => string;
  readonly border: string;
}

/** 렌더링 동작을 제어하는 옵션. */
export interface RenderOptions {
  /** 그릴 강아지. */
  readonly dog: Dog;
  /** 강아지 아래에 출력할 응원 메시지. */
  readonly message: string;
  /** 사용할 색상 테마. */
  readonly theme: Theme;
  /** boxen 박스로 감쌀지 여부. */
  readonly box: boolean;
  /** 메시지 아래에 덧붙일 강아지 한마디(연속 출석 등). 없으면 생략. */
  readonly note?: string;
}
