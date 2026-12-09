import { LinkIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import type { ConvertedPage } from "../types";

function formatPublished(published: string): string {
  const date = new Date(published);
  if (!published || Number.isNaN(date.getTime())) return published;
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "long" }).format(date);
}

/** action: 오른쪽 위 버튼 자리, note: 주소 아래 안내 자리. 화면을 조합하는 쪽이 채운다 */
export function ResultHeader({
  page,
  action,
  note,
}: {
  page: ConvertedPage;
  action?: React.ReactNode;
  note?: React.ReactNode;
}) {
  const published = formatPublished(page.published);

  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {page.favicon && (
              // eslint-disable-next-line @next/next/no-img-element -- 임의 사이트 아이콘이라 next/image 대상이 아니다
              <img src={page.favicon} alt="" className="size-4 rounded-sm" />
            )}
            <span>{page.site}</span>
            {published && (
              <>
                <span aria-hidden="true">·</span>
                <span>{published}</span>
              </>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        <h2 className="font-heading text-2xl leading-tight font-semibold tracking-tight text-balance">
          {page.title}
        </h2>
        {page.author && <p className="text-sm text-muted-foreground">{page.author}</p>}
        <p className="mt-1 flex items-center gap-1.5 text-sm break-all text-muted-foreground">
          <LinkIcon className="size-4 shrink-0" />
          <a href={page.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
            {page.url}
          </a>
        </p>
        {note && <p className="text-sm text-muted-foreground">{note}</p>}
      </CardContent>
    </Card>
  );
}
