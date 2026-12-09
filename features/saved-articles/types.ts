/** 저장한 글: 저장 시점 변환 결과의 스냅숏 */
export type SavedArticle = {
  id: string;
  url: string;
  title: string;
  site: string;
  favicon: string;
  author: string;
  published: string;
  markdown: string;
  wordCount: number;
  savedAt: string;
};

/** 목록에 보여 줄 만큼만 */
export type SavedArticleSummary = Pick<SavedArticle, "id" | "url" | "title" | "site" | "favicon" | "savedAt">;

/** 저장할 변환 결과. url-to-markdown의 ConvertedPage와 모양이 같다 */
export type ArticleSnapshot = Omit<SavedArticle, "id" | "savedAt">;
