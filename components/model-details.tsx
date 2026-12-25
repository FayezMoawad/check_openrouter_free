"use client";

import { useLayoutEffect, useRef } from "react";
import { CAPABILITY_LABELS, UNKNOWN, formatNumber, inputLabel } from "@/lib/format";
import type { FreeModel } from "@/lib/types";
import { CopyButton } from "./copy-button";

const formatDate = (seconds: number | null) =>
  seconds === null
    ? UNKNOWN
    : new Date(seconds * 1000).toLocaleDateString("ar-u-nu-latn-ca-gregory", {
        dateStyle: "long",
        timeZone: "UTC",
      });

/** Mounted only while a model is selected. */
export function ModelDetails({ model, onClose }: { model: FreeModel; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // Closing before the dialog leaves the page returns focus to the opener.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const facts = [
    ["المزوّد", model.provider],
    ["حجم السياق", formatNumber(model.contextLength)],
    ["أقصى مخرجات", formatNumber(model.maxOutput)],
    ["المدخلات", model.inputs.map(inputLabel).join("، ") || UNKNOWN],
    ["القدرات", model.capabilities.map((c) => CAPABILITY_LABELS[c]).join("، ") || UNKNOWN],
    ["تاريخ الإضافة", formatDate(model.created)],
  ];

  return (
    <dialog
      ref={ref}
      aria-labelledby="model-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="drawer overflow-y-auto bg-surface text-ink"
    >
      <div className="min-h-full p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="model-title" className="text-xl font-semibold leading-snug">
            <bdi>{model.name}</bdi>
          </h2>
          <button type="button" onClick={onClose} className="control shrink-0">
            إغلاق
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 rounded-lg bg-page p-3">
          <code dir="ltr" className="min-w-0 break-all font-sans text-sm">
            {model.id}
          </code>
          <CopyButton value={model.id} />
        </div>

        <dl className="mt-6 divide-y divide-line">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 py-3 text-sm">
              <dt className="shrink-0 text-muted">{label}</dt>
              <dd className="text-end font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        {model.description && (
          <>
            <h3 className="mt-6 font-medium">الوصف</h3>
            <p dir="ltr" lang="en" className="mt-2 text-sm leading-7 text-muted">
              {model.description}
            </p>
          </>
        )}

        <a
          href={`https://openrouter.ai/${model.id}`}
          target="_blank"
          rel="noreferrer"
          className="mt-8 flex h-11 items-center justify-center rounded-lg bg-action px-5 text-sm font-medium text-on-action"
        >
          فتح صفحة النموذج في OpenRouter
        </a>
      </div>
    </dialog>
  );
}
