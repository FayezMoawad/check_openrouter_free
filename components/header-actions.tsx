"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage can be blocked; the theme still changes for this visit.
  }
}

export function HeaderActions() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <button type="button" onClick={toggleTheme} className="control">
        تبديل المظهر
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => router.refresh())}
        className="h-11 min-w-32 rounded-lg bg-action px-5 text-sm font-medium text-on-action disabled:opacity-70"
      >
        {pending ? "جارٍ التحديث" : "تحديث"}
      </button>
    </div>
  );
}
