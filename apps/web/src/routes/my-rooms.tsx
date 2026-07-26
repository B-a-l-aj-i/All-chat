import { createFileRoute } from "@tanstack/react-router";

import ChatRoom from "@/components/chat-room";

export const Route = createFileRoute("/my-rooms")({
  validateSearch: (search) => ({
    room: typeof search.room === "string" ? search.room : undefined,
  }),
  component: RouteComponent,
});

function RouteComponent() {
  const { room } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <ChatRoom
      selectedRoomName={room}
      onRoomNameChange={(roomName) => {
        navigate({
          search: (prev) => ({ ...prev, room: roomName || undefined }),
          replace: true,
        });
      }}
    />
  );
}
