import { RoomIcon } from "./RoomIcon";
import { FONT } from "./constants";

export function SidebarRoom({
  name,
  description,
  active,
  onClick,
}: {
  name: string;
  description?: string | null;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`items-center flex min-h-[56px] w-full text-left py-3 px-6 gap-4 cursor-pointer border-b border-b-solid border-b-[#E4E4E8] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27272B]/20 ${
        active ? "bg-[#E5E7EB]" : "bg-white hover:bg-[#F5F5F5]"
      }`}
    >
      <RoomIcon />
      <div className="grow min-w-0">
        <div
          className={`text-[14px] leading-[142.857%] ${FONT} font-medium text-[#27272B] truncate`}
        >
          {name}
        </div>
        <div className={`${FONT} text-[#27272B] text-[14px] leading-[142.857%] truncate`}>
          {description || "No messages yet"}
        </div>
      </div>
    </button>
  );
}
