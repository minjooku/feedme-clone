import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// 본문은 사용자 결과의 핵심 표면이라 요소별 스타일을 직접 정한다. 색은 semantic token만 쓴다.
const components: Components = {
  h1: (props) => <h2 className="mt-8 mb-2 text-xl font-semibold first:mt-0" {...props} />,
  h2: (props) => <h2 className="mt-7 mb-2 text-lg font-semibold first:mt-0" {...props} />,
  h3: (props) => <h3 className="mt-6 mb-1.5 text-base font-semibold first:mt-0" {...props} />,
  h4: (props) => <h4 className="mt-5 mb-1.5 font-semibold first:mt-0" {...props} />,
  p: (props) => <p className="mb-3.5" {...props} />,
  ul: (props) => <ul className="mb-3.5 list-disc pl-6" {...props} />,
  ol: (props) => <ol className="mb-3.5 list-decimal pl-6" {...props} />,
  li: (props) => <li className="mb-1" {...props} />,
  blockquote: (props) => (
    <blockquote className="mb-3.5 border-l-3 border-border px-3.5 text-muted-foreground" {...props} />
  ),
  a: (props) => (
    <a className="underline underline-offset-3 break-words" target="_blank" rel="noopener noreferrer" {...props} />
  ),
  pre: (props) => (
    <pre className="mb-3.5 overflow-x-auto rounded-lg bg-muted px-3.5 py-3 font-mono text-[13px] [&_code]:bg-transparent [&_code]:p-0" {...props} />
  ),
  code: (props) => <code className="rounded bg-muted px-1.5 py-px font-mono text-[13px]" {...props} />,
  table: (props) => (
    <div className="mb-3.5 overflow-x-auto">
      <table className="w-full border-collapse text-sm" {...props} />
    </div>
  ),
  th: (props) => <th className="border border-border px-2.5 py-1.5 text-left font-semibold" {...props} />,
  td: (props) => <td className="border border-border px-2.5 py-1.5 align-top" {...props} />,
  // eslint-disable-next-line @next/next/no-img-element -- 임의 외부 사이트 이미지라 next/image 최적화 대상이 아니다
  img: ({ alt, ...props }) => <img className="my-2 h-auto max-w-full rounded-md" alt={alt ?? ""} {...props} />,
  hr: () => <hr className="my-6 border-border" />,
};

export function MarkdownView({ markdown }: { markdown: string }) {
  return (
    <div className="text-[15px] leading-7 break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
