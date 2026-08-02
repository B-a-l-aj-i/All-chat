import { useEffect, useRef, useState } from "react";
import { useEditor } from "@tiptap/react";
import { Send } from "lucide-react";
import { bubbleShell, FONT } from "./constants";
import { buildComposerPayload, type ComposerPayload, type RichTextDoc } from "./composerState";
import { createComposerExtensions } from "./composerExtensions";
import { clearDraft, loadDraft, loadEnterSends, saveDraft, saveEnterSends } from "./draftStorage";
import { FormattingToolbar } from "./FormattingToolbar";
import { RichTextEditor, type ComposerEditor } from "./RichTextEditor";
import { EmojiControl } from "./EmojiControl";
import { fetchLinkPreview, firstPreviewUrl, type LinkPreview } from "./linkPreview";
import { LinkPreviewCard } from "./LinkPreviewCard";
import { USER_ID } from "@/constant";

const EMPTY_DOCUMENT: RichTextDoc = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

export function Composer({
  roomId,
  disabled = false,
  onSend,
}: {
  roomId: string | null;
  disabled?: boolean;
  onSend: (payload: ComposerPayload) => Promise<boolean>;
}) {
  const [enterSends, setEnterSends] = useState(loadEnterSends);
  const [isEmpty, setIsEmpty] = useState(true);
  const [plainText, setPlainText] = useState("");
  const [linkPreview, setLinkPreview] = useState<LinkPreview | null>(null);
  const [dismissedPreviewUrl, setDismissedPreviewUrl] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const editorRef = useRef<ComposerEditor | null>(null);
  const onSendRef = useRef(onSend);
  const roomIdRef = useRef(roomId);
  const enterSendsRef = useRef(enterSends);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingDraftRef = useRef<{ roomId: string; doc: RichTextDoc } | null>(null);
  const suppressDraftSaveRef = useRef(false);
  const isSendingRef = useRef(false);
  const disabledRef = useRef(disabled);

  onSendRef.current = onSend;
  roomIdRef.current = roomId;
  enterSendsRef.current = enterSends;
  disabledRef.current = disabled;

  async function submit(current: ComposerEditor) {
    const activeRoomId = roomIdRef.current;
    if (!activeRoomId || isSendingRef.current) {
      return;
    }

    const payload = buildComposerPayload(
      current.getJSON() as RichTextDoc,
      current.getText({ blockSeparator: "\n" }),
    );
    if (!payload) {
      return;
    }

    isSendingRef.current = true;
    setIsSending(true);
    current.setEditable(false);

    try {
      const saved = await onSendRef.current(payload);
      if (!saved) {
        return;
      }

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      pendingDraftRef.current = null;
      clearDraft(activeRoomId);

      const stillActive =
        !current.isDestroyed && editorRef.current === current && roomIdRef.current === activeRoomId;
      if (stillActive) {
        suppressDraftSaveRef.current = true;
        current.commands.clearContent();
        suppressDraftSaveRef.current = false;
        setIsEmpty(true);
        setPlainText("");
        setLinkPreview(null);
        setDismissedPreviewUrl(null);
      }
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
      if (!current.isDestroyed && editorRef.current === current) {
        current.setEditable(!disabledRef.current && !!roomIdRef.current);
      }
    }
  }

  const editor = useEditor(
    {
      extensions: createComposerExtensions(),
      content: roomId ? (loadDraft(roomId) ?? EMPTY_DOCUMENT) : EMPTY_DOCUMENT,
      editable: !disabled && !!roomId,
      immediatelyRender: false,
      editorProps: {
        attributes: {
          "aria-label": "Message",
          "aria-multiline": "true",
          role: "textbox",
          class: `${FONT} min-h-14 max-h-44 overflow-y-auto px-3 py-2.5 text-[15px] leading-6 text-[#27272B] outline-none`,
        },
        handleKeyDown: (_view, event) => {
          const current = editorRef.current;
          if (!current || event.key !== "Enter" || event.isComposing) {
            return false;
          }

          if (current.view.dom.getAttribute("aria-expanded") === "true") {
            return false;
          }

          const modifier = event.metaKey || event.ctrlKey;
          if (
            (enterSendsRef.current && !event.shiftKey && !modifier) ||
            (!enterSendsRef.current && modifier)
          ) {
            event.preventDefault();
            void submit(current);
            return true;
          }

          return false;
        },
      },
      onCreate: ({ editor: current }) => {
        setIsEmpty(current.isEmpty);
        setPlainText(current.getText({ blockSeparator: "\n" }));
      },
      onUpdate: ({ editor: current }) => {
        setIsEmpty(current.isEmpty);
        setPlainText(current.getText({ blockSeparator: "\n" }));
        const activeRoomId = roomIdRef.current;
        if (!activeRoomId || suppressDraftSaveRef.current) {
          return;
        }
        const pending = {
          roomId: activeRoomId,
          doc: current.getJSON() as RichTextDoc,
        };
        pendingDraftRef.current = pending;
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
        }
        saveTimerRef.current = setTimeout(() => {
          saveDraft(pending.roomId, pending.doc);
          if (pendingDraftRef.current === pending) {
            pendingDraftRef.current = null;
          }
          saveTimerRef.current = null;
        }, 250);
      },
      onDestroy: () => {
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        const pending = pendingDraftRef.current;
        if (pending) {
          saveDraft(pending.roomId, pending.doc);
          pendingDraftRef.current = null;
        }
      },
    },
    [roomId, disabled],
  );

  editorRef.current = editor;

  useEffect(() => {
    setIsEmpty(editor?.isEmpty ?? true);
  }, [editor]);

  const previewUrl = firstPreviewUrl(plainText);

  useEffect(() => {
    if (!previewUrl || dismissedPreviewUrl === previewUrl) {
      setLinkPreview(null);
      return;
    }

    const controller = new AbortController();
    setLinkPreview(null);
    const timer = setTimeout(() => {
      const activeRoomId = roomIdRef.current;
      if (!activeRoomId) {
        return;
      }
      fetchLinkPreview(previewUrl, activeRoomId, USER_ID, controller.signal)
        .then((preview) => {
          if (!controller.signal.aborted) {
            setLinkPreview(preview);
          }
        })
        .catch(() => {
          // Unfurls are optional; a failed preview must never block composing.
        });
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [previewUrl, dismissedPreviewUrl]);

  if (!editor) {
    return <div className={`${bubbleShell} h-24 animate-pulse`} aria-hidden="true" />;
  }

  const updateEnterSends = (value: boolean) => {
    setEnterSends(value);
    saveEnterSends(value);
  };

  return (
    <div className={`${bubbleShell} overflow-visible`}>
      <FormattingToolbar
        editor={editor}
        enterSends={enterSends}
        onEnterSendsChange={updateEnterSends}
        emojiControl={<EmojiControl editor={editor} />}
      />
      <RichTextEditor editor={editor} />
      {linkPreview ? (
        <LinkPreviewCard
          preview={linkPreview}
          onDismiss={() => {
            setDismissedPreviewUrl(previewUrl);
            setLinkPreview(null);
          }}
        />
      ) : null}
      <div className="flex items-center justify-between border-t border-[#EFEFF1] px-2 py-1.5">
        <span className={`px-1 ${FONT} text-[11px] text-[#8B8B93]`}>
          {enterSends ? "Shift+Enter for a new line" : "⌘/Ctrl+Enter to send"}
        </span>
        <button
          type="button"
          onClick={() => void submit(editor)}
          disabled={disabled || !roomId || isEmpty || isSending}
          className={`inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D8D5C5] bg-[#F4F1DF] px-3 ${FONT} text-[13px] font-medium text-[#514A16] shadow-sm outline-none transition-colors hover:bg-[#ECE6C6] focus-visible:ring-2 focus-visible:ring-[#9D902A]/30 disabled:cursor-default disabled:opacity-40`}
        >
          <Send size={13} />
          Send
        </button>
      </div>
    </div>
  );
}
