import boxen from "boxen";
import type { RenderOptions } from "./types.js";

/** 터미널 폭을 안전하게 얻는다. 알 수 없으면 80을 기본값으로 쓴다. */
function terminalWidth(): number {
  const cols = process.stdout.columns;
  return Number.isFinite(cols) && cols! > 0 ? cols! : 80;
}

/** 아트 위/아래의 빈 줄을 제거한다(좌측 들여쓰기는 보존). */
function trimBlankEdges(art: string): string {
  return art.replace(/^\n+/, "").replace(/\n+$/, "");
}

/**
 * 메시지를 주어진 폭에 맞춰 단어 단위로 줄바꿈한다.
 * 한 단어가 폭보다 길면 그 단어는 그대로 둔다(깨뜨리지 않는다).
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

/**
 * 강아지 아트와 응원 메시지를 하나의 출력 문자열로 합친다.
 * 박스를 쓰지 않을 때도 동일한 구성으로 보이도록 한다.
 */
export function render(options: RenderOptions): string {
  const { dog, message, theme, box, note } = options;

  const width = terminalWidth();
  // 박스 테두리(2) + 좌우 패딩(2) + 여유(2)를 빼서 내부 폭을 잡는다.
  const innerWidth = Math.max(10, width - 6);

  const art = theme.art(trimBlankEdges(dog.art));
  const wrappedMessage = wrapText(message, innerWidth);
  const styledMessage = theme.message(wrappedMessage);

  // 연속 출석 등 한마디가 있으면 메시지 아래에 한 줄 띄워 덧붙인다.
  const styledNote = note ? `\n\n${theme.art(wrapText(note, innerWidth))}` : "";

  const body = `${art}\n\n${styledMessage}${styledNote}`;

  if (!box) {
    return body;
  }

  // 메시지를 이미 innerWidth 로 줄바꿈했으므로 boxen 은 내용에 맞춰
  // 안전하게 크기를 잡는다. width 를 강제하지 않아 좁은 터미널에서도 깨지지 않는다.
  return boxen(body, {
    padding: 1,
    margin: 1,
    borderStyle: "round",
    borderColor: theme.border,
    title: "🐶 cheerdog",
    titleAlignment: "center",
  });
}
