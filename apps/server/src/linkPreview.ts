import { lookup } from "node:dns/promises";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import ipaddr from "ipaddr.js";
import { getPreviewFromContent } from "link-preview-js";

export type LinkPreview = {
  url: string;
  title: string;
  siteName?: string;
  description?: string;
};

export type RawPreviewMetadata = {
  url: string;
  title?: string;
  siteName?: string;
  description?: string;
  images?: unknown[];
  videos?: unknown[];
};

export class UnsafePreviewUrlError extends Error {
  readonly code = "UNSAFE_PREVIEW_URL";

  constructor() {
    super("A public HTTP(S) URL is required.");
  }
}

export function assertPreviewUrl(raw: string, resolvedAddresses: string[]): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new UnsafePreviewUrlError();
  }

  const hostname = url.hostname.toLowerCase();
  const allowedPort =
    !url.port ||
    (url.protocol === "http:" && url.port === "80") ||
    (url.protocol === "https:" && url.port === "443");
  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    !allowedPort ||
    !!url.username ||
    !!url.password ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    resolvedAddresses.length === 0 ||
    resolvedAddresses.some((address) => !isPublicAddress(address))
  ) {
    throw new UnsafePreviewUrlError();
  }

  return url;
}

export function normalizePreviewMetadata(raw: RawPreviewMetadata): LinkPreview {
  const title = boundedText(raw.title, 200);
  if (!title) {
    throw new Error("Link preview has no title.");
  }

  const siteName = boundedText(raw.siteName, 100);
  const description = boundedText(raw.description, 500);

  return {
    url: raw.url,
    title,
    ...(siteName ? { siteName } : {}),
    ...(description ? { description } : {}),
  };
}

export async function getSafeLinkPreview(raw: string): Promise<LinkPreview> {
  const initialUrl = parseHttpUrl(raw);
  const address = await resolveAndAssert(initialUrl.toString());
  const response = await fetchPinnedHtml(initialUrl, address);
  const metadata = await getPreviewFromContent({
    url: initialUrl.toString(),
    status: response.status,
    headers: response.headers,
    data: response.data,
  });

  return normalizePreviewMetadata(metadata as RawPreviewMetadata);
}

async function resolveAndAssert(raw: string): Promise<string> {
  const url = parseHttpUrl(raw);
  const hostname = stripIpv6Brackets(url.hostname);
  const addresses = ipaddr.isValid(hostname)
    ? [hostname]
    : (await lookup(hostname, { all: true, verbatim: true })).map((record) => record.address);

  assertPreviewUrl(url.toString(), addresses);
  return addresses[0]!;
}

function fetchPinnedHtml(
  url: URL,
  address: string,
): Promise<{ status: number; headers: Record<string, string>; data: string }> {
  const request = url.protocol === "https:" ? httpsRequest : httpRequest;
  const family = ipaddr.process(address).kind() === "ipv6" ? 6 : 4;

  return new Promise((resolve, reject) => {
    const req = request(
      url,
      {
        headers: {
          "user-agent": "all-chat-link-preview/1.0",
          accept: "text/html,application/xhtml+xml",
        },
        lookup: (_hostname, options, callback) => {
          if (typeof options === "object" && options.all) {
            callback(null, [{ address, family }]);
            return;
          }
          callback(null, address, family);
        },
      },
      (response) => {
        const status = response.statusCode ?? 0;
        if (status >= 300 && status < 400) {
          response.resume();
          reject(new Error("Link preview redirects are disabled."));
          return;
        }
        if (status < 200 || status >= 300) {
          response.resume();
          reject(new Error("Link preview request failed."));
          return;
        }

        const contentType = String(response.headers["content-type"] ?? "");
        if (
          !contentType.toLowerCase().startsWith("text/html") &&
          !contentType.toLowerCase().startsWith("application/xhtml+xml")
        ) {
          response.resume();
          reject(new Error("Link preview response is not HTML."));
          return;
        }

        const chunks: Buffer[] = [];
        let bytes = 0;
        response.on("data", (chunk: Buffer) => {
          bytes += chunk.length;
          if (bytes > 1_000_000) {
            req.destroy(new Error("Link preview response is too large."));
            return;
          }
          chunks.push(chunk);
        });
        response.on("end", () => {
          const headers = Object.fromEntries(
            Object.entries(response.headers).flatMap(([key, value]) =>
              value === undefined ? [] : [[key, Array.isArray(value) ? value.join(", ") : value]],
            ),
          );
          resolve({
            status,
            headers,
            data: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );

    req.setTimeout(3_000, () => {
      req.destroy(new Error("Link preview request timed out."));
    });
    req.on("error", reject);
    req.end();
  });
}

function parseHttpUrl(raw: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new UnsafePreviewUrlError();
    }
    return url;
  } catch (error) {
    if (error instanceof UnsafePreviewUrlError) {
      throw error;
    }
    throw new UnsafePreviewUrlError();
  }
}

function isPublicAddress(address: string) {
  try {
    return ipaddr.process(stripIpv6Brackets(address)).range() === "unicast";
  } catch {
    return false;
  }
}

function stripIpv6Brackets(value: string) {
  return value.startsWith("[") && value.endsWith("]") ? value.slice(1, -1) : value;
}

function boundedText(value: string | undefined, max: number) {
  const text = value?.trim();
  return text ? text.slice(0, max) : undefined;
}
