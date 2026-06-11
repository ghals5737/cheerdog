/**
 * 작은 무작위 선택 유틸. 빈 배열이 들어오면 안전하게 에러를 던진다.
 */
export function pickRandom<T>(items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error("pickRandom: 빈 배열에서는 선택할 수 없습니다.");
  }
  const index = Math.floor(Math.random() * items.length);
  // noUncheckedIndexedAccess 대응: 위 길이 검사로 항상 유효한 인덱스가 보장된다.
  return items[index]!;
}
