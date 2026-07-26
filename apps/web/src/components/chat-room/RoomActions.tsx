import { Plus } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@all-chat/ui/components/dropdown-menu";
import CreateRoom from "../CreateRoom";
import JoinRoom from "../JoinRoom";
import { FONT } from "./constants";

export function RoomActions({
  onRoomReady,
}: {
  onRoomReady?: (roomName: string) => void;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const itemClassName = `cursor-pointer rounded-md px-3 py-2 ${FONT} text-[14px] leading-[142.857%] text-[#27272B] focus:bg-[#F5F5F5]`;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              aria-label="Room actions"
              className="inline-flex size-8 border-1 items-center justify-center rounded-full cursor-pointer text-[#27272B] hover:bg-[#F5F5F5] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27272B]/20"
            >
              <Plus size={16} strokeWidth={2} aria-hidden />
            </button>
          }
        />
        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="w-40 rounded-md bg-white p-1 shadow-lg ring-1 ring-[#E4E4E8]"
        >
          <DropdownMenuItem
            className={itemClassName}
            onClick={() => setCreateOpen(true)}
          >
            Create room
          </DropdownMenuItem>
          <DropdownMenuItem
            className={itemClassName}
            onClick={() => setJoinOpen(true)}
          >
            Join room
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <CreateRoom
        trigger={null}
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(room) => onRoomReady?.(room.room_name)}
      />
      <JoinRoom
        trigger={null}
        open={joinOpen}
        onOpenChange={setJoinOpen}
        onJoinedRoom={(room) => onRoomReady?.(room.room_name)}
      />
    </>
  );
}
