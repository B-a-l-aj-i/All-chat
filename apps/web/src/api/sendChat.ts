import { API_URL } from "@/constant";

export interface SendChatInput {
  room_id: string;
  user_id: string;
  text: string;
}

export interface SendChatResponse {
  id: string;
  room_id: string;
  user_id: string;
  text: string;
  created_at: string;
}

interface ApiResponse<T> {
  data: T;
  error?: {
    code: string;
    message: string;
  };
}

export async function sendChat(data: SendChatInput): Promise<SendChatResponse> {
  const res = await fetch(`${API_URL}/chats`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: ApiResponse<SendChatResponse> = await res.json();

  if (!res.ok) {
    throw new Error(result.error?.message ?? "Could not send message");
  }

  return result.data;
}
