"use client";

import { useEffect, useState } from "react";

type State = "idle" | "copied" | "failed";
const LABELS: Record<State, string> = { idle: "نسخ", copied: "تم النسخ", failed: "تعذّر النسخ" };

export function CopyButton({ value }: { value: string }) {
  const [state, setState] = useState<State>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={state === "idle" ? `نسخ المعرّف ${value}` : LABELS[state]}
      className="shrink-0 rounded px-2 py-1 text-xs font-medium text-action hover:bg-page"
    >
      <span aria-live="polite">{LABELS[state]}</span>
    </button>
  );
}
