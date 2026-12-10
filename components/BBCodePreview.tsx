"use client";

import BBCodeRenderer from "@/components/BBCodeRenderer";

interface BBCodePreviewProps {
  text: string;
  onPopOut: () => void;
  onClose?: () => void;
}

export default function BBCodePreview({ text, onPopOut, onClose }: BBCodePreviewProps) {
  return (
    <div className="flex flex-col h-full min-h-0 bg-[#0a0a0f]">
      {/* Panel header */}
      <div className="flex items-center justify-between border-b border-white/[0.04] px-4 py-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/70 animate-pulse" />
          <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">Live Preview</span>
        </div>
        <div className="flex items-center gap-1">
          <a
            href="/preview"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onPopOut}
            className="flex items-center gap-1.5 rounded-lg border border-white/[0.04] bg-zinc-800/30 px-2.5 py-1 text-[11px] font-medium text-zinc-400 transition-all hover:border-cyan-500/25 hover:bg-cyan-500/10 hover:text-cyan-300"
            title="Open the preview in a new tab"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            Pop out
          </a>
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg border border-white/[0.04] bg-zinc-800/30 px-2 py-1 text-[11px] text-zinc-500 transition-all hover:border-rose-500/20 hover:bg-rose-500/5 hover:text-rose-400"
              title="Hide preview"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Forum-style post */}
      <div className="flex-1 overflow-y-auto scrollbar-custom p-3 sm:p-4 min-h-0">
        <div className="mx-auto w-full max-w-[720px] rounded-xl border border-white/[0.06] bg-[#101016] shadow-2xl">
          <div className="flex items-center gap-2.5 border-b border-white/[0.04] px-4 py-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[10px] font-bold text-white">
              P
            </div>
            <div>
              <p className="text-[11px] font-semibold text-zinc-300 leading-tight">Post Preview</p>
              <p className="text-[9px] text-zinc-600 leading-tight">ECRP Forum</p>
            </div>
          </div>
          <div className="px-4 sm:px-5 py-4">
            <BBCodeRenderer text={text} />
          </div>
        </div>
      </div>
    </div>
  );
}
