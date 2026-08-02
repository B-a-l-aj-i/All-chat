import { API_URL } from "@/constant";

export type LinkPreview = {
  url: string;
  title: string;
  siteName?: string;
  description?: string;
};

type PreviewResponse = {
  data?: LinkPreview;
  error?: { message?: string };
};

const TRAILING_PUNCTUATION = /[),.!?;:'"\]}]+$/;

export function firstPreviewUrl(text: string): string | null {
  const matches = text.match(/https?:\/\/[^\s<]+/gi);
  if (!matches?.[0]) {
    return null;
  }

  const candidate = matches[0].replace(TRAILING_PUNCTUATION, "");
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:" ? candidate : null;
  } catch {
    return null;
  }
}

export async function fetchLinkPreview(
  url: string,
  roomId: string,
  userId: string,
  signal: AbortSignal,
): Promise<LinkPreview> {
  const response = await fetch(
    `${API_URL}/link-preview?url=${encodeURIComponent(url)}&room_id=${encodeURIComponent(roomId)}&user_id=${encodeURIComponent(userId)}`,
    { signal },
  );
  const result = (await response.json()) as PreviewResponse;

  if (!response.ok || !result.data) {
    throw new Error(result.error?.message ?? "Link preview unavailable");
  }

  return result.data;
}
