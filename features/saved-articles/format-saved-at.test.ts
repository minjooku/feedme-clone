import { expect, test } from "vitest";

import { formatSavedAt } from "./format-saved-at";

// 기준 시각: 한국 시간 2026-12-09 17:00
const NOW = new Date("2026-12-09T08:00:00Z");

test("오늘 저장한 글은 '오늘 오후 4:12 저장'처럼 시각을 보여 준다", () => {
  expect(formatSavedAt("2026-12-09T07:12:00Z", NOW)).toBe("오늘 오후 4:12 저장");
});

test("한국 시간 자정이 지나면 UTC 날짜가 같아도 어제로 본다", () => {
  // 한국 시간 2026-12-08 23:30 = UTC 2026-12-08 14:30
  expect(formatSavedAt("2026-12-08T14:30:00Z", NOW)).toBe("어제 저장");
});

test("그 전에 저장한 글은 '2026년 11월 27일 저장'처럼 날짜를 보여 준다", () => {
  expect(formatSavedAt("2026-11-27T03:00:00Z", NOW)).toBe("2026년 11월 27일 저장");
});
