import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import { Copy, Check } from "lucide-react";

function HoverBlock({
  children,
  as: Tag = "div",
  className = "",
}: {
  children: React.ReactNode;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = ref.current?.innerText ?? "";
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div ref={ref} className={`relative group/block ${className}`}>
      <Tag className="m-0">{children}</Tag>
      <button
        type="button"
        onClick={handleCopy}
        title="Kopiraj ovaj odlomak"
        className="absolute -top-0.5 -right-0.5 opacity-0 group-hover/block:opacity-100 transition-opacity duration-100 z-10 flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-background/90 border border-border/60 shadow-sm text-muted-foreground hover:text-foreground"
      >
        {copied ? (
          <Check size={10} className="text-green-500" />
        ) : (
          <Copy size={10} />
        )}
      </button>
    </div>
  );
}

function HoverCode({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = ref.current?.innerText ?? "";
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div ref={ref} className="relative group/code my-3">
      <pre className="overflow-x-auto rounded-lg bg-secondary/70 px-4 py-3 text-sm leading-relaxed">
        {children}
      </pre>
      <button
        type="button"
        onClick={handleCopy}
        title="Kopiraj kod"
        className="absolute top-2 right-2 opacity-0 group-hover/code:opacity-100 transition-opacity duration-100 flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-background/90 border border-border/60 shadow-sm text-muted-foreground hover:text-foreground"
      >
        {copied ? (
          <>
            <Check size={10} className="text-green-500" />
            <span>Kopirano</span>
          </>
        ) : (
          <>
            <Copy size={10} />
            <span>Kopiraj</span>
          </>
        )}
      </button>
    </div>
  );
}

const markdownComponents: Components = {
  p: ({ children }) => (
    <HoverBlock as="p" className="my-2 leading-relaxed">{children}</HoverBlock>
  ),
  h1: ({ children }) => (
    <HoverBlock as="h1" className="mt-4 mb-2 text-xl font-bold">{children}</HoverBlock>
  ),
  h2: ({ children }) => (
    <HoverBlock as="h2" className="mt-4 mb-2 text-lg font-bold">{children}</HoverBlock>
  ),
  h3: ({ children }) => (
    <HoverBlock as="h3" className="mt-3 mb-1.5 text-base font-semibold">{children}</HoverBlock>
  ),
  ul: ({ children }) => (
    <HoverBlock as="ul" className="my-2 ml-5 list-disc space-y-1">{children}</HoverBlock>
  ),
  ol: ({ children }) => (
    <HoverBlock as="ol" className="my-2 ml-5 list-decimal space-y-1">{children}</HoverBlock>
  ),
  blockquote: ({ children }) => (
    <HoverBlock as="blockquote" className="my-2 border-l-4 border-primary/40 pl-4 italic text-muted-foreground">{children}</HoverBlock>
  ),
  pre: ({ children }) => <HoverCode>{children}</HoverCode>,
  code: ({ children, className }) => {
    const isInline = !className;
    if (isInline) {
      return (
        <code className="rounded bg-secondary/70 px-1.5 py-0.5 font-mono text-[0.85em]">
          {children}
        </code>
      );
    }
    return <code className={className}>{children}</code>;
  },
};

export function MarkdownWithCopy({ content }: { content: string }) {
  return (
    <ReactMarkdown components={markdownComponents}>
      {content}
    </ReactMarkdown>
  );
}
