import { createClient } from "@/lib/supabase/server";

import type { SavedArticle, SavedArticleSummary } from "../types";

type Row = {
  id: string;
  url: string;
  title: string;
  site: string;
  favicon: string;
  author: string;
  published: string;
  markdown: string;
  word_count: number;
  saved_at: string;
};

/** 내가 저장한 글을 최근에 저장한 순서로. 다른 사용자의 글은 RLS가 걸러 낸다 */
export async function listSavedArticles(): Promise<SavedArticleSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_articles")
    .select("id, url, title, site, favicon, saved_at")
    .order("saved_at", { ascending: false });
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    url: row.url,
    title: row.title,
    site: row.site,
    favicon: row.favicon,
    savedAt: row.saved_at,
  }));
}

/** 내가 저장한 글 하나. 없거나 남의 글이면 null */
export async function getSavedArticle(id: string): Promise<SavedArticle | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_articles")
    .select("id, url, title, site, favicon, author, published, markdown, word_count, saved_at")
    .eq("id", id)
    .maybeSingle<Row>();
  // 형식이 맞지 않는 id도 "없는 글"로 본다
  if (error || !data) return null;
  return {
    id: data.id,
    url: data.url,
    title: data.title,
    site: data.site,
    favicon: data.favicon,
    author: data.author,
    published: data.published,
    markdown: data.markdown,
    wordCount: data.word_count,
    savedAt: data.saved_at,
  };
}
