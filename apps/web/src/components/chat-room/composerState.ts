export type RichTextMark = {
  type: string;
  attrs?: Record<string, unknown>;
};

export type RichTextNode = {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: RichTextMark[];
  content?: RichTextNode[];
};

export type RichTextDoc = {
  type: "doc";
  content?: RichTextNode[];
};

export type ComposerPayload = {
  text: string;
  content_json: string;
};

const SHRUG = "¯\\_(ツ)_/¯";
const SHRUG_COMMAND = /^(\s*)\/shrug(?=$|\s)/;

export function buildComposerPayload(doc: RichTextDoc, plainText: string): ComposerPayload | null {
  const text = plainText.trim();
  if (!text) {
    return null;
  }

  const expanded = expandShrug(doc, text);
  return {
    text: expanded.text,
    content_json: JSON.stringify(expanded.doc),
  };
}

export function expandShrug(doc: RichTextDoc, text: string): { doc: RichTextDoc; text: string } {
  if (!SHRUG_COMMAND.test(text)) {
    return { doc, text };
  }

  const expandedText = text.replace(SHRUG_COMMAND, SHRUG);
  const expandedDoc = cloneDoc(doc);
  replaceLeadingCommand(expandedDoc);

  return { doc: expandedDoc, text: expandedText };
}

function replaceLeadingCommand(doc: RichTextDoc): boolean {
  const textNodes: RichTextNode[] = [];
  collectTextNodes(doc.content, textNodes);
  const combined = textNodes.map((node) => node.text ?? "").join("");
  const match = SHRUG_COMMAND.exec(combined);
  if (!match) {
    return false;
  }

  const start = match[1]?.length ?? 0;
  const end = start + "/shrug".length;
  let offset = 0;
  let inserted = false;

  for (const node of textNodes) {
    const text = node.text ?? "";
    const nodeStart = offset;
    const nodeEnd = offset + text.length;
    offset = nodeEnd;

    const overlapStart = Math.max(start, nodeStart);
    const overlapEnd = Math.min(end, nodeEnd);
    if (overlapStart >= overlapEnd) {
      continue;
    }

    const localStart = overlapStart - nodeStart;
    const localEnd = overlapEnd - nodeStart;
    node.text = text.slice(0, localStart) + (inserted ? "" : SHRUG) + text.slice(localEnd);
    inserted = true;
  }

  removeEmptyTextNodes(doc.content);
  return inserted;
}

function collectTextNodes(nodes: RichTextNode[] | undefined, result: RichTextNode[]) {
  for (const node of nodes ?? []) {
    if (typeof node.text === "string") {
      result.push(node);
    }
    collectTextNodes(node.content, result);
  }
}

function removeEmptyTextNodes(nodes: RichTextNode[] | undefined) {
  if (!nodes) {
    return;
  }
  for (const node of nodes) {
    removeEmptyTextNodes(node.content);
  }
  const nonEmpty = nodes.filter((node) => node.type !== "text" || (node.text?.length ?? 0) > 0);
  nodes.splice(0, nodes.length, ...nonEmpty);
}

function cloneDoc(doc: RichTextDoc): RichTextDoc {
  return JSON.parse(JSON.stringify(doc)) as RichTextDoc;
}
