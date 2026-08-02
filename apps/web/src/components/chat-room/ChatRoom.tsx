import { useEffect, useMemo, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { socket } from "@/lib/socket";
import { USER_ID } from "@/constant";
import { useMyRooms } from "@/hooks/useMyRooms";
import { useChats } from "@/hooks/useChats";
import { useLeaveRoom } from "@/hooks/useLeaveRoom";
import { useDeleteRoom } from "@/hooks/useDeleteRoom";
import { Conversation } from "./Conversation";
import { Sidebar } from "./Sidebar";
import { formatTime } from "./formatTime";
import type { Chat } from "@/api/getChats";
import type { Room } from "@/api/getMyRooms";
import type { Message } from "./types";
import type { ComposerPayload } from "./composerState";

export default function ChatRoom({
  onLeave,
  selectedRoomName,
  onRoomNameChange,
}: {
  onLeave?: () => void;
  selectedRoomName?: string;
  onRoomNameChange?: (roomName?: string) => void;
}) {
  const { data: rooms = [], isLoading: isRoomsLoading } = useMyRooms();
  const queryClient = useQueryClient();

  const scrollRef = useRef<HTMLDivElement>(null);

  const selectedRoom = rooms.find((room) => room.room_name === selectedRoomName) ?? null;
  const selectedId = selectedRoom?.id ?? null;

  const { data: chats = [], isLoading: isChatsLoading } = useChats(selectedId);
  const leaveRoom = useLeaveRoom();
  const deleteRoom = useDeleteRoom();

  // Show the skeleton not only while chats fetch, but also during the gap where
  // rooms have loaded and a room is about to be auto-selected — otherwise the
  // "No messages yet" empty state flashes for a frame and the layout jumps.
  const messagesLoading = isRoomsLoading || isChatsLoading || (rooms.length > 0 && !selectedId);

  // Persisted history → the UI Message shape.
  const messages = useMemo<Message[]>(
    () =>
      chats.map((c) => ({
        kind: "text",
        mine: c.user_id === USER_ID,
        owner: !!selectedRoom && c.user_id === selectedRoom.owner_id,
        user_id: c.user_id,
        username: c.username,
        text: c.text,
        content_json: c.content_json,
        time: formatTime(new Date(c.created_at).getTime()),
      })),
    [chats, selectedRoom],
  );

  // Keep the URL-backed room selection valid after the room list loads or refreshes.
  useEffect(() => {
    if (rooms.length === 0 || selectedRoomName || selectedRoom) {
      return;
    }

    onRoomNameChange?.(rooms[0].room_name);
  }, [rooms, selectedRoomName, selectedRoom, onRoomNameChange]);

  // Join the selected room's socket channel. History is fetched once on mount
  // (useChats); after that a live "message" carries the full row, which we
  // append to the cache — no refetch. Cleanup leaves the room + removes the
  // listener on switch/unmount.
  useEffect(() => {
    if (!selectedId) return;

    socket.emit("join-room", { room_id: selectedId, user_id: USER_ID });
    const onMessage = (msg: Chat) => {
      if (msg.room_id !== selectedId) return;
      queryClient.setQueryData<Chat[]>(["chats", selectedId], (old = []) => [...old, msg]);
      // Patch the sidebar preview in the cache instead of refetching /my-rooms
      // on every message. Server keeps room order stable, so no reorder needed.
      queryClient.setQueriesData<Room[]>({ queryKey: ["my-rooms"] }, (old) =>
        old?.map((r) =>
          r.id === msg.room_id
            ? {
                ...r,
                last_message: msg.text,
                last_message_created_at: msg.created_at,
              }
            : r,
        ),
      );
    };
    socket.on("message", onMessage);

    return () => {
      socket.emit("leave-room", selectedId);
      socket.off("message", onMessage);
    };
  }, [selectedId, queryClient]);

  // Keep the conversation pinned to the latest message.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const send = (payload: ComposerPayload): Promise<boolean> => {
    if (!selectedId || !socket.connected) return Promise.resolve(false);

    return new Promise((resolve) => {
      socket.timeout(5_000).emit(
        "message",
        {
          room_id: selectedId,
          user_id: USER_ID,
          text: payload.text,
          content_json: payload.content_json,
        },
        (error: Error | null, response?: { ok: boolean }) =>
          resolve(!error && response?.ok === true),
      );
    });
  };

  const leaveSelectedRoom = () => {
    if (!selectedRoom) return;

    const nextRoom = rooms.find((room) => room.id !== selectedRoom.id);
    leaveRoom.mutate(
      { room_id: selectedRoom.id, user_id: USER_ID },
      {
        onSuccess: () => {
          onRoomNameChange?.(nextRoom?.room_name);
        },
      },
    );
  };

  const deleteSelectedRoom = () => {
    if (!selectedRoom) return;

    if (selectedRoom.owner_id !== USER_ID) {
      deleteRoom.mutate({ room_id: selectedRoom.id, user_id: USER_ID });
      return;
    }

    const confirmed = window.confirm(
      `Delete "${selectedRoom.room_name}"? This removes the room and its messages for everyone.`,
    );
    if (!confirmed) return;

    const nextRoom = rooms.find((room) => room.id !== selectedRoom.id);
    deleteRoom.mutate(
      { room_id: selectedRoom.id, user_id: USER_ID },
      {
        onSuccess: () => {
          onRoomNameChange?.(nextRoom?.room_name);
        },
      },
    );
  };

  return (
    <div className="[font-synthesis:none] h-full p-4 bg-[#F5F5F5FA] antialiased text-xs/4 overflow-hidden">
      <div className="flex h-full w-full min-w-0">
        <Sidebar
          rooms={rooms}
          isLoading={isRoomsLoading}
          selectedRoomName={selectedRoom?.room_name ?? null}
          onSelect={onRoomNameChange}
        />
        <Conversation
          title={selectedRoom?.room_name ?? "Select a room"}
          description={selectedRoom?.description}
          onLeave={selectedRoom ? leaveSelectedRoom : onLeave}
          onDelete={selectedRoom ? deleteSelectedRoom : undefined}
          leaveError={leaveRoom.error?.message}
          deleteError={deleteRoom.error?.message}
          isLeaving={leaveRoom.isPending}
          isDeleting={deleteRoom.isPending}
          messages={messages}
          scrollRef={scrollRef}
          isLoading={messagesLoading}
          roomId={selectedId}
          onSend={send}
        />
      </div>
    </div>
  );
}
