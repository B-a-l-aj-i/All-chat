import { ExternalLink, X } from "lucide-react";
import type { LinkPreview } from "./linkPreview";

export function LinkPreviewCard({
  preview,
  onDismiss,
}: {
  preview: LinkPreview;
  onDismiss: () => void;
}) {
  return (
    <article
      aria-label="Link preview"
      className="relative mx-3 mb-2 overflow-hidden rounded-lg border border-[#E4E1D5] bg-[#FBFAF5] px-3 py-2.5 pr-10"
    >
      <button
        type="button"
        aria-label="Dismiss link preview"
        onClick={onDismiss}
        className="absolute right-2 top-2 inline-flex size-6 items-center justify-center rounded text-[#77736A] outline-none hover:bg-[#ECEAE1] focus-visible:ring-2 focus-visible:ring-[#9D902A]/30"
      >
        <X size={14} />
      </button>
      {preview.siteName ? (
        <div className="text-[11px] font-medium uppercase tracking-wide text-[#817B69]">
          {preview.siteName}
        </div>
      ) : null}
      <a
        href={preview.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="mt-0.5 inline-flex items-center gap-1 text-[14px] font-semibold text-[#514A16] hover:underline"
      >
        {preview.title}
        <ExternalLink size={12} aria-hidden="true" />
      </a>
      {preview.description ? (
        <p className="mt-1 line-clamp-2 text-[12px] leading-4 text-[#68665F]">
          {preview.description}
        </p>
      ) : null}
    </article>
  );
}
