"use client";
import { type ComponentProps, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import rehypeHighlight from "rehype-highlight";

function safeUrl(value: string | undefined) {
  try {
    const url = new URL(value ?? "");
    return ["http:", "https:", "mailto:"].includes(url.protocol);
  } catch {
    return false;
  }
}
function Code({ children, ...props }: ComponentProps<"code">) {
  return <code {...props}>{children}</code>;
}
function CodeBlock({ children }: ComponentProps<"pre">) {
  const [copied, setCopied] = useState(false);
  const text =
    typeof children === "object" && children && "props" in children
      ? String((children as { props: { children?: unknown } }).props.children ?? "")
      : "";
  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }
  return (
    <div className="relative">
      <button
        onClick={() => void copy()}
        className="absolute top-2 right-2 min-h-11 rounded bg-zinc-700 px-3 text-sm text-white"
      >
        {copied ? "コピー済み" : "コピー"}
      </button>
      <pre>{children}</pre>
    </div>
  );
}
function ExternalImage({ src, alt }: ComponentProps<"img">) {
  const url = typeof src === "string" ? src : undefined;
  return safeUrl(url) ? (
    <a href={url} target="_blank" rel="noopener noreferrer">
      外部画像: {alt || "画像"}
    </a>
  ) : (
    <span>外部画像: {alt || "画像"}</span>
  );
}
function SafeLink({ href, children }: ComponentProps<"a">) {
  return safeUrl(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <span>{children}</span>
  );
}
export function MarkdownPreview({ content }: { content: string }) {
  return (
    <article className="prose max-w-none p-4">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize, rehypeHighlight]}
        components={{ a: SafeLink, img: ExternalImage, code: Code, pre: CodeBlock }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
