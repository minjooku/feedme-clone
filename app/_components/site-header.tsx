import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { AuthNav } from "@/features/auth";

/** 모든 화면이 함께 쓰는 헤더. 로그인 상태는 서버에서 확인해 그린다 */
export function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h1 className="font-heading text-xl font-semibold tracking-tight">
          <Link href="/">Feedme</Link>
        </h1>
        <p className="text-sm text-muted-foreground">웹 페이지를 LLM이 읽기 좋은 Markdown으로</p>
      </div>
      <nav className="flex items-center gap-1">
        <AuthNav />
        <ThemeToggle />
      </nav>
    </header>
  );
}
