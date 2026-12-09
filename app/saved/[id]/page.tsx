import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatSavedAt } from "@/features/saved-articles";
import { getSavedArticle } from "@/features/saved-articles/server";

import { SavedArticleView } from "./_components/saved-article-view";

export const metadata: Metadata = { title: "저장한 글 · Feedme" };

export default async function SavedArticlePage({ params }: PageProps<"/saved/[id]">) {
  const { id } = await params;
  // 없는 글과 남의 글은 RLS 때문에 똑같이 null로 온다
  const article = await getSavedArticle(id);
  if (!article) notFound();

  // "어제 저장" → "어제 저장한", "오늘 오후 4:12 저장" → "오늘 오후 4:12에 저장한"
  const when = formatSavedAt(article.savedAt).replace(/ 저장$/, "");
  const savedAt = when === "어제" ? "어제 저장한" : `${when}에 저장한`;

  return (
    <div className="flex flex-col gap-4">
      <Link href="/saved" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" />
        저장한 글
      </Link>
      <SavedArticleView article={article} note={`${savedAt} 내용이에요. 원본 페이지가 바뀌어도 그대로예요.`} />
    </div>
  );
}
