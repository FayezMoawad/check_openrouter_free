"use client";

import { useMinute } from "./use-minute";

export function UpdatedAt({ timestamp }: { timestamp: number }) {
  // The visitor's time zone is only known in the browser.
  const inBrowser = useMinute() !== null;
  if (!inBrowser) return null;

  const time = new Date(timestamp).toLocaleTimeString("ar-u-nu-latn", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
  return <>آخر تحديث {time}</>;
}
