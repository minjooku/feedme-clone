import { ThemeToggle } from "@/components/theme-toggle";
import { UrlToMarkdown } from "@/features/url-to-markdown";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 pt-5 pb-10 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-heading text-xl font-semibold tracking-tight">Feedme</h1>
          <p className="text-sm text-muted-foreground">웹 페이지를 LLM이 읽기 좋은 Markdown으로</p>
        </div>
        <ThemeToggle />
      </header>
      <UrlToMarkdown />
    </main>
  );
}
