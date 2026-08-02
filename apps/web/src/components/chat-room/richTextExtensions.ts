import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import StarterKit from "@tiptap/starter-kit";
import { common, createLowlight } from "lowlight";

const lowlight = createLowlight(common);

export const CODE_LANGUAGES = [
  ["plaintext", "Plain text"],
  ["javascript", "JavaScript"],
  ["typescript", "TypeScript"],
  ["json", "JSON"],
  ["html", "HTML"],
  ["css", "CSS"],
  ["bash", "Bash"],
  ["python", "Python"],
  ["sql", "SQL"],
] as const;

export function highlightCode(language: string | null | undefined, code: string) {
  if (!language || language === "plaintext") {
    return { type: "root" as const, children: [{ type: "text" as const, value: code }] };
  }

  try {
    return lowlight.highlight(language, code);
  } catch {
    return lowlight.highlightAuto(code);
  }
}

export function createRichTextExtensions() {
  return [
    StarterKit.configure({
      codeBlock: false,
      heading: false,
      horizontalRule: false,
      link: {
        openOnClick: false,
        defaultProtocol: "https",
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          target: "_blank",
        },
        isAllowedUri: (url, context) => {
          if (!context.defaultValidate(url)) {
            return false;
          }
          try {
            const parsed = new URL(url);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
          } catch {
            return false;
          }
        },
      },
    }),
    CodeBlockLowlight.configure({
      lowlight,
      defaultLanguage: "plaintext",
    }),
  ];
}
