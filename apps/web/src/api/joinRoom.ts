import { API_URL } from "@/constant";

export interface JoinRoomInput {
  room_name: string;
  password: string;
  user_id: string;
}

export interface JoinRoomResponse {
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

export class JoinRoomApiError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "JoinRoomApiError";
  }
}

export async function joinRoom(data: JoinRoomInput): Promise<JoinRoomResponse> {
  const res = await fetch(`${API_URL}/join-room`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: ApiResponse<JoinRoomResponse> = await res.json();

  if (!res.ok) {
    throw new JoinRoomApiError(
      result.error?.message ?? "Could not join room",
      result.error?.code,
    );
  }

  return result.data;
}
