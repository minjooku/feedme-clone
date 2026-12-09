"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";

const subscribeNoop = () => () => {};

/** 라이트일 때 달, 다크일 때 해 아이콘을 보여 주는 테마 전환 버튼 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // 서버 렌더에서는 테마를 모르므로, 하이드레이션이 끝난 뒤에만 실제 테마로 라벨을 정한다.
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const isDark = hydrated && resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {/* 아이콘은 html.dark 클래스로 고른다. 서버 렌더와 첫 화면이 어긋나지 않는다. */}
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </Button>
  );
}
