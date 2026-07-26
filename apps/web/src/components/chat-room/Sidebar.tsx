import { Loader2, Search } from "lucide-react";
import type { Room } from "@/api/getMyRooms";
import { SidebarRoom } from "./SidebarRoom";
import { FONT, bubbleShell } from "./constants";
import { RoomActions } from "./RoomActions";

export function Sidebar({
  rooms,
  isLoading,
  selectedRoomName,
  onSelect,
}: {
  rooms: Room[];
  isLoading: boolean;
  selectedRoomName: string | null;
  onSelect?: (roomName: string) => void;
}) {
  return (
    <aside className="w-[320px] shrink-0 h-full">
      <div className={`flex flex-col h-full pt-6 gap-6 rounded-xl ${bubbleShell}`}>
        <div className="grid auto-rows-min grid-cols-[1fr_auto] grid-rows-[auto_auto] items-start gap-2 px-6">
          <div className="contents">
            <div
              className={`text-[20px] leading-[140%] ${FONT} font-semibold text-[#27272B]`}
            >
              Chats
            </div>

            <div className="col-start-2 row-start-1 row-end-[span_2] self-start justify-self-end">
              <RoomActions onRoomReady={onSelect} />
            </div>
          </div>
          <div className="col-start-[span_2] col-end-[span_2] mt-4 w-full">
            <div className="items-center flex h-9 w-full rounded-md [box-shadow:#0000000D_0px_1px_2px] border border-solid border-[#D4D4DA]">
              <div className="items-center flex justify-center order-first pl-3 gap-2 py-1.5">
                <Search size={16} className="text-[#8A8A8A] shrink-0" strokeWidth={2} />
              </div>
              <div className="h-9 flex min-w-0 grow items-center pr-3 pl-2 overflow-clip py-1">
                <input
                  className={`h-full min-w-0 flex-1 bg-transparent outline-none ${FONT} text-[#27272B] text-sm/4.5 placeholder:text-[#27272B]`}
                  placeholder="Chats search..."
                  aria-label="Search chats"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden border-t border-t-solid border-t-[#E4E4E8]">
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-[#9D902A]" strokeWidth={2} />
            </div>
          ) : rooms.length === 0 ? (
            <div
              className={`px-6 py-4 ${FONT} text-[#9D902A] text-[14px]/[20px]`}
            >
              No rooms yet. Create one to get started.
            </div>
          ) : (
            rooms.map((room) => (
              <SidebarRoom
                key={room.id}
                name={room.room_name}
                ownerId={room.owner_id}
                lastMessage={room.last_message}
                lastMessageCreatedAt={room.last_message_created_at}
                active={room.room_name === selectedRoomName}
                onClick={() => onSelect?.(room.room_name)}
              />
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
