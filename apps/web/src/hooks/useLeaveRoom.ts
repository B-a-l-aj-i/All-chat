import { leaveRoom } from "@/api/leaveRoom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useLeaveRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: leaveRoom,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["my-rooms"],
      });
      queryClient.invalidateQueries({
        queryKey: ["chats", variables.room_id],
      });
    },
  });
}
