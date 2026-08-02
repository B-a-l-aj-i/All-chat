import type { RichTextDoc } from "./composerState";

const DRAFT_PREFIX = "all-chat:composer-draft:v1:";
const ENTER_SENDS_KEY = "all-chat:composer-enter-sends:v1";

type StoredDraft = {
  version: 1;
  doc: RichTextDoc;
};

export function loadDraft(roomId: string): RichTextDoc | null {
  const key = draftKey(roomId);
  const stored = localStorage.getItem(key);
  if (!stored) {
    return null;
  }

  try {
    const parsed = JSON.parse(stored) as unknown;
    if (!isStoredDraft(parsed)) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed.doc;
  } catch {
    localStorage.removeItem(key);
    return null;
  }
}

export function saveDraft(roomId: string, doc: RichTextDoc) {
  const value: StoredDraft = { version: 1, doc };
  localStorage.setItem(draftKey(roomId), JSON.stringify(value));
}

export function clearDraft(roomId: string) {
  localStorage.removeItem(draftKey(roomId));
}

export function loadEnterSends() {
  return localStorage.getItem(ENTER_SENDS_KEY) !== "false";
}

export function saveEnterSends(value: boolean) {
  localStorage.setItem(ENTER_SENDS_KEY, String(value));
}

function draftKey(roomId: string) {
  return `${DRAFT_PREFIX}${roomId}`;
}

function isStoredDraft(value: unknown): value is StoredDraft {
  if (!value || typeof value !== "object") {
    return false;
  }

  const stored = value as Partial<StoredDraft>;
  return (
    stored.version === 1 &&
    !!stored.doc &&
    stored.doc.type === "doc" &&
    (stored.doc.content === undefined || Array.isArray(stored.doc.content))
  );
}
