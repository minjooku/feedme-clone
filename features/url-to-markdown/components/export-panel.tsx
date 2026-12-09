"use client";

import { CheckIcon, CopyIcon, DownloadIcon, ExternalLinkIcon } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  buildLlmText,
  LLM_TARGETS,
  planLlmOpen,
  toMarkdownFileName,
  type LlmTarget,
} from "../export";

const CUSTOM = "custom";
const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];

type Props = {
  title: string;
  wordCount: number;
  /** 복사·저장·LLM 열기가 모두 쓰는 내보낼 Markdown */
  markdown: string;
};

/** 새 결과마다 key로 다시 마운트되어 프롬프트 선택이 초기화된다 */
export function ExportPanel({ title, wordCount, markdown }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState("");
  const [copied, setCopied] = useState(false);
  const customRef = useRef<HTMLInputElement>(null);

  const prompt = selected === CUSTOM ? customPrompt : selected;
  const llmText = useMemo(() => buildLlmText(prompt, markdown), [prompt, markdown]);
  const opensWithClipboard = planLlmOpen("chatgpt", llmText).mode === "clipboard";

  function selectPrompt(values: string[]) {
    const next = values[0] ?? null;
    setSelected(next);
    if (next !== CUSTOM) setCustomPrompt("");
    if (next === CUSTOM) requestAnimationFrame(() => customRef.current?.focus());
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("클립보드에 복사하지 못했어요", { description: "브라우저가 클립보드 접근을 막았을 수 있어요." });
    }
  }

  function download() {
    const fileName = toMarkdownFileName(title);
    const href = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = href;
    link.download = fileName;
    link.click();
    // 바로 해제하면 브라우저가 내려받기를 시작하기 전에 취소한다.
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    toast.success("파일을 저장했어요", { description: fileName });
  }

  async function openLlm(target: LlmTarget) {
    const { name } = LLM_TARGETS[target];

    if (selected === CUSTOM && !customPrompt.trim()) {
      customRef.current?.focus();
      toast.warning("프롬프트를 입력해 주세요", {
        description: "직접 입력을 선택했어요. 빈칸으로 보내려면 선택을 해제하세요.",
      });
      return;
    }

    const plan = planLlmOpen(target, llmText);

    if (plan.mode === "url") {
      window.open(plan.url, "_blank", "noopener,noreferrer");
      toast.success(`${name}를 새 탭에서 열었어요`, {
        description: prompt?.trim() ? "입력창에 프롬프트와 본문이 채워져 있어요." : "입력창에 본문이 채워져 있어요.",
      });
      return;
    }

    // 새 탭으로 포커스가 넘어가기 전에 복사를 끝낸다.
    try {
      await navigator.clipboard.writeText(llmText);
    } catch {
      toast.error("클립보드에 복사하지 못했어요", { description: "복사하기 버튼으로 직접 복사한 뒤 붙여넣어 주세요." });
      return;
    }
    window.open(plan.url, "_blank", "noopener,noreferrer");
    toast.success(`내용을 복사하고 ${name}를 열었어요`, {
      description: (
        <>
          글이 길어 주소에 다 담을 수 없어요. 새 채팅 입력창에 <kbd className="rounded border bg-muted px-1 font-mono text-xs">Ctrl</kbd>+
          <kbd className="rounded border bg-muted px-1 font-mono text-xs">V</kbd>로 붙여넣으세요.
        </>
      ),
      duration: 8000,
    });
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-heading text-base font-semibold">내보내기</h2>
          <p className="text-sm text-muted-foreground">
            {wordCount.toLocaleString()}단어 · Markdown {markdown.length.toLocaleString()}자
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={copy}>
            {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
            {copied ? "복사됨" : "복사하기"}
          </Button>
          <Button variant="outline" onClick={download}>
            <DownloadIcon data-icon="inline-start" />
            .md 저장
          </Button>
        </div>

        <Separator />

        <Field>
          <FieldLabel id="prompt-label">LLM으로 열기</FieldLabel>
          <FieldDescription className="break-keep">프롬프트를 고르면 Markdown 앞에 붙여서 보내요. 선택은 다시 누르면 해제돼요.</FieldDescription>
          <ToggleGroup
            aria-labelledby="prompt-label"
            variant="outline"
            size="sm"
            className="w-full flex-wrap"
            value={selected ? [selected] : []}
            onValueChange={selectPrompt}
          >
            {PRESETS.map((preset) => (
              <ToggleGroupItem
                key={preset}
                value={preset}
                className="aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                {preset}
              </ToggleGroupItem>
            ))}
            <ToggleGroupItem
              value={CUSTOM}
              className="aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              직접 입력
            </ToggleGroupItem>
          </ToggleGroup>
          {selected === CUSTOM && (
            <Input
              ref={customRef}
              aria-label="직접 입력한 프롬프트"
              placeholder="예: 핵심 주장 3개와 근거를 표로 정리해줘"
              value={customPrompt}
              onChange={(event) => setCustomPrompt(event.target.value)}
            />
          )}
        </Field>

        <div className="flex flex-col gap-2">
          {(Object.keys(LLM_TARGETS) as LlmTarget[]).map((target) => (
            <Button key={target} onClick={() => openLlm(target)}>
              <ExternalLinkIcon data-icon="inline-start" />
              {LLM_TARGETS[target].name}로 열기
            </Button>
          ))}
          <p className="text-xs text-muted-foreground">
            {opensWithClipboard
              ? "글이 길어서 열 때 클립보드에 복사돼요. 새 채팅에 붙여넣기만 하면 돼요."
              : "입력창에 내용이 채워진 채로 새 탭이 열려요."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
