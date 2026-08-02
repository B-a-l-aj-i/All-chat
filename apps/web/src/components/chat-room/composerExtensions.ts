import Placeholder from "@tiptap/extension-placeholder";
import { EmojiSuggestion } from "./emojiSuggestion";
import { createRichTextExtensions } from "./richTextExtensions";

export { CODE_LANGUAGES } from "./richTextExtensions";

export function createComposerExtensions() {
  return [
    ...createRichTextExtensions(),
    Placeholder.configure({
      placeholder: "Write a message…",
    }),
    EmojiSuggestion,
  ];
}
