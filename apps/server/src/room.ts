import { app } from "./app";
import { db } from "@all-chat/db";
import { chats } from "@all-chat/db/schema/chats";
import { room } from "@all-chat/db/schema/room";
import { roomMembers } from "@all-chat/db/schema/roomMembers";
import { user } from "@all-chat/db/schema/user";
import { and, desc, eq, inArray, or } from "drizzle-orm";
import {
  createRoomHandler,
  deleteRoomHandler,
  joinRoomHandler,
  leaveRoomHandler,
  myRoomsHandler,
} from "./roomHandlers";

app.get(
  "/my-rooms",
  myRoomsHandler({
    async findUser(userId) {
      const rows = await db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);
      return rows[0] ?? null;
    },
    async listRoomsForUser(userId) {
      const rooms = await db
        .select()
        .from(room)
        .where(
          or(
            eq(room.owner_id, userId),
            inArray(
              room.id,
              db
                .select({ id: roomMembers.room_id })
                .from(roomMembers)
                .where(eq(roomMembers.user_id, userId)),
            ),
          ),
        );
      return Promise.all(
        rooms.map(async (roomRow) => {
          const lastMessages = await db
            .select({ text: chats.text, created_at: chats.created_at })
            .from(chats)
            .where(eq(chats.room_id, roomRow.id))
            .orderBy(desc(chats.created_at))
            .limit(1);

          return {
            ...roomRow,
            last_message: lastMessages[0]?.text ?? null,
            last_message_created_at: lastMessages[0]?.created_at ?? null,
          };
        }),
      );
    },
  }),
);

app.post(
  "/create-room",
  createRoomHandler({
    async findUser(userId) {
      const rows = await db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);
      return rows[0] ?? null;
    },
    async findRoomByName(roomName) {
      const rows = await db
        .select({ id: room.id })
        .from(room)
        .where(eq(room.room_name, roomName))
        .limit(1);
      return rows[0] ?? null;
    },
    async createRoom(input) {
      const rows = await db.insert(room).values(input).returning();
      return rows[0]!;
    },
    async addRoomMember(roomId, userId) {
      await db
        .insert(roomMembers)
        .values({ room_id: roomId, user_id: userId })
        .onConflictDoNothing();
    },
  }),
);

app.post(
  "/join-room",
  joinRoomHandler({
    async findUser(userId) {
      const rows = await db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);
      return rows[0] ?? null;
    },
    async findRoomByName(roomName) {
      const rows = await db
        .select()
        .from(room)
        .where(eq(room.room_name, roomName))
        .limit(1);
      return rows[0] ?? null;
    },
    async isRoomMember(roomId, userId) {
      const rows = await db
        .select({ room_id: roomMembers.room_id })
        .from(roomMembers)
        .where(
          and(eq(roomMembers.room_id, roomId), eq(roomMembers.user_id, userId)),
        )
        .limit(1);
      return !!rows[0];
    },
    async addRoomMember(roomId, userId) {
      await db
        .insert(roomMembers)
        .values({ room_id: roomId, user_id: userId })
        .onConflictDoNothing();
    },
  }),
);

app.post(
  "/leave-room",
  leaveRoomHandler({
    async findUser(userId) {
      const rows = await db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);
      return rows[0] ?? null;
    },
    async findRoom(roomId) {
      const rows = await db
        .select({ id: room.id, owner_id: room.owner_id })
        .from(room)
        .where(eq(room.id, roomId))
        .limit(1);
      return rows[0] ?? null;
    },
    async findRoomMember(roomId, userId) {
      const rows = await db
        .select({ room_id: roomMembers.room_id, user_id: roomMembers.user_id })
        .from(roomMembers)
        .where(
          and(eq(roomMembers.room_id, roomId), eq(roomMembers.user_id, userId)),
        )
        .limit(1);
      return rows[0] ?? null;
    },
    async removeRoomMember(roomId, userId) {
      await db
        .delete(roomMembers)
        .where(
          and(eq(roomMembers.room_id, roomId), eq(roomMembers.user_id, userId)),
        );
    },
  }),
);

app.post(
  "/delete-room",
  deleteRoomHandler({
    async findUser(userId) {
      const rows = await db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);
      return rows[0] ?? null;
    },
    async findRoom(roomId) {
      const rows = await db
        .select({ id: room.id, owner_id: room.owner_id })
        .from(room)
        .where(eq(room.id, roomId))
        .limit(1);
      return rows[0] ?? null;
    },
    async findRoomMember(roomId, userId) {
      const rows = await db
        .select({ room_id: roomMembers.room_id, user_id: roomMembers.user_id })
        .from(roomMembers)
        .where(
          and(eq(roomMembers.room_id, roomId), eq(roomMembers.user_id, userId)),
        )
        .limit(1);
      return rows[0] ?? null;
    },
    async deleteRoom(roomId) {
      await db.delete(chats).where(eq(chats.room_id, roomId));
      await db.delete(roomMembers).where(eq(roomMembers.room_id, roomId));
      await db.delete(room).where(eq(room.id, roomId));
    },
  }),
);
