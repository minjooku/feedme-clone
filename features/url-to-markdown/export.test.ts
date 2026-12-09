import { describe, expect, test } from "vitest";

import {
  buildExportMarkdown,
  buildLlmText,
  planLlmOpen,
  toMarkdownFileName,
  URL_LENGTH_LIMIT,
} from "./export";
import type { ConvertedPage } from "./types";

const page: ConvertedPage = {
  url: "https://stephango.com/saw",
  title: "Saw",
  author: "Steph Ango",
  site: "Steph Ango",
  favicon: "",
  published: "2024-01-02",
  markdown: "본문 첫 문단\n\n- 목록",
  wordCount: 120,
};

describe("buildExportMarkdown", () => {
  test("# 제목, 출처 정보, 빈 줄, 본문 순서로 만든다", () => {
    const md = buildExportMarkdown(page);

    expect(md.startsWith("# Saw\n\n")).toBe(true);
    expect(md).toContain("- 원문: https://stephango.com/saw");
    expect(md).toContain("- 저자: Steph Ango");
    expect(md).toContain("- 사이트: Steph Ango");
    expect(md).toContain("- 발행일: 2024-01-02");
    expect(md.endsWith("\n\n본문 첫 문단\n\n- 목록")).toBe(true);
  });

  test("없는 출처 항목은 빠진다", () => {
    const md = buildExportMarkdown({ ...page, author: "", site: "", published: "" });

    expect(md).toBe("# Saw\n\n- 원문: https://stephango.com/saw\n\n본문 첫 문단\n\n- 목록");
  });
});

describe("toMarkdownFileName", () => {
  test("파일명에 쓸 수 없는 문자를 빼고 .md를 붙인다", () => {
    expect(toMarkdownFileName('마크다운: 문법 / "정리"?')).toBe("마크다운-문법-정리.md");
  });

  test("제목이 비면 기본 이름을 쓴다", () => {
    expect(toMarkdownFileName("  ")).toBe("document.md");
  });
});

describe("buildLlmText", () => {
  test("프롬프트가 있으면 프롬프트 + 빈 줄 + Markdown", () => {
    expect(buildLlmText("요약해줘", "# 제목")).toBe("요약해줘\n\n# 제목");
  });

  test("프롬프트가 없으면 Markdown만", () => {
    expect(buildLlmText(null, "# 제목")).toBe("# 제목");
    expect(buildLlmText("  ", "# 제목")).toBe("# 제목");
  });
});

describe("planLlmOpen", () => {
  test("짧으면 ?q= 주소로 연다", () => {
    expect(planLlmOpen("chatgpt", "요약해줘\n\n# 제목")).toEqual({
      mode: "url",
      url: `https://chatgpt.com/?q=${encodeURIComponent("요약해줘\n\n# 제목")}`,
    });
    expect(planLlmOpen("claude", "a b")).toEqual({
      mode: "url",
      url: "https://claude.ai/new?q=a%20b",
    });
  });

  test("URL 인코딩 길이가 기준을 넘으면 빈 새 채팅 + 복사", () => {
    const long = "가".repeat(Math.ceil(URL_LENGTH_LIMIT / 9) + 1);

    expect(planLlmOpen("chatgpt", long)).toEqual({ mode: "clipboard", url: "https://chatgpt.com/" });
    expect(planLlmOpen("claude", long)).toEqual({ mode: "clipboard", url: "https://claude.ai/new" });
  });

  test("기준과 같은 길이까지는 주소 방식이다", () => {
    expect(planLlmOpen("chatgpt", "a".repeat(URL_LENGTH_LIMIT)).mode).toBe("url");
    expect(planLlmOpen("chatgpt", "a".repeat(URL_LENGTH_LIMIT + 1)).mode).toBe("clipboard");
  });
});
