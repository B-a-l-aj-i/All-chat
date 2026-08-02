import { env } from "@all-chat/env/server";

import { Server } from "socket.io";

import { createServer } from "http";

import { app } from "./app";

import "./user";
import "./room";
import "./chat";
import { db } from "@all-chat/db";
import { chats } from "@all-chat/db/schema/chats";
import { room } from "@all-chat/db/schema/room";
import { roomMembers } from "@all-chat/db/schema/roomMembers";
import { user } from "@all-chat/db/schema/user";
import { and, eq } from "drizzle-orm";
import { createSocketHandlers, type MessageAcknowledgement } from "./socketHandlers";
import { getSafeLinkPreview } from "./linkPreview";
import { linkPreviewHandler } from "./linkPreviewHandlers";

const httpServer = createServer(app);

const accessDeps = {
  async findUser(userId: string) {
    const rows = await db.select({ id: user.id }).from(user).where(eq(user.id, userId)).limit(1);
    return rows[0] ?? null;
  },
  async findRoom(roomId: string) {
    const rows = await db
      .select({ id: room.id, owner_id: room.owner_id })
      .from(room)
      .where(eq(room.id, roomId))
      .limit(1);
    return rows[0] ?? null;
  },
  async findRoomMember(roomId: string, userId: string) {
    const rows = await db
      .select({ room_id: roomMembers.room_id, user_id: roomMembers.user_id })
      .from(roomMembers)
      .where(and(eq(roomMembers.room_id, roomId), eq(roomMembers.user_id, userId)))
      .limit(1);
    return rows[0] ?? null;
  },
};

app.get("/", (_req, res) => {
  res.status(200).send("OK");
});

app.get("/link-preview", linkPreviewHandler({ ...accessDeps, preview: getSafeLinkPreview }));

// const app = express();

const io = new Server(httpServer, {
  cors: { origin: env.CORS_ORIGIN, methods: ["GET", "POST"] },
});

const socketHandlers = createSocketHandlers({
  ...accessDeps,
  async createChat(input) {
    const rows = await db.insert(chats).values(input).returning({
      id: chats.id,
      room_id: chats.room_id,
      user_id: chats.user_id,
      text: chats.text,
      content_json: chats.content_json,
      created_at: chats.created_at,
    });
    const inserted = rows[0]!;

    const authorRows = await db
      .select({ username: user.username })
      .from(user)
      .where(eq(user.id, inserted.user_id))
      .limit(1);

    return {
      ...inserted,
      username: authorRows[0]?.username ?? "",
      created_at:
        inserted.created_at instanceof Date
          ? inserted.created_at.toISOString()
          : String(inserted.created_at),
    };
  },
});

io.on("connection", (socket) => {
  socket.on("join-room", (payload) => socketHandlers.joinRoom(socket, payload));
  socket.on("leave-room", (roomId) => socketHandlers.leaveRoom(socket, roomId));
  socket.on("message", (payload, acknowledge?: (response: MessageAcknowledgement) => void) =>
    socketHandlers.message(socket, payload, acknowledge),
  );
});

httpServer.listen(8000, () => {
  console.log("Server is running on http://localhost:8000");
});
