"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/** 처음에는 시스템 설정을 따르고, 바꾼 선택은 이 브라우저에 기억한다 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
