import { useRef } from "react";
import type { Room } from "@/api/getMyRooms";
import { USER_ID } from "@/constant";
import { Conversation } from "./chat-room/Conversation";
import { Sidebar } from "./chat-room/Sidebar";
import type { Message } from "./chat-room/types";

const noop = () => {};

const ROOMS: Room[] = [
  ["Friday all-hands", "Done. Cancelled from next week.", "2026-01-09T10:24:00", true],
  ["Office move", "Closer to the station, please", "2026-01-09T10:02:00", false],
  ["Lunch reviews", "The new place is worth the walk", "2026-01-09T09:47:00", false],
  ["Release retro", "We shipped it on a Thursday!", "2026-01-09T09:15:00", true],
  ["Onboarding ideas", "A buddy for the first week helps", "2026-01-09T08:58:00", false],
  ["Team offsite", "Mountains over beach, every time", "2026-01-09T08:30:00", false],
].map(([name, last, at, owned], index) => ({
  id: `preview-${index}`,
  room_name: name as string,
  description: "Say it here. Nobody sees your name.",
  owner_id: owned ? USER_ID : "preview",
  last_message: last as string,
  last_message_created_at: at as string,
}));

const text = (
  body: string,
  time: string,
  username: string,
  rest: Partial<Pick<Message, "mine" | "owner">> = {},
): Message => ({ kind: "text", text: body, time, username, mine: false, ...rest });

const MESSAGES: Message[] = [
  text("Can we be honest about the Friday all-hands?", "10:12 AM", "Quiet Otter"),
  text("Please do. Nobody can see who wrote what.", "10:14 AM", "Me", {
    mine: true,
    owner: true,
  }),
  text("It could have been an email.", "10:17 AM", "Brave Heron"),
  text("Agreed. Give us the hour back.", "10:19 AM", "Calm Falcon"),
  text("Done. Cancelled from next week.", "10:24 AM", "Me", { mine: true, owner: true }),
];

/**
 * Landing page product shot: the real chat UI with sample data. It is inert,
 * takes no layout height, and runs off the bottom, so an ancestor must clip it.
 */
export function HeroPreview() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      aria-hidden
      inert
      className="relative w-full select-none"
    >
      <div className="absolute top-14 left-1/2 h-svh min-h-[600px] w-[min(1200px,calc(100vw-3rem))] -translate-x-1/2 rounded-t-[28px] border border-b-0 border-black/15 bg-[#F1F1F3] p-2.5 pb-0">
        <div className="flex h-full overflow-hidden rounded-t-[19px] bg-[#F8F8FA] p-4 pb-0 text-left text-xs/4 antialiased">
          <div className="hidden md:block">
            <Sidebar rooms={ROOMS} isLoading={false} selectedRoomName="Friday all-hands" />
          </div>
          <Conversation
            title="Friday all-hands"
            description="Say it here. Nobody sees your name."
            messages={MESSAGES}
            scrollRef={scrollRef}
            draft=""
            onDraftChange={noop}
            onSend={noop}
          />
        </div>
      </div>
    </div>
  );
}
