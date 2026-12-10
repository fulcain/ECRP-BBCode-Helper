"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BBCodeRenderer from "@/components/BBCodeRenderer";
import { loadPreviewText, PREVIEW_STORAGE_KEY } from "@/lib/storage";

export default function PreviewPage() {
  const [text, setText] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Read storage after mount only — localStorage is not available while prerendering.
    const loadTimer = setTimeout(() => {
      setText(loadPreviewText());
      setReady(true);
    }, 0);

    // The editor tab writes on every change; this updates the popped-out preview live.
    const onStorage = (event: StorageEvent) => {
      if (event.key === PREVIEW_STORAGE_KEY) setText(event.newValue ?? "");
    };
    window.addEventListener("storage", onStorage);
    return () => {
      clearTimeout(loadTimer);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#07070b]">
      <div className="h-[2px] bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500/50" />

      <header className="border-b border-white/[0.03] bg-[#07070b]/90 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 lg:px-6 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg border border-white/[0.04] bg-zinc-800/30 px-2.5 py-1.5 text-[11px] font-medium text-zinc-400 transition-all hover:border-white/[0.08] hover:text-zinc-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              Editor
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/20 to-violet-500/10 border border-white/[0.06]">
                <span className="text-base">👁️</span>
              </div>
              <div>
                <h1 className="text-sm font-semibold text-white/90 tracking-tight leading-tight">Preview</h1>
                <p className="text-[10px] text-zinc-600 leading-tight">ECRP Forum — live</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/15 bg-emerald-500/5 px-2.5 py-1.5 text-[10px] font-medium text-emerald-400/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/70 animate-pulse" />
              Live
            </span>
            <span className="hidden sm:inline text-[10px] font-mono text-zinc-600">
              {text.length.toLocaleString()} chars
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 px-3 sm:px-6 py-5">
        <div className="mx-auto w-full max-w-3xl rounded-xl border border-white/[0.06] bg-[#101016] shadow-2xl">
          <div className="flex items-center gap-2.5 border-b border-white/[0.04] px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[11px] font-bold text-white">
              P
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-300 leading-tight">Post Preview</p>
              <p className="text-[10px] text-zinc-600 leading-tight">ECRP Forum</p>
            </div>
          </div>
          <div className="px-4 sm:px-8 py-6">
            {ready ? (
              <BBCodeRenderer text={text} emptyText="Nothing to preview yet. Type BBCode in the editor tab." />
            ) : (
              <div className="h-6" />
            )}
          </div>
        </div>

        <p className="mx-auto mt-4 max-w-3xl text-center text-[10px] text-zinc-700">
          This tab updates automatically when you type in the editor. Some ECRP-only tags are approximated.
        </p>
      </main>
    </div>
  );
}
