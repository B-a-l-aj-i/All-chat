import type { RefObject } from "react";
import { Composer } from "./Composer";
import { ConversationHeader } from "./ConversationHeader";
import { MessageList } from "./MessageList";
import type { Message } from "./types";

export function Conversation({
  title,
  description,
  onLeave,
  onDelete,
  leaveError,
  deleteError,
  isLeaving,
  isDeleting,
  messages,
  scrollRef,
  isLoading,
  draft,
  onDraftChange,
  onSend,
}: {
  title: string;
  description?: string | null;
  onLeave?: () => void;
  onDelete?: () => void;
  leaveError?: string;
  deleteError?: string;
  isLeaving?: boolean;
  isDeleting?: boolean;
  messages: Message[];
  scrollRef: RefObject<HTMLDivElement | null>;
  isLoading?: boolean;
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: () => void;
}) {
  return (
    <div className="grow flex h-full flex-col min-w-0">
      <ConversationHeader
        title={title}
        description={description}
        onLeave={onLeave}
        onDelete={onDelete}
        leaveError={leaveError}
        deleteError={deleteError}
        isLeaving={isLeaving}
        isDeleting={isDeleting}
      />
      <MessageList messages={messages} scrollRef={scrollRef} isLoading={isLoading} />
      <div className="px-4">
        <Composer draft={draft} onDraftChange={onDraftChange} onSend={onSend} />
      </div>
    </div>
  );
}
