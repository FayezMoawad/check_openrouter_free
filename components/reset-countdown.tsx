"use client";

import { useMinute } from "./use-minute";

const DAY = 86_400_000;

export function ResetCountdown() {
  const now = useMinute();
  if (now === null) return <>عند منتصف الليل (UTC)</>;

  const minutes = Math.round((DAY - (now % DAY)) / 60_000);
  const hours = Math.floor(minutes / 60);
  return (
    <>
      بعد {hours > 0 && `${hours} س و`}
      {minutes % 60} د
    </>
  );
}
