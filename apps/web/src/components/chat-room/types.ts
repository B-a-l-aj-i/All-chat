// Fields common to every message, regardless of kind.
type MessageBase = {
  mine: boolean;
  time: string;
  user_id?: string;
  username?: string;
  owner?: boolean;
};

export type Message = MessageBase &
  (
    | { kind: "text"; text: string; content_json?: string | null }
    | { kind: "file"; name: string }
    | { kind: "video"; src: string; duration: string }
    | { kind: "audio" }
    | { kind: "grid"; images: string[]; extra?: number }
  );

// Server payload for the "message" event: the full saved chat row
// (see ChatBroadcast in apps/server/src/socketHandlers.ts).
export type IncomingMessage = {
  id: string;
  room_id: string;
  user_id: string;
  username: string;
  text: string;
  content_json: string | null;
  created_at: string;
};
