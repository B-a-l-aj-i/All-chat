import { requireRoomAccess, requireUserExists } from "./access";
import { parseInput, sendError, sendSuccess, type JsonResponse } from "./http";
import { linkPreviewQuerySchema } from "./schemas";
import { UnsafePreviewUrlError, type LinkPreview } from "./linkPreview";

interface RequestLike {
  query?: unknown;
  ip?: string;
}

interface LinkPreviewDeps {
  preview(url: string): Promise<LinkPreview>;
  findUser(userId: string): Promise<{ id: string } | null>;
  findRoom(roomId: string): Promise<{ id: string; owner_id: string | null } | null>;
  findRoomMember(
    roomId: string,
    userId: string,
  ): Promise<{ room_id: string; user_id: string } | null>;
}

export function linkPreviewHandler(deps: LinkPreviewDeps) {
  const limiter = createPreviewLimiter();

  return async (req: RequestLike, res: JsonResponse) => {
    const parsed = parseInput(linkPreviewQuerySchema, req.query);
    if (!parsed.ok) {
      return sendError(res, 400, "INVALID_PREVIEW_URL", "A public HTTP(S) URL is required.");
    }

    const existingUser = await requireUserExists(parsed.data.user_id, deps);
    if (!existingUser.ok) {
      return sendError(
        res,
        existingUser.status,
        existingUser.error.code,
        existingUser.error.message,
      );
    }

    const access = await requireRoomAccess(parsed.data.room_id, parsed.data.user_id, deps);
    if (!access.ok) {
      return sendError(res, access.status, access.error.code, access.error.message);
    }

    const release = limiter.acquire(req.ip ?? "unknown");
    if (!release) {
      return sendError(res, 429, "PREVIEW_RATE_LIMITED", "Too many link preview requests.");
    }

    try {
      return sendSuccess(res, await deps.preview(parsed.data.url));
    } catch (error) {
      if (
        error instanceof UnsafePreviewUrlError ||
        (error instanceof Error && "code" in error && error.code === "UNSAFE_PREVIEW_URL")
      ) {
        return sendError(res, 400, "INVALID_PREVIEW_URL", "A public HTTP(S) URL is required.");
      }

      return sendError(res, 422, "PREVIEW_UNAVAILABLE", "Link preview is unavailable.");
    } finally {
      release();
    }
  };
}

function createPreviewLimiter() {
  const windowMs = 60_000;
  const maxRequests = 10;
  const maxConcurrent = 2;
  const clients = new Map<string, { windowStartedAt: number; requests: number; active: number }>();

  return {
    acquire(key: string): (() => void) | null {
      const now = Date.now();
      for (const [clientKey, client] of clients) {
        if (now - client.windowStartedAt >= windowMs && client.active === 0) {
          clients.delete(clientKey);
        }
      }

      let client = clients.get(key);
      if (!client || now - client.windowStartedAt >= windowMs) {
        client = { windowStartedAt: now, requests: 0, active: 0 };
        clients.set(key, client);
      }

      if (client.requests >= maxRequests || client.active >= maxConcurrent) {
        return null;
      }

      client.requests += 1;
      client.active += 1;
      let released = false;
      return () => {
        if (!released) {
          client.active = Math.max(0, client.active - 1);
          released = true;
        }
      };
    },
  };
}
