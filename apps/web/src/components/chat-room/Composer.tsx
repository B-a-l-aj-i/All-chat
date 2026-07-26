import { Smile } from "lucide-react";
import { FONT, bubbleShell } from "./constants";

export function Composer({
  draft,
  onDraftChange,
  onSend,
}: {
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: () => void;
}) {
  return (
    <div className={bubbleShell}>
      <div className="items-center flex relative">
        <div className="h-14 flex w-full min-w-0 items-center pr-28 pl-3 rounded-md overflow-clip py-1 bg-white border border-solid border-[#00000000]">
          <input
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            className={`h-full min-w-0 flex-1 bg-transparent outline-none ${FONT} text-[#27272B] text-base/5 placeholder:text-[#9D902A]`}
            placeholder="Enter message..."
            aria-label="Message"
          />
        </div>
        <div className="items-center flex right-4 absolute">
          <button
            type="button"
            aria-label="Add emoji"
            className="items-center inline-flex size-9 justify-center rounded-full hover:bg-[#F5F5F5] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27272B]/20"
          >
            <Smile size={16} className="text-[#27272B] shrink-0" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={onSend}
            disabled={!draft.trim()}
            className="items-center h-9 flex justify-center ml-3 py-2 px-3 rounded-md bg-white border border-solid border-[#E4E4E8] [box-shadow:#0000000D_0px_1px_2px] cursor-pointer hover:bg-[#F5F5F5] disabled:opacity-50 disabled:cursor-default transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27272B]/20"
          >
            <div className={`flex text-center w-max shrink-0 ${FONT} font-medium text-[#27272B] text-[14px] leading-[142.857%]`}>
              Send
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
