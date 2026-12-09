"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/supabase/current-user";
import { createClient } from "@/lib/supabase/server";

import type { ArticleSnapshot } from "../types";

export type SaveResult = { ok: true } | { ok: false; reason: "signed-out" | "failed" };

/** 변환 결과를 내 글에 저장한다. 같은 주소면 내용과 저장 시각을 최신으로 바꾼다 */
export async function saveArticle(article: ArticleSnapshot): Promise<SaveResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, reason: "signed-out" };

  const supabase = await createClient();
  const { error } = await supabase.from("saved_articles").upsert(
    {
      user_id: user.id,
      url: article.url,
      title: article.title,
      site: article.site,
      favicon: article.favicon,
      author: article.author,
      published: article.published,
      markdown: article.markdown,
      word_count: article.wordCount,
      saved_at: new Date().toISOString(),
    },
    { onConflict: "user_id,url" },
  );
  if (error) return { ok: false, reason: "failed" };

  revalidatePath("/saved");
  return { ok: true };
}

/** 이 주소를 이미 내 글에 저장했는지 */
export async function isArticleSaved(url: string): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  const supabase = await createClient();
  const { count } = await supabase
    .from("saved_articles")
    .select("id", { count: "exact", head: true })
    .eq("url", url);
  return (count ?? 0) > 0;
}

/** 내 저장한 글 하나를 지운다. 남의 글은 RLS 때문에 지워지지 않는다 */
export async function deleteSavedArticle(id: string): Promise<{ ok: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false };
  const supabase = await createClient();
  const { error, count } = await supabase.from("saved_articles").delete({ count: "exact" }).eq("id", id);
  if (error || !count) return { ok: false };
  revalidatePath("/saved");
  return { ok: true };
}
