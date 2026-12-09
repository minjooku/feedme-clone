import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

import type { ConvertResponse } from "../types";

// 일부 사이트가 기본 fetch User-Agent를 막으므로 일반 브라우저와 비슷하게 보낸다.
const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  // Accept-Language는 보내지 않는다. ko를 보내면 x.com 같은 SNS가 로그인 안내 문구를 본문처럼 내려 준다.
};

function parseHttpUrl(input: string): URL | null {
  try {
    const url = new URL(input.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** 이미 받은 HTML에서 본문을 Markdown으로 추출한다 */
export async function extractFromHtml(html: string, url: string): Promise<ConvertResponse> {
  const { document } = parseHTML(html);
  const result = await Defuddle(document, url, { markdown: true });
  const markdown = (result.content ?? "").trim();

  if (!markdown || result.wordCount === 0) {
    return { ok: false, error: { kind: "empty" } };
  }

  return {
    ok: true,
    page: {
      url,
      title: result.title?.trim() || new URL(url).hostname,
      author: result.author?.trim() ?? "",
      site: result.site?.trim() || result.domain || "",
      favicon: result.favicon ?? "",
      published: result.published?.trim() ?? "",
      markdown,
      wordCount: result.wordCount,
    },
  };
}

/** 주소의 페이지를 서버에서 가져와 본문을 Markdown으로 바꾼다 */
export async function convertUrl(input: string): Promise<ConvertResponse> {
  const url = parseHttpUrl(input);
  if (!url) return { ok: false, error: { kind: "fetch", reason: "invalid-url" } };

  let response: Response;
  try {
    response = await fetch(url, {
      headers: BROWSER_HEADERS,
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return { ok: false, error: { kind: "fetch", reason: "network" } };
  }

  if (!response.ok) {
    return { ok: false, error: { kind: "fetch", reason: "status", status: response.status } };
  }

  const html = await response.text();
  return extractFromHtml(html, response.url || url.href);
}
