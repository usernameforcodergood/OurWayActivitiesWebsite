"use client";

import dynamic from "next/dynamic";

/**
 * The Tiptap editor (~130 KB gzipped) loaded on its own, after the rest of
 * the form: titles, dates and pictures are usable at once and the editor
 * appears in place a moment later. The placeholder has the editor's size
 * (toolbar + 20rem surface), so nothing shifts when it arrives.
 */
export const RichTextEditor = dynamic(() => import("./RichTextEditor").then((m) => m.RichTextEditor), {
  ssr: false,
  loading: () => (
    <div aria-busy="true" className="rte rounded-lg border border-ink/20 bg-white">
      <div className="h-[2.875rem] rounded-t-lg border-b border-ink/10 bg-stone" />
      <div className="rte-content" />
    </div>
  ),
});
