// 사용자가 한국어로 쓰는 앱이므로 저장 시각은 한국 시간으로 보여 준다. 서버와 브라우저가 같은 글자를 그린다.
const TIME_ZONE = "Asia/Seoul";

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, dateStyle: "short" });
const timeFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" });
const dateFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: TIME_ZONE, dateStyle: "long" });

/** 저장 시각을 "오늘 오후 4:12 저장", "어제 저장", "2026년 11월 27일 저장" 중 하나로 */
export function formatSavedAt(savedAt: string, now: Date = new Date()): string {
  const saved = new Date(savedAt);
  const today = dayKey.format(now);
  const yesterday = dayKey.format(new Date(now.getTime() - 24 * 60 * 60 * 1000));
  const savedDay = dayKey.format(saved);

  if (savedDay === today) return `오늘 ${timeFormat.format(saved)} 저장`;
  if (savedDay === yesterday) return "어제 저장";
  return `${dateFormat.format(saved)} 저장`;
}
