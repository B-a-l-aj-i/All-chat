import { getChats } from "@/api/getChats";
import { USER_ID } from "@/constant";
import { useQuery } from "@tanstack/react-query";

export function useChats(roomId: string | null) {
  return useQuery({
    queryKey: ["chats", roomId],
    queryFn: () => getChats(roomId!, USER_ID),
    enabled: !!roomId,
    // History loads once when a room opens; live updates arrive via the socket
    // "message" event and are appended to this cache. Never background-refetch.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
