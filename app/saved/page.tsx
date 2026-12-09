import type { Metadata } from "next";

import { SavedArticleList } from "@/features/saved-articles";
import { listSavedArticles } from "@/features/saved-articles/server";

export const metadata: Metadata = { title: "저장한 글 · Feedme" };

export default async function SavedPage() {
  const articles = await listSavedArticles();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-heading text-lg font-semibold">저장한 글</h2>
        {articles.length > 0 && (
          <p className="text-sm text-muted-foreground">{articles.length}개 · 최근에 저장한 순서</p>
        )}
      </div>
      <SavedArticleList articles={articles} />
    </div>
  );
}
