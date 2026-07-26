import { Ellipsis } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@all-chat/ui/components/dropdown-menu";
import { RoomIcon } from "./RoomIcon";
import { FONT } from "./constants";

export function ConversationHeader({
  title,
  description,
  onLeave,
  onDelete,
  leaveError,
  deleteError,
  isLeaving,
  isDeleting,
}: {
  title: string;
  description?: string | null;
  onLeave?: () => void;
  onDelete?: () => void;
  leaveError?: string;
  deleteError?: string;
  isLeaving?: boolean;
  isDeleting?: boolean;
}) {
  useEffect(() => {
    if (leaveError) {
      toast.error(leaveError);
    }
  }, [leaveError]);

  useEffect(() => {
    if (deleteError) {
      toast.error(deleteError);
    }
  }, [deleteError]);

  return (
    <div className="relative flex min-h-10 w-full items-center justify-center px-4">
      <div className="flex items-start gap-4">
        <RoomIcon />
        <div className="flex max-w-sm flex-col">
          <span className={`text-[14px] leading-[142.857%] ${FONT} font-semibold text-[#27272B]`}>
            {title}
          </span>
          {description ? (
            <span className={`${FONT} text-[12px] leading-[133.333%] text-[#27272B] truncate`}>
              {description}
            </span>
          ) : null}
        </div>
      </div>

      <div className="absolute right-4 top-0">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                disabled={isLeaving || isDeleting}
                aria-label="Room actions"
                className="items-center flex size-9 justify-center rounded-md shrink-0 cursor-pointer hover:bg-[#E5E7EB] disabled:cursor-default disabled:opacity-50 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27272B]/20"
              >
                <Ellipsis
                  size={16}
                  className="text-[#27272B] shrink-0"
                  strokeWidth={2}
                />
              </button>
            }
          />
          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-36 rounded-md bg-white p-1 shadow-lg ring-1 ring-[#E4E4E8]"
          >
            <DropdownMenuItem
              disabled={!onLeave || isLeaving}
              className={`cursor-pointer rounded-md px-3 py-2 ${FONT} text-[14px] leading-[142.857%] text-[#27272B] focus:bg-[#F5F5F5]`}
              onClick={onLeave}
            >
              {isLeaving ? "Leaving..." : "Leave"}
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={!onDelete || isDeleting}
              className={`cursor-pointer rounded-md px-3 py-2 ${FONT} text-[14px] leading-[142.857%] focus:bg-red-50`}
              onClick={onDelete}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
