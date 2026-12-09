"use client";

import { DeleteSavedArticleButton, type SavedArticle } from "@/features/saved-articles";
import { ConvertedResult } from "@/features/url-to-markdown";

/** 저장한 글 열기 화면: 변환 결과 화면에 삭제 버튼과 저장 시각 안내를 끼워 넣는다 */
export function SavedArticleView({ article, note }: { article: SavedArticle; note: string }) {
  return (
    <ConvertedResult
      page={article}
      action={<DeleteSavedArticleButton id={article.id} title={article.title} />}
      note={note}
    />
  );
}
