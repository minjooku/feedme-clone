"use client";

import { BookmarkCheckIcon, BookmarkIcon, Loader2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";

import { isArticleSaved, saveArticle } from "../server/actions";
import type { ArticleSnapshot } from "../types";

type Props = {
  article: ArticleSnapshot;
  signedIn: boolean;
  /** 로그인하려고 나갔다가 돌아온 경우: 보이자마자 저장한다 */
  autoSave?: boolean;
};

/** 로그인하면 이 주소를 다시 변환해 저장하도록 홈 주소에 표시를 남긴다 */
export function saveAfterLoginHref(url: string) {
  const next = `/?${new URLSearchParams({ url, save: "1" })}`;
  return `/auth/login?${new URLSearchParams({ next, reason: "save" })}`;
}

export function SaveArticleButton({ article, signedIn, autoSave = false }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const started = useRef(false);

  async function save() {
    setStatus("saving");
    const result = await saveArticle(article);
    if (!result.ok) {
      setStatus("idle");
      toast.error("저장하지 못했어요", { description: "잠시 뒤 다시 시도해 주세요." });
      return;
    }
    setStatus("saved");
    toast.success("내 글에 저장했어요", {
      description: "저장한 글에서 다시 볼 수 있어요",
      action: { label: "보기", onClick: () => router.push("/saved") },
    });
  }

  useEffect(() => {
    if (!signedIn || started.current) return;
    started.current = true;
    if (autoSave) {
      // 새로고침해도 다시 저장하지 않도록 주소의 표시를 지운다
      router.replace("/", { scroll: false });
      // 효과 안에서 바로 상태를 바꾸지 않고 다음 틱에 저장을 시작한다
      void Promise.resolve().then(save);
      return;
    }
    void isArticleSaved(article.url).then((saved) => {
      if (saved) setStatus((current) => (current === "idle" ? "saved" : current));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 결과가 보일 때 한 번만 확인한다
  }, [signedIn, autoSave, article.url]);

  if (!signedIn) {
    return (
      <Link href={saveAfterLoginHref(article.url)} className={buttonVariants({ variant: "outline", size: "sm" })}>
        <BookmarkIcon data-icon="inline-start" />
        내 글에 저장
      </Link>
    );
  }

  if (status === "saved") {
    return (
      <Button variant="outline" size="sm" disabled className="disabled:opacity-100">
        <BookmarkCheckIcon data-icon="inline-start" />
        저장됨
      </Button>
    );
  }

  return (
    <Button variant="outline" size="sm" onClick={save} disabled={status === "saving"}>
      {status === "saving" ? (
        <Loader2Icon data-icon="inline-start" className="animate-spin" />
      ) : (
        <BookmarkIcon data-icon="inline-start" />
      )}
      {status === "saving" ? "저장하는 중..." : "내 글에 저장"}
    </Button>
  );
}
