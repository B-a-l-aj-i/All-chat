import type { RefObject } from "react";
import { Composer } from "./Composer";
import { ConversationHeader } from "./ConversationHeader";
import { MessageList } from "./MessageList";
import type { Message } from "./types";
import type { ComposerPayload } from "./composerState";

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
  roomId,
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
  roomId: string | null;
  onSend: (payload: ComposerPayload) => Promise<boolean>;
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
        <Composer roomId={roomId} disabled={!roomId} onSend={onSend} />
      </div>
    </div>
  );
}
