import { requireRoomAccess, requireUserExists } from "./access";
import { parseInput, sendError, sendSuccess } from "./http";
import {
  createRoomBodySchema,
  deleteRoomBodySchema,
  joinRoomBodySchema,
  leaveRoomBodySchema,
  myRoomsQuerySchema,
} from "./schemas";

interface UserRef {
  id: string;
}

interface RoomRow {
  id: string;
  room_name: string;
  description: string | null;
  password: string;
  owner_id: string | null;
  last_message?: string | null;
  last_message_created_at?: Date | null;
}

interface RoomRef {
  id: string;
}

interface RequestLike {
  body?: unknown;
  query?: unknown;
}

interface ResponseLike {
  status(code: number): ResponseLike;
  json(body: unknown): ResponseLike;
}

interface MyRoomsDeps {
  findUser(userId: string): Promise<UserRef | null>;
  listRoomsForUser(userId: string): Promise<RoomRow[]>;
}

interface CreateRoomDeps {
  findUser(userId: string): Promise<UserRef | null>;
  findRoomByName(roomName: string): Promise<RoomRef | null>;
  createRoom(input: {
    room_name: string;
    description: string;
    password: string;
    owner_id: string;
  }): Promise<RoomRow>;
  addRoomMember(roomId: string, userId: string): Promise<void>;
}

interface JoinRoomDeps {
  findUser(userId: string): Promise<UserRef | null>;
  findRoomByName(roomName: string): Promise<RoomRow | null>;
  isRoomMember(roomId: string, userId: string): Promise<boolean>;
  addRoomMember(roomId: string, userId: string): Promise<void>;
}

interface RoomAccessDeps {
  findRoom(roomId: string): Promise<RoomRefWithOwner | null>;
  findRoomMember(roomId: string, userId: string): Promise<RoomMemberRef | null>;
}

interface LeaveRoomDeps extends RoomAccessDeps {
  findUser(userId: string): Promise<UserRef | null>;
  removeRoomMember(roomId: string, userId: string): Promise<void>;
}

interface DeleteRoomDeps extends RoomAccessDeps {
  findUser(userId: string): Promise<UserRef | null>;
  deleteRoom(roomId: string): Promise<void>;
}

interface RoomRefWithOwner {
  id: string;
  owner_id: string | null;
}

interface RoomMemberRef {
  room_id: string;
  user_id: string;
}

export function myRoomsHandler(deps: MyRoomsDeps) {
  return async (req: RequestLike, res: ResponseLike) => {
    const parsed = parseInput(myRoomsQuerySchema, req.query);
    if (!parsed.ok) {
      return sendError(res, parsed.status, parsed.error.code, parsed.error.message);
    }

    const existingUser = await requireUserExists(parsed.data.userId, deps);
    if (!existingUser.ok) {
      return sendError(
        res,
        existingUser.status,
        existingUser.error.code,
        existingUser.error.message,
      );
    }

    try {
      const rooms = await deps.listRoomsForUser(parsed.data.userId);
      return sendSuccess(res, rooms.map(toRoomDto));
    } catch (error) {
      console.log(error);
      return sendError(res, 500, "ROOM_FETCH_FAILED", "Database fetch failed.");
    }
  };
}

export function createRoomHandler(deps: CreateRoomDeps) {
  return async (req: RequestLike, res: ResponseLike) => {
    const parsed = parseInput(createRoomBodySchema, req.body);
    if (!parsed.ok) {
      return sendError(res, parsed.status, parsed.error.code, parsed.error.message);
    }

    const existingUser = await requireUserExists(parsed.data.owner_id, deps);
    if (!existingUser.ok) {
      return sendError(
        res,
        existingUser.status,
        existingUser.error.code,
        existingUser.error.message,
      );
    }

    try {
      const existingRoom = await deps.findRoomByName(parsed.data.room_name);
      if (existingRoom) {
        return sendError(res, 409, "ROOM_EXISTS", "Room already exists.");
      }

      const created = await deps.createRoom(parsed.data);
      await deps.addRoomMember(created.id, parsed.data.owner_id);
      return sendSuccess(res, toRoomDto(created), 201);
    } catch (error) {
      console.log(error);
      return sendError(res, 400, "ROOM_CREATE_FAILED", "Could not create room.");
    }
  };
}

export function joinRoomHandler(deps: JoinRoomDeps) {
  return async (req: RequestLike, res: ResponseLike) => {
    const parsed = parseInput(joinRoomBodySchema, req.body);
    if (!parsed.ok) {
      return sendError(res, parsed.status, parsed.error.code, parsed.error.message);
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

    try {
      const targetRoom = await deps.findRoomByName(parsed.data.room_name);
      if (!targetRoom || targetRoom.password !== parsed.data.password) {
        return sendError(
          res,
          401,
          "ROOM_JOIN_FAILED",
          "Room name or password is incorrect.",
        );
      }

      const alreadyMember = await deps.isRoomMember(
        targetRoom.id,
        parsed.data.user_id,
      );
      if (alreadyMember) {
        return sendError(
          res,
          409,
          "ROOM_ALREADY_JOINED",
          "You have already joined this room.",
        );
      }

      await deps.addRoomMember(targetRoom.id, parsed.data.user_id);
      return sendSuccess(res, toRoomDto(targetRoom));
    } catch (error) {
      console.log(error);
      return sendError(res, 400, "ROOM_JOIN_FAILED", "Could not join room.");
    }
  };
}

export function leaveRoomHandler(deps: LeaveRoomDeps) {
  return async (req: RequestLike, res: ResponseLike) => {
    const parsed = parseInput(leaveRoomBodySchema, req.body);
    if (!parsed.ok) {
      return sendError(res, parsed.status, parsed.error.code, parsed.error.message);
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

    const access = await requireRoomAccess(
      parsed.data.room_id,
      parsed.data.user_id,
      deps,
    );
    if (!access.ok) {
      return sendError(res, access.status, access.error.code, access.error.message);
    }

    if (access.data.role === "owner") {
      return sendError(
        res,
        403,
        "ROOM_OWNER_CANNOT_LEAVE",
        "Room owners cannot leave their own room. Delete the room instead.",
      );
    }

    try {
      await deps.removeRoomMember(parsed.data.room_id, parsed.data.user_id);
      return sendSuccess(res, { room_id: parsed.data.room_id });
    } catch (error) {
      console.log(error);
      return sendError(res, 400, "ROOM_LEAVE_FAILED", "Could not leave room.");
    }
  };
}

export function deleteRoomHandler(deps: DeleteRoomDeps) {
  return async (req: RequestLike, res: ResponseLike) => {
    const parsed = parseInput(deleteRoomBodySchema, req.body);
    if (!parsed.ok) {
      return sendError(res, parsed.status, parsed.error.code, parsed.error.message);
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

    const access = await requireRoomAccess(
      parsed.data.room_id,
      parsed.data.user_id,
      deps,
    );
    if (!access.ok) {
      return sendError(res, access.status, access.error.code, access.error.message);
    }

    if (access.data.role !== "owner") {
      return sendError(
        res,
        403,
        "ROOM_DELETE_FORBIDDEN",
        "Only the room owner can delete this room.",
      );
    }

    try {
      await deps.deleteRoom(parsed.data.room_id);
      return sendSuccess(res, { room_id: parsed.data.room_id });
    } catch (error) {
      console.log(error);
      return sendError(res, 400, "ROOM_DELETE_FAILED", "Could not delete room.");
    }
  };
}

function toRoomDto(room: RoomRow) {
  return {
    id: room.id,
    room_name: room.room_name,
    description: room.description,
    owner_id: room.owner_id,
    last_message: room.last_message ?? null,
    last_message_created_at: room.last_message_created_at ?? null,
  };
}
