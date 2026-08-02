import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { Extension } from "@tiptap/core";
import { ReactRenderer } from "@tiptap/react";
import Suggestion, {
  exitSuggestion,
  type SuggestionKeyDownProps,
  type SuggestionProps,
} from "@tiptap/suggestion";
import { searchEmoji, type EmojiResult } from "./EmojiControl";

type SuggestionListProps = SuggestionProps<EmojiResult, EmojiResult>;

type SuggestionListHandle = {
  onKeyDown(props: SuggestionKeyDownProps): boolean;
};

const EmojiSuggestionList = forwardRef<SuggestionListHandle, SuggestionListProps>(
  function EmojiSuggestionList({ items, command }, ref) {
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
      setSelectedIndex(0);
    }, [items]);

    const select = (index: number) => {
      const item = items[index];
      if (item) {
        command(item);
      }
    };

    useImperativeHandle(ref, () => ({
      onKeyDown({ event }) {
        if (event.key === "ArrowUp") {
          setSelectedIndex((index) =>
            items.length ? (index + items.length - 1) % items.length : 0,
          );
          return true;
        }
        if (event.key === "ArrowDown") {
          setSelectedIndex((index) =>
            items.length ? (index + 1) % items.length : 0,
          );
          return true;
        }
        if (event.key === "Enter" || event.key === "Tab") {
          select(selectedIndex);
          return true;
        }
        return false;
      },
    }));

    if (items.length === 0) {
      return null;
    }

    return (
      <div
        role="listbox"
        aria-label="Emoji suggestions"
        data-emoji-suggestions=""
        className="min-w-48 overflow-hidden rounded-lg border border-[#DEDDD7] bg-white p-1 shadow-[0_14px_36px_-12px_rgb(39_39_43/0.3)]"
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="option"
            aria-selected={index === selectedIndex}
            aria-label={`${item.native} :${item.id}: ${item.name}`}
            onMouseDown={(event) => {
              event.preventDefault();
              select(index);
            }}
            className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${
              index === selectedIndex
                ? "bg-[#F0ECD5] text-[#514A16]"
                : "text-[#3F3F46] hover:bg-[#F5F5F2]"
            }`}
          >
            <span className="text-base">{item.native}</span>
            <span>:{item.id}:</span>
            <span className="ml-auto text-[10px] text-[#8B8B93]">{item.name}</span>
          </button>
        ))}
      </div>
    );
  },
);

export const EmojiSuggestion = Extension.create({
  name: "emojiSuggestion",

  addProseMirrorPlugins() {
    return [
      Suggestion<EmojiResult, EmojiResult>({
        editor: this.editor,
        char: ":",
        minQueryLength: 1,
        debounce: 40,
        items: ({ query }) => searchEmoji(query),
        command: ({ editor, range, props }) => {
          editor
            .chain()
            .focus()
            .insertContentAt(range, props.native)
            .run();
        },
        render: () => {
          let renderer: ReactRenderer<
            SuggestionListHandle,
            SuggestionListProps
          > | null = null;
          let unmount: (() => void) | null = null;

          const destroy = () => {
            unmount?.();
            unmount = null;
            renderer?.destroy();
            renderer = null;
            this.editor.view.dom.setAttribute("aria-expanded", "false");
          };

          return {
            onStart: (props) => {
              renderer = new ReactRenderer(EmojiSuggestionList, {
                editor: props.editor,
                props,
              });
              unmount = props.mount(renderer.element);
              this.editor.view.dom.setAttribute("aria-expanded", "true");
            },
            onUpdate: (props) => {
              renderer?.updateProps(props);
            },
            onKeyDown: (props) => {
              if (props.event.key === "Escape") {
                exitSuggestion(props.view);
                return true;
              }
              return renderer?.ref?.onKeyDown(props) ?? false;
            },
            onExit: destroy,
          };
        },
      }),
    ];
  },
});
