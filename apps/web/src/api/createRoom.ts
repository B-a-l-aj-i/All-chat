import { API_URL } from "@/constant";

export interface CreateRoomInput {
  room_name: string;
  description: string;
  password: string;
  owner_id: string;
}

export interface RoomResponse {
  id: string;
  room_name: string;
  description: string | null;
  owner_id: string | null;
}

interface ApiResponse<T> {
  data: T;
  error?: {
    code: string;
    message: string;
  };
}

export async function createRoom(data: CreateRoomInput): Promise<RoomResponse> {
  const res = await fetch(`${API_URL}/create-room`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: ApiResponse<RoomResponse> = await res.json();

  if (!res.ok) {
    throw new Error(result.error?.message ?? "Could not create room");
  }

  return result.data;
}
