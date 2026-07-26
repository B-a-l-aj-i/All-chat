import { API_URL } from "@/constant";

export interface DeleteRoomInput {
  room_id: string;
  user_id: string;
}

export interface DeleteRoomResponse {
  room_id: string;
}

interface ApiResponse<T> {
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export async function deleteRoom(
  data: DeleteRoomInput,
): Promise<DeleteRoomResponse> {
  const res = await fetch(`${API_URL}/delete-room`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: ApiResponse<DeleteRoomResponse> = await res.json();

  if (!res.ok || !result.data) {
    throw new Error(result.error?.message ?? "Could not delete room");
  }

  return result.data;
}
