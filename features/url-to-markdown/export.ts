import type { ConvertedPage } from "./types";

/**
 * 보낼 텍스트를 URL 인코딩한 길이가 이 값 이하이면 `?q=` 주소로, 넘으면 클립보드로 넘긴다.
 * spec의 가정(바꿀 수 있음)에 따른 보수적인 값이다.
 */
export const URL_LENGTH_LIMIT = 8000;

export type LlmTarget = "chatgpt" | "claude";

export const LLM_TARGETS: Record<LlmTarget, { name: string; base: string }> = {
  chatgpt: { name: "ChatGPT", base: "https://chatgpt.com/" },
  claude: { name: "Claude", base: "https://claude.ai/new" },
};

/** 복사·파일 저장·LLM 열기가 모두 같이 쓰는 내보낼 Markdown */
export function buildExportMarkdown(page: ConvertedPage): string {
  const source = [
    `- 원문: ${page.url}`,
    page.author && `- 저자: ${page.author}`,
    page.site && `- 사이트: ${page.site}`,
    page.published && `- 발행일: ${page.published}`,
  ].filter(Boolean);

  return `# ${page.title}\n\n${source.join("\n")}\n\n${page.markdown}`;
}

/** 페이지 제목을 파일명으로 쓸 수 있게 다듬는다 */
export function toMarkdownFileName(title: string): string {
  const base = title
    .replace(/[\\/:*?"<>|]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80)
    .replace(/^[-.]+|[-.]+$/g, "");

  return `${base || "document"}.md`;
}

export function buildLlmText(prompt: string | null, markdown: string): string {
  const trimmed = prompt?.trim();
  return trimmed ? `${trimmed}\n\n${markdown}` : markdown;
}

export type LlmOpenPlan = { mode: "url" | "clipboard"; url: string };

export function planLlmOpen(target: LlmTarget, text: string): LlmOpenPlan {
  const { base } = LLM_TARGETS[target];
  const encoded = encodeURIComponent(text);

  return encoded.length <= URL_LENGTH_LIMIT
    ? { mode: "url", url: `${base}?q=${encoded}` }
    : { mode: "clipboard", url: base };
}
