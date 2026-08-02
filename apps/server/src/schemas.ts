import { z } from "zod";

const idSchema = z.string().trim().min(1).max(128);
const roomNameSchema = z.string().trim().min(1).max(80);
const descriptionSchema = z.string().trim().max(280);
const passwordSchema = z.string().min(1).max(256);

const simpleMarkSchema = z
  .object({
    type: z.enum(["bold", "italic", "strike", "code"]),
  })
  .strict();

const linkMarkSchema = z
  .object({
    type: z.literal("link"),
    attrs: z
      .object({
        href: z.string().max(2_048).refine(isSafeHttpUrl),
        target: z.string().max(32).nullable().optional(),
        rel: z.string().max(128).nullable().optional(),
        class: z.string().max(128).nullable().optional(),
      })
      .strict(),
  })
  .strict();

const richMarkSchema = z.union([simpleMarkSchema, linkMarkSchema]);

export type RichTextNode =
  | {
      type: "text";
      text: string;
      marks?: Array<z.infer<typeof richMarkSchema>>;
    }
  | { type: "hardBreak" }
  | {
      type: "paragraph" | "blockquote" | "bulletList" | "orderedList" | "listItem";
      attrs?: { start?: number };
      content?: RichTextNode[];
    }
  | {
      type: "codeBlock";
      attrs?: { language?: string | null };
      content?: RichTextNode[];
    };

const richTextNodeSchema: z.ZodType<RichTextNode> = z.lazy(() =>
  z.discriminatedUnion("type", [
    z
      .object({
        type: z.literal("text"),
        text: z.string().max(2_000),
        marks: z.array(richMarkSchema).max(8).optional(),
      })
      .strict(),
    z.object({ type: z.literal("hardBreak") }).strict(),
    z
      .object({
        type: z.literal("paragraph"),
        content: z.array(richTextNodeSchema).max(500).optional(),
      })
      .strict(),
    z
      .object({
        type: z.literal("blockquote"),
        content: z.array(richTextNodeSchema).max(100).optional(),
      })
      .strict(),
    z
      .object({
        type: z.literal("bulletList"),
        content: z.array(richTextNodeSchema).max(100).optional(),
      })
      .strict(),
    z
      .object({
        type: z.literal("orderedList"),
        attrs: z
          .object({ start: z.number().int().min(1).max(10_000) })
          .strict()
          .optional(),
        content: z.array(richTextNodeSchema).max(100).optional(),
      })
      .strict(),
    z
      .object({
        type: z.literal("listItem"),
        content: z.array(richTextNodeSchema).max(100).optional(),
      })
      .strict(),
    z
      .object({
        type: z.literal("codeBlock"),
        attrs: z
          .object({
            language: z
              .enum([
                "plaintext",
                "javascript",
                "typescript",
                "json",
                "html",
                "css",
                "bash",
                "python",
                "sql",
              ])
              .nullable()
              .optional(),
          })
          .strict()
          .optional(),
        content: z.array(richTextNodeSchema).max(100).optional(),
      })
      .strict(),
  ]),
);

export const richTextDocSchema = z
  .object({
    type: z.literal("doc"),
    content: z.array(richTextNodeSchema).max(500).optional(),
  })
  .strict();

export type RichTextDoc = z.infer<typeof richTextDocSchema>;

const contentJsonSchema = z
  .string()
  .max(20_000)
  .superRefine((value, ctx) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(value);
    } catch {
      ctx.addIssue({ code: "custom", message: "Rich message content must be valid JSON." });
      return;
    }

    if (!hasAcceptableRichComplexity(parsed)) {
      ctx.addIssue({
        code: "custom",
        message: "Rich message content is too deeply nested or complex.",
      });
      return;
    }

    const result = richTextDocSchema.safeParse(parsed);
    if (!result.success) {
      ctx.addIssue({ code: "custom", message: "Rich message content is invalid." });
    }
  });

export const createUserBodySchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: passwordSchema,
});

export const createRoomBodySchema = z.object({
  room_name: roomNameSchema,
  description: descriptionSchema,
  password: passwordSchema,
  owner_id: idSchema,
});

export const joinRoomBodySchema = z.object({
  room_name: roomNameSchema,
  password: passwordSchema,
  user_id: idSchema,
});

export const leaveRoomBodySchema = z.object({
  room_id: idSchema,
  user_id: idSchema,
});

export const deleteRoomBodySchema = z.object({
  room_id: idSchema,
  user_id: idSchema,
});

export const myRoomsQuerySchema = z.object({
  userId: idSchema,
});

export const getChatsQuerySchema = z.object({
  room_id: idSchema,
  user_id: idSchema,
});

export const linkPreviewQuerySchema = z.object({
  room_id: idSchema,
  user_id: idSchema,
  url: z.string().trim().min(1).max(2_048),
});

export const sendChatBodySchema = z.object({
  room_id: idSchema,
  user_id: idSchema,
  text: z.string().trim().min(1).max(2000),
  content_json: contentJsonSchema.nullable().optional(),
});

export const socketRoomPayloadSchema = z.object({
  room_id: idSchema,
  user_id: idSchema,
});

export const aiBodySchema = z.object({
  messages: z.array(z.unknown()).max(20).default([]),
});

function isSafeHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") && !url.username && !url.password
    );
  } catch {
    return false;
  }
}

function hasAcceptableRichComplexity(value: unknown) {
  const stack: Array<{ value: unknown; depth: number }> = [{ value, depth: 0 }];
  let nodeCount = 0;

  while (stack.length > 0) {
    const current = stack.pop()!;
    nodeCount += 1;
    if (current.depth > 24 || nodeCount > 1_000) {
      return false;
    }

    if (!current.value || typeof current.value !== "object") {
      continue;
    }

    const content = (current.value as { content?: unknown }).content;
    if (!Array.isArray(content)) {
      continue;
    }

    for (const child of content) {
      stack.push({ value: child, depth: current.depth + 1 });
    }
  }

  return true;
}
