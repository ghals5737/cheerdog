/** 지정한 밀리초만큼 기다린다. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 완성된 출력 문자열을 한 줄씩 차례로 드러내어 간단한 등장 애니메이션을 준다.
 * - TTY 가 아니면(파이프/리다이렉트) 애니메이션 없이 한 번에 출력한다.
 * - 어떤 환경에서도 최종 출력 내용은 동일하다.
 *
 * @param output 출력할 전체 문자열
 * @param delayMs 줄 사이 지연(ms)
 */
export async function animate(output: string, delayMs = 60): Promise<void> {
  const lines = output.split("\n");

  if (!process.stdout.isTTY) {
    process.stdout.write(`${output}\n`);
    return;
  }

  for (const line of lines) {
    process.stdout.write(`${line}\n`);
    await sleep(delayMs);
  }
}
