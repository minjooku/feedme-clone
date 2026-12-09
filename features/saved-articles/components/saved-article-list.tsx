import { BookmarkIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

import { formatSavedAt } from "../format-saved-at";
import type { SavedArticleSummary } from "../types";

export function SavedArticleList({ articles }: { articles: SavedArticleSummary[] }) {
  if (articles.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookmarkIcon />
          </EmptyMedia>
          <EmptyTitle>아직 저장한 글이 없어요</EmptyTitle>
          <EmptyDescription>변환한 글에서 &ldquo;내 글에 저장&rdquo;을 누르면 여기에 모여요.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
            글 변환하러 가기
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <Card className="gap-0 py-0">
      <ul className="divide-y">
        {articles.map((article) => (
          <li key={article.id}>
            <Link href={`/saved/${article.id}`} className="flex flex-col gap-1 px-6 py-4 hover:bg-muted">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                {article.favicon && (
                  // eslint-disable-next-line @next/next/no-img-element -- 임의 사이트 아이콘이라 next/image 대상이 아니다
                  <img src={article.favicon} alt="" className="size-4 rounded-sm" />
                )}
                {article.site}
              </span>
              <span className="font-medium text-pretty">{article.title}</span>
              <span className="text-sm text-muted-foreground">{formatSavedAt(article.savedAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
