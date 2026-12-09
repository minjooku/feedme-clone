/** 서버가 페이지 하나를 변환한 결과 */
export type ConvertedPage = {
  url: string;
  title: string;
  author: string;
  site: string;
  /** 사이트 아이콘 주소. 없으면 빈 문자열 */
  favicon: string;
  /** defuddle이 찾은 발행일 원문. 없으면 빈 문자열 */
  published: string;
  /** 본문만 담은 Markdown */
  markdown: string;
  wordCount: number;
};

/** fetch: 주소 형식 오류·접속 실패·비성공 응답, empty: 본문 추출 결과가 빔 */
export type ConvertErrorKind = "fetch" | "empty";

export type ConvertError = {
  kind: ConvertErrorKind;
  /** 응답 상태 코드(받았을 때만) */
  status?: number;
  reason?: "invalid-url" | "network" | "status";
};

export type ConvertResponse =
  | { ok: true; page: ConvertedPage }
  | { ok: false; error: ConvertError };
