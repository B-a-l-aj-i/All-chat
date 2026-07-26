import type { RefObject } from "react";
import { Loader2 } from "lucide-react";
import { MessageRow } from "./MessageRow";
import { FONT } from "./constants";
import type { Message } from "./types";

export function MessageList({
  messages,
  scrollRef,
  isLoading,
}: {
  messages: Message[];
  scrollRef: RefObject<HTMLDivElement | null>;
  isLoading?: boolean;
}) {
  return (
    <div className="flex-1 min-h-0 w-full px-4 overflow-hidden relative">
      <div ref={scrollRef} className="overflow-y-auto size-full">
        {isLoading ? (
          <div className="flex items-center justify-center size-full">
            <Loader2 className="h-7 w-7 animate-spin text-[#9D902A]" strokeWidth={2} />
          </div>
        ) : (
          <div className="flex flex-col items-start py-8">
            {messages.length === 0 ? (
              <div className={`w-full text-center ${FONT} text-[#9D902A] text-[14px]/[20px]`}>
                No messages yet. Say something to start the conversation.
              </div>
            ) : (
              messages.map((message, i) => <MessageRow key={i} message={message} />)
            )}
          </div>
        )}
      </div>
    </div>
  );
}
