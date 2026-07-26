import { deleteRoom } from "@/api/deleteRoom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeleteRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRoom,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["my-rooms"],
      });
      queryClient.removeQueries({
        queryKey: ["chats", variables.room_id],
      });
    },
  });
}
