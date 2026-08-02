import { API_URL } from "@/constant";

export interface Chat {
  id: string;
  room_id: string;
  user_id: string;
  username: string;
  text: string;
  content_json: string | null;
  created_at: string;
}

interface ApiResponse<T> {
  data: T;
  error?: {
    code: string;
    message: string;
  };
}

export async function getChats(roomId: string, userId: string): Promise<Chat[]> {
  const res = await fetch(
    `${API_URL}/chats?room_id=${encodeURIComponent(roomId)}&user_id=${encodeURIComponent(userId)}`,
  );
  const result: ApiResponse<Chat[]> = await res.json();

  if (!res.ok) {
    throw new Error(result.error?.message ?? "Could not load chats");
  }

  return result.data;
}
