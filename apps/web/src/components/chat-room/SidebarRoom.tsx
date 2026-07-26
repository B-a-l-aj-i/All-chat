import { RoomIcon } from "./RoomIcon";
import { FONT } from "./constants";
import { formatTime } from "./formatTime";
import { USER_ID } from "@/constant";

export function SidebarRoom({
  name,
  ownerId,
  lastMessage,
  lastMessageCreatedAt,
  active,
  onClick,
}: {
  name: string;
  ownerId?: string | null;
  lastMessage?: string | null;
  lastMessageCreatedAt?: string | null;
  active?: boolean;
  onClick?: () => void;
}) {
  const preview = lastMessage || "Be the first one to send a message";
  const sentAt = lastMessageCreatedAt
    ? formatTime(new Date(lastMessageCreatedAt).getTime())
    : null;
  const role = ownerId === USER_ID ? "Owner" : "Member";
  const roleClassName =
    role === "Owner"
      ? "bg-[#EDEBFE] text-[#6D28D9]"
      : "bg-[#DBEAFE] text-[#1D4ED8]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`items-center flex min-h-16 w-full text-left py-3 px-6 gap-4 cursor-pointer border-b border-b-solid border-b-[#E4E4E8] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27272B]/20 ${
        active ? "bg-[#E5E7EB]" : "bg-white hover:bg-[#F5F5F5]"
      }`}
    >
      <RoomIcon />
      <div className="grow min-w-0">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <div
              className={`min-w-0 truncate text-[14px] leading-[142.857%] ${FONT} font-medium text-[#27272B]`}
            >
              {name}
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 ${FONT} text-[10px] leading-[140%] font-medium ${roleClassName}`}
            >
              {role}
            </span>
          </div>
          {sentAt ? (
            <div className={`shrink-0 ${FONT} text-[12px] leading-[133.333%] text-[#9D902A]`}>
              {sentAt}
            </div>
          ) : null}
        </div>
        <div className="mt-0.5 flex min-w-0 items-center gap-2">
          <span className="size-1.5 shrink-0 rounded-full bg-[#D4D4DA]" aria-hidden />
          <div
            className={`${FONT} truncate text-[13px] leading-[142.857%] ${
              lastMessage ? "text-[#55555A]" : "text-[#8A8A8A]"
            }`}
          >
            {preview}
          </div>
        </div>
      </div>
    </button>
  );
}
