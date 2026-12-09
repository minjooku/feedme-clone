"use client";

import { SaveArticleButton } from "@/features/saved-articles";
import { UrlToMarkdown } from "@/features/url-to-markdown";

type Props = {
  signedIn: boolean;
  /** 로그인 뒤 돌아와 다시 변환할 주소 */
  initialUrl?: string;
  /** 다시 변환한 결과를 바로 저장할지 */
  autoSave: boolean;
};

/** 홈 화면: 변환기에 "내 글에 저장" 버튼을 끼워 넣는다 */
export function HomeConverter({ signedIn, initialUrl, autoSave }: Props) {
  return (
    <UrlToMarkdown
      initialUrl={initialUrl}
      renderResultAction={(page) => (
        <SaveArticleButton article={page} signedIn={signedIn} autoSave={autoSave && signedIn} />
      )}
    />
  );
}
