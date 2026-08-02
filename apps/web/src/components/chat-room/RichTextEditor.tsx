import { EditorContent, useEditor } from "@tiptap/react";

export type ComposerEditor = NonNullable<ReturnType<typeof useEditor>>;

export function RichTextEditor({ editor }: { editor: ComposerEditor }) {
  return <EditorContent editor={editor} className="rich-composer-editor" />;
}
