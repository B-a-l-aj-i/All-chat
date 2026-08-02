import {
  Bold,
  Braces,
  Code,
  Italic,
  List,
  ListOrdered,
  MessageSquareQuote,
  Strikethrough,
} from "lucide-react";
import { useEditorState } from "@tiptap/react";
import { CODE_LANGUAGES } from "./composerExtensions";
import type { ComposerEditor } from "./RichTextEditor";

export function FormattingToolbar({
  editor,
  enterSends,
  onEnterSendsChange,
  emojiControl,
}: {
  editor: ComposerEditor;
  enterSends: boolean;
  onEnterSendsChange: (value: boolean) => void;
  emojiControl: React.ReactNode;
}) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      strike: current.isActive("strike"),
      code: current.isActive("code"),
      blockquote: current.isActive("blockquote"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      codeBlock: current.isActive("codeBlock"),
      language:
        (current.getAttributes("codeBlock").language as string | undefined) ??
        "plaintext",
    }),
  });

  return (
    <div
      className="flex min-h-10 flex-wrap items-center gap-1 border-b border-[#E4E4E8] bg-[#FAFAF8] px-2 py-1.5"
      aria-label="Message formatting"
    >
      <FormatButton
        label="Bold"
        active={active.bold}
        onActivate={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold />
      </FormatButton>
      <FormatButton
        label="Italic"
        active={active.italic}
        onActivate={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic />
      </FormatButton>
      <FormatButton
        label="Strikethrough"
        active={active.strike}
        onActivate={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough />
      </FormatButton>
      <FormatButton
        label="Inline code"
        active={active.code}
        onActivate={() => editor.chain().focus().toggleCode().run()}
      >
        <Code />
      </FormatButton>
      <span className="mx-1 h-5 w-px bg-[#E4E4E8]" aria-hidden="true" />
      <FormatButton
        label="Block quote"
        active={active.blockquote}
        onActivate={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <MessageSquareQuote />
      </FormatButton>
      <FormatButton
        label="Bulleted list"
        active={active.bulletList}
        onActivate={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List />
      </FormatButton>
      <FormatButton
        label="Numbered list"
        active={active.orderedList}
        onActivate={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered />
      </FormatButton>
      <FormatButton
        label="Code block"
        active={active.codeBlock}
        onActivate={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        <Braces />
      </FormatButton>
      <label className="sr-only" htmlFor="composer-code-language">
        Code language
      </label>
      <select
        id="composer-code-language"
        aria-label="Code language"
        value={active.language}
        disabled={!active.codeBlock}
        onChange={(event) => setCodeBlockLanguage(editor, event.target.value)}
        className="h-7 max-w-28 rounded border border-[#E4E4E8] bg-white px-1.5 text-[11px] text-[#52525B] outline-none focus-visible:ring-2 focus-visible:ring-[#9D902A]/30 disabled:opacity-40"
      >
        {CODE_LANGUAGES.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <div className="ml-auto flex items-center gap-1">
        {emojiControl}
        <button
          type="button"
          role="switch"
          aria-label="Enter sends messages"
          aria-checked={enterSends}
          onClick={() => onEnterSendsChange(!enterSends)}
          className="ml-1 inline-flex h-7 items-center gap-1.5 rounded border border-[#E4E4E8] bg-white px-2 text-[11px] font-medium text-[#52525B] outline-none transition-colors hover:bg-[#F4F1DF] focus-visible:ring-2 focus-visible:ring-[#9D902A]/30"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              enterSends ? "bg-[#9D902A]" : "bg-[#A1A1AA]"
            }`}
          />
          {enterSends ? "Enter sends" : "Enter adds line"}
        </button>
      </div>
    </div>
  );
}

function setCodeBlockLanguage(editor: ComposerEditor, language: string) {
  const { $from } = editor.state.selection;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth);
    if (node.type.name !== "codeBlock") {
      continue;
    }

    editor.view.dispatch(
      editor.state.tr.setNodeMarkup($from.before(depth), undefined, {
        ...node.attrs,
        language,
      }),
    );
    editor.commands.focus();
    return;
  }
}

function FormatButton({
  label,
  active,
  onActivate,
  children,
}: {
  label: string;
  active: boolean;
  onActivate: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(event) => {
        event.preventDefault();
        onActivate();
      }}
      className={`inline-flex size-7 items-center justify-center rounded outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#9D902A]/30 [&_svg]:size-3.5 ${
        active
          ? "bg-[#EAE5C7] text-[#5F5718]"
          : "text-[#52525B] hover:bg-[#EFEFEA]"
      }`}
    >
      {children}
    </button>
  );
}
