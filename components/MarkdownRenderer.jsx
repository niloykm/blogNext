"use client";

import { Check, Copy } from "lucide-react";
import { Children, isValidElement, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { createHeadingSlugger } from "@/lib/utils/articles";

const SANITIZE_SCHEMA = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [
      ...(defaultSchema.attributes?.code || []),
      ["className", /^language-[a-z0-9-]+$/i, "hljs"],
    ],
    span: [
      ...(defaultSchema.attributes?.span || []),
      ["className", /^hljs(-[a-z0-9-]+)?$/i],
    ],
  },
};

function extractText(node) {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (isValidElement(node) && node.props?.children !== undefined) {
    return extractText(node.props.children);
  }
  return "";
}

function extractLanguage(children) {
  const first = Children.toArray(children)[0];
  if (isValidElement(first) && typeof first.props?.className === "string") {
    const match = first.props.className.match(/language-([a-z0-9-]+)/i);
    if (match) {
      return match[1];
    }
  }
  return "code";
}

function CodeBlock({ children }) {
  const [copied, setCopied] = useState(false);
  const language = extractLanguage(children);
  const rawCode = extractText(children).replace(/\n$/, "");

  async function handleCopy() {
    if (!rawCode) return;
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  }

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-[var(--code-bg)]">
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <span className="font-mono text-[11px] font-medium text-ink-muted">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : "Copy code snippet"}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-ink-secondary transition-colors duration-150 hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13.5px] leading-relaxed">
        {children}
      </pre>
    </div>
  );
}

export default function MarkdownRenderer({ content = "" }) {
  const nextSlug = createHeadingSlugger();

  return (
    <div className="editorial-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight, [rehypeSanitize, SANITIZE_SCHEMA]]}
        components={{
          h2({ children }) {
            const text = extractText(children).trim();
            const id = nextSlug(text);
            return <h2 id={id}>{children}</h2>;
          },
          h3({ children }) {
            const text = extractText(children).trim();
            const id = nextSlug(text);
            return <h3 id={id}>{children}</h3>;
          },
          pre({ children }) {
            return <CodeBlock>{children}</CodeBlock>;
          },
          a({ href, children }) {
            const isExternal =
              typeof href === "string" &&
              (href.startsWith("http://") || href.startsWith("https://"));
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
