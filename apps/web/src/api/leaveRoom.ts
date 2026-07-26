import { API_URL } from "@/constant";

export interface LeaveRoomInput {
  room_id: string;
  user_id: string;
}

export interface LeaveRoomResponse {
  room_id: string;
}

interface ApiResponse<T> {
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export async function leaveRoom(
  data: LeaveRoomInput,
): Promise<LeaveRoomResponse> {
  const res = await fetch(`${API_URL}/leave-room`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: ApiResponse<LeaveRoomResponse> = await res.json();

  if (!res.ok || !result.data) {
    throw new Error(result.error?.message ?? "Could not leave room");
  }

  return result.data;
}
