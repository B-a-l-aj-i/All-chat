import { API_URL } from "@/constant";

export interface Room {
  id: string;
  room_name: string;
  description: string | null;
  owner_id: string | null;
  last_message: string | null;
  last_message_created_at: string | null;
}

interface ApiResponse<T> {
  data: T;
  error?: {
    code: string;
    message: string;
  };
}

export async function getMyRooms(userId: string): Promise<Room[]> {
  const res = await fetch(
    `${API_URL}/my-rooms?userId=${encodeURIComponent(userId)}`,
  );
  const result: ApiResponse<Room[]> = await res.json();

  if (!res.ok) {
    throw new Error(result.error?.message ?? "Could not load rooms");
  }

  return result.data;
}
