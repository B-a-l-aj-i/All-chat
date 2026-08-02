import { useEffect, useRef, useState } from "react";
import data from "@emoji-mart/data";
import { init, Picker, SearchIndex } from "emoji-mart";
import { Smile } from "lucide-react";
import type { ComposerEditor } from "./RichTextEditor";

export type EmojiResult = {
  id: string;
  name: string;
  native: string;
};

type EmojiMartResult = {
  id: string;
  name: string;
  skins?: Array<{ native?: string }>;
};

let emojiInitialization: Promise<void> | null = null;

export async function searchEmoji(query: string): Promise<EmojiResult[]> {
  emojiInitialization ??= init({ data });
  await emojiInitialization;

  const matches = (await SearchIndex.search(query, {
    maxResults: 8,
    caller: "composer",
  })) as EmojiMartResult[];

  return matches.flatMap((match) => {
    const native = match.skins?.[0]?.native;
    return native
      ? [{ id: match.id, name: match.name, native }]
      : [];
  });
}

export function EmojiControl({ editor }: { editor: ComposerEditor }) {
  const [open, setOpen] = useState(false);
  const pickerHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = pickerHostRef.current;
    if (!open || !host) {
      return;
    }

    const picker = new Picker({
      data,
      set: "native",
      theme: "light",
      previewPosition: "none",
      skinTonePosition: "search",
      perLine: 8,
      emojiSize: 21,
      emojiButtonSize: 34,
      onClickOutside: () => setOpen(false),
      onEmojiSelect: (emoji: { native?: string }) => {
        if (!emoji.native) {
          return;
        }
        editor.chain().focus().insertContent(emoji.native).run();
        setOpen(false);
      },
    }) as unknown as HTMLElement;

    host.replaceChildren(picker);
    return () => picker.remove();
  }, [editor, open]);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Add emoji"
        aria-expanded={open}
        aria-haspopup="dialog"
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        onClick={() => {
          setOpen((value) => !value);
        }}
        className={`inline-flex size-7 items-center justify-center rounded outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#9D902A]/30 [&_svg]:size-3.5 ${
          open
            ? "bg-[#EAE5C7] text-[#5F5718]"
            : "text-[#52525B] hover:bg-[#EFEFEA]"
        }`}
      >
        <Smile />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label="Emoji picker"
          className="absolute right-0 bottom-[calc(100%+0.6rem)] z-50 overflow-hidden rounded-xl border border-[#DEDDD7] bg-white shadow-[0_18px_50px_-16px_rgb(39_39_43/0.35)]"
        >
          <div ref={pickerHostRef} />
        </div>
      ) : null}
    </div>
  );
}
