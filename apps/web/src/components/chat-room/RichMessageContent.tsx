import { useMemo, type ReactNode } from "react";
import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import { createRichTextExtensions, highlightCode } from "./richTextExtensions";
import type { RichTextDoc, RichTextNode } from "./composerState";

const NODE_TYPES = new Set([
  "paragraph",
  "text",
  "hardBreak",
  "blockquote",
  "bulletList",
  "orderedList",
  "listItem",
  "codeBlock",
]);
const MARK_TYPES = new Set(["bold", "italic", "strike", "code", "link"]);

function isSafeRichNode(value: unknown): value is RichTextNode {
  if (!value || typeof value !== "object") {
    return false;
  }

  const node = value as Record<string, unknown>;
  if (typeof node.type !== "string" || !NODE_TYPES.has(node.type)) {
    return false;
  }
  if (node.type === "text" && typeof node.text !== "string") {
    return false;
  }
  if (
    node.content !== undefined &&
    (!Array.isArray(node.content) || !node.content.every(isSafeRichNode))
  ) {
    return false;
  }
  if (node.marks !== undefined) {
    if (!Array.isArray(node.marks)) {
      return false;
    }
    for (const value of node.marks) {
      if (!value || typeof value !== "object") {
        return false;
      }
      const mark = value as Record<string, unknown>;
      if (typeof mark.type !== "string" || !MARK_TYPES.has(mark.type)) {
        return false;
      }
      if (mark.type === "link") {
        const href = (mark.attrs as Record<string, unknown> | undefined)?.href;
        if (typeof href !== "string") {
          return false;
        }
        try {
          const url = new URL(href);
          if (url.protocol !== "http:" && url.protocol !== "https:") {
            return false;
          }
        } catch {
          return false;
        }
      }
    }
  }

  return true;
}

function parseRichDocument(contentJson: string | null | undefined): RichTextDoc | null {
  if (!contentJson) {
    return null;
  }

  try {
    const value = JSON.parse(contentJson) as Record<string, unknown>;
    if (
      value?.type !== "doc" ||
      !hasAcceptableComplexity(value) ||
      (value.content !== undefined &&
        (!Array.isArray(value.content) || !value.content.every(isSafeRichNode)))
    ) {
      return null;
    }
    return value as RichTextDoc;
  } catch {
    return null;
  }
}

function hasAcceptableComplexity(value: unknown) {
  const stack: Array<{ value: unknown; depth: number }> = [{ value, depth: 0 }];
  let nodes = 0;

  while (stack.length > 0) {
    const current = stack.pop()!;
    nodes += 1;
    if (current.depth > 24 || nodes > 1_000) {
      return false;
    }
    if (!current.value || typeof current.value !== "object") {
      continue;
    }
    const content = (current.value as { content?: unknown }).content;
    if (Array.isArray(content)) {
      for (const child of content) {
        stack.push({ value: child, depth: current.depth + 1 });
      }
    }
  }

  return true;
}

function renderRichDocument(document: RichTextDoc) {
  return renderToReactElement({
    extensions: createRichTextExtensions(),
    content: document,
    options: {
      nodeMapping: {
        codeBlock: ({ node }) => {
          const language = node.attrs.language as string | null | undefined;
          const highlighted = highlightCode(language, node.textContent);
          return (
            <pre>
              <code className={language ? `language-${language}` : undefined}>
                {highlighted.children.map(renderHighlightedNode)}
              </code>
            </pre>
          );
        },
      },
    },
  });
}

function renderHighlightedNode(node: unknown, index: number): ReactNode {
  if (!node || typeof node !== "object") {
    return null;
  }

  const highlighted = node as {
    type?: string;
    value?: string;
    properties?: { className?: string[] | string };
    children?: unknown[];
  };
  if (highlighted.type === "text") {
    return highlighted.value ?? "";
  }
  if (highlighted.type !== "element") {
    return null;
  }

  const className = Array.isArray(highlighted.properties?.className)
    ? highlighted.properties.className.join(" ")
    : highlighted.properties?.className;
  return (
    <span key={index} className={className}>
      {(highlighted.children ?? []).map((child, childIndex) =>
        renderHighlightedNode(child, childIndex),
      )}
    </span>
  );
}

export function RichMessageContent({
  contentJson,
  fallbackText,
}: {
  contentJson?: string | null;
  fallbackText: string;
}) {
  const rendered = useMemo(() => {
    const document = parseRichDocument(contentJson);
    if (!document) {
      return null;
    }
    try {
      return renderRichDocument(document);
    } catch {
      return null;
    }
  }, [contentJson]);

  if (!rendered) {
    return <div className="whitespace-pre-wrap">{fallbackText}</div>;
  }

  return <div className="rich-message-content">{rendered}</div>;
}
