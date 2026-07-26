import { Ellipsis } from "lucide-react";
import { RoomIcon } from "./RoomIcon";
import { FONT } from "./constants";

export function ConversationHeader({
  title,
  description,
  onLeave,
}: {
  title: string;
  description?: string | null;
  onLeave?: () => void;
}) {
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

      <button
        type="button"
        onClick={onLeave}
        aria-label="Leave room"
        className="items-center flex size-9 justify-center rounded-md shrink-0 cursor-pointer hover:bg-[#E5E7EB] absolute right-4 top-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27272B]/20"
      >
        <Ellipsis size={16} className="text-[#27272B] shrink-0" strokeWidth={2} />
      </button>
    </div>
  );
}
