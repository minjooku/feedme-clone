"use client";

import { CircleAlertIcon, LinkIcon, Loader2Icon, XIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import { buildExportMarkdown } from "../export";
import type { ConvertError, ConvertedPage, ConvertResponse } from "../types";
import { ExportPanel } from "./export-panel";
import { MarkdownView } from "./markdown-view";
import { ResultHeader } from "./result-header";

const EXAMPLES = [
  { label: "예시: 블로그 글", url: "https://stephango.com/saw" },
  { label: "예시: 긴 문서", url: "https://ko.wikipedia.org/wiki/대한민국" },
];

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; error: ConvertError }
  | { status: "result"; page: ConvertedPage; id: number };

type UrlToMarkdownProps = {
  /** 처음 열 때 이 주소를 바로 변환한다(예: 로그인 뒤 돌아왔을 때) */
  initialUrl?: string;
  /** 결과 머리 카드 오른쪽 위에 둘 버튼. 화면을 조합하는 쪽이 채운다 */
  renderResultAction?: (page: ConvertedPage) => React.ReactNode;
};

export function UrlToMarkdown({ initialUrl, renderResultAction }: UrlToMarkdownProps = {}) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [state, setState] = useState<State>({ status: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);
  const resultCount = useRef(0);

  const loading = state.status === "loading";

  async function convert(target: string) {
    if (!target.trim() || loading) return;
    setState({ status: "loading" });

    let data: ConvertResponse;
    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      data = await response.json();
    } catch {
      data = { ok: false, error: { kind: "fetch", reason: "network" } };
    }

    setState(
      data.ok
        ? { status: "result", page: data.page, id: ++resultCount.current }
        : { status: "error", error: data.error },
    );
  }

  const startedInitial = useRef(false);
  useEffect(() => {
    if (!initialUrl || startedInitial.current) return;
    startedInitial.current = true;
    void convert(initialUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 첫 화면에서 한 번만 변환한다
  }, [initialUrl]);

  function reset() {
    setUrl("");
    setState({ status: "idle" });
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          convert(url);
        }}
      >
        <Field>
          <FieldLabel htmlFor="page-url">변환할 페이지 주소</FieldLabel>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Input
                ref={inputRef}
                id="page-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder="https://example.com/article"
                className="pr-9"
                value={url}
                disabled={loading}
                onChange={(event) => setUrl(event.target.value)}
              />
              {url && !loading && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="지우기"
                  className="absolute top-0.5 right-0.5 text-muted-foreground"
                  onClick={reset}
                >
                  <XIcon />
                </Button>
              )}
            </div>
            <Button type="submit" disabled={loading || !url.trim()}>
              {loading && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
              {loading ? "변환 중…" : "변환"}
            </Button>
          </div>
        </Field>
      </form>

      {state.status === "idle" && (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LinkIcon />
            </EmptyMedia>
            <EmptyTitle>주소를 붙여넣어 시작하세요</EmptyTitle>
            <EmptyDescription>
              본문만 골라 Markdown으로 바꿔 드려요. 복사하거나 ChatGPT·Claude로 바로 넘길 수 있어요.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center">
            {EXAMPLES.map((example) => (
              <Button
                key={example.url}
                variant="outline"
                size="sm"
                onClick={() => {
                  setUrl(example.url);
                  convert(example.url);
                }}
              >
                {example.label}
              </Button>
            ))}
          </EmptyContent>
        </Empty>
      )}

      {state.status === "loading" && <LoadingView />}
      {state.status === "error" && <ErrorView error={state.error} />}
      {state.status === "result" && (
        <ConvertedResult key={state.id} page={state.page} action={renderResultAction?.(state.page)} />
      )}
    </div>
  );
}

/** 넓은 화면은 본문 오른쪽에 내보내기 패널이 따라오고, 좁은 화면은 헤더 → 내보내기 → 본문으로 쌓인다 */
function ResultLayout({ head, side, body }: { head: React.ReactNode; side: React.ReactNode; body: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-x-6">
      <div className="min-w-0 lg:col-start-1 lg:row-start-1">{head}</div>
      <aside className="flex flex-col gap-4 lg:sticky lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">{side}</aside>
      <div className="min-w-0 lg:col-start-1 lg:row-start-2">{body}</div>
    </div>
  );
}

/** 변환 결과 화면(머리 카드·본문·내보내기). 저장한 글 열기 화면도 이 구성을 그대로 쓴다 */
export function ConvertedResult({
  page,
  action,
  note,
}: {
  page: ConvertedPage;
  action?: React.ReactNode;
  note?: React.ReactNode;
}) {
  const markdown = useMemo(() => buildExportMarkdown(page), [page]);

  return (
    <ResultLayout
      head={<ResultHeader page={page} action={action} note={note} />}
      side={<ExportPanel title={page.title} wordCount={page.wordCount} markdown={markdown} />}
      body={
        <Card>
          <CardContent>
            <MarkdownView markdown={page.markdown} />
          </CardContent>
        </Card>
      }
    />
  );
}

function LoadingView() {
  return (
    <div aria-busy="true" aria-label="변환 중">
      <ResultLayout
        head={
          <Card>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-6 w-4/5" />
              <Skeleton className="h-3.5 w-28" />
            </CardContent>
          </Card>
        }
        side={
          <Card>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-9" />
              <Skeleton className="h-9" />
            </CardContent>
          </Card>
        }
        body={
          <Card>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-3.5" />
              <Skeleton className="h-3.5 w-[94%]" />
              <Skeleton className="h-3.5 w-[88%]" />
              <Skeleton className="h-3.5 w-3/5" />
              <Skeleton className="mt-3 h-5 w-2/5" />
              <Skeleton className="h-3.5" />
              <Skeleton className="h-3.5 w-3/4" />
            </CardContent>
          </Card>
        }
      />
    </div>
  );
}

function fetchErrorDetail(error: ConvertError): string {
  if (error.reason === "invalid-url") return "http:// 또는 https://로 시작하는 주소인지 확인해 주세요.";
  if (error.status === 403) return "사이트가 자동 접근을 막았을 수 있어요 (응답 403).";
  if (error.status) return `사이트가 오류 응답을 돌려줬어요 (응답 ${error.status}).`;
  return "주소에 접속하지 못했어요. 도메인이 맞는지 확인해 주세요.";
}

function ErrorView({ error }: { error: ConvertError }) {
  if (error.kind === "empty") {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>본문을 찾지 못했어요</AlertTitle>
        <AlertDescription>
          이 페이지에서 글 본문을 찾지 못했어요. 로그인이 필요하거나, 화면을 스크립트로 그리는 페이지(예: SNS 피드)일 수
          있어요.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>페이지를 가져오지 못했어요</AlertTitle>
      <AlertDescription>
        <p>주소가 올바른지, 로그인 없이 열리는 공개 페이지인지 확인해 주세요.</p>
        <ul className="mt-1.5 list-disc pl-4">
          <li>{fetchErrorDetail(error)}</li>
        </ul>
      </AlertDescription>
    </Alert>
  );
}
