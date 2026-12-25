"use client";

import { useState } from "react";
import { CAPABILITY_LABELS, UNKNOWN, countModels, formatNumber, inputLabel } from "@/lib/format";
import type { Capability, FreeModel } from "@/lib/types";
import { CopyButton } from "./copy-button";
import { ModelDetails } from "./model-details";

const SORTS = {
  name: {
    label: "الاسم",
    compare: (a: FreeModel, b: FreeModel) => a.name.localeCompare(b.name, "en"),
  },
  context: {
    label: "الأكبر سياقًا",
    compare: (a: FreeModel, b: FreeModel) => (b.contextLength ?? 0) - (a.contextLength ?? 0),
  },
  newest: {
    label: "الأحدث",
    compare: (a: FreeModel, b: FreeModel) => (b.created ?? 0) - (a.created ?? 0),
  },
};
type Sort = keyof typeof SORTS;

const NO_FILTERS = { query: "", provider: "", input: "", capability: "" };

export function ModelsExplorer({ models, total }: { models: FreeModel[]; total: number }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState<Sort>("name");
  const [selected, setSelected] = useState<FreeModel | null>(null);

  const setFilter = (key: keyof typeof NO_FILTERS) => (value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const providers = [...new Map(models.map((m) => [m.providerId, m.provider]))].sort((a, b) =>
    a[1].localeCompare(b[1], "en"),
  );
  const inputs = [...new Set(models.flatMap((m) => m.inputs))];
  const maxContext = Math.max(1, ...models.map((m) => m.contextLength ?? 0));

  const query = filters.query.trim().toLowerCase();
  const visible = models
    .filter(
      (m) =>
        (!query || `${m.id} ${m.name} ${m.provider}`.toLowerCase().includes(query)) &&
        (!filters.provider || m.providerId === filters.provider) &&
        (!filters.input || m.inputs.includes(filters.input)) &&
        (!filters.capability || m.capabilities.includes(filters.capability as Capability)),
    )
    .sort(SORTS[sort].compare);

  const filtered = Object.values(filters).some((value) => value.trim() !== "");

  return (
    <section className="mt-12">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-xl font-semibold">النماذج المتاحة</h2>
        <p aria-live="polite" className="text-sm text-muted">
          {filtered
            ? `${countModels(visible.length)} من ${models.length}`
            : `${countModels(models.length)} مجانًا من أصل ${total}`}
        </p>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-[minmax(0,1fr)_repeat(4,auto)]">
        <input
          type="search"
          value={filters.query}
          onChange={(e) => setFilter("query")(e.target.value)}
          placeholder="ابحث بالاسم أو المعرّف"
          aria-label="ابحث بالاسم أو المعرّف"
          className="control col-span-2 w-full placeholder:text-muted lg:col-span-1"
        />
        <Select
          label="المزوّد"
          value={filters.provider}
          onChange={setFilter("provider")}
          options={[["", "كل المزوّدين"], ...providers]}
        />
        <Select
          label="نوع المدخلات"
          value={filters.input}
          onChange={setFilter("input")}
          options={[["", "كل المدخلات"], ...inputs.map((i): Option => [i, inputLabel(i)])]}
        />
        <Select
          label="القدرات"
          value={filters.capability}
          onChange={setFilter("capability")}
          options={[["", "كل القدرات"], ...Object.entries(CAPABILITY_LABELS)]}
        />
        <Select
          label="الترتيب"
          value={sort}
          onChange={(value) => setSort(value as Sort)}
          options={Object.entries(SORTS).map(([key, s]): Option => [key, `الترتيب: ${s.label}`])}
        />
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl bg-surface px-6 py-14 text-center">
          <p className="font-medium">
            {filtered ? "لا يوجد نموذج يطابق بحثك" : "لا توجد نماذج مجانية الآن"}
          </p>
          {filtered && (
            <button
              type="button"
              onClick={() => setFilters(NO_FILTERS)}
              className="control mt-4 text-action"
            >
              مسح البحث والتصفية
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl bg-surface lg:block">
            <table className="w-full table-fixed text-sm">
              <thead className="border-b border-line text-muted">
                <tr className="*:px-5 *:py-4 *:text-start *:font-normal">
                  <th className="w-[37%]">النموذج</th>
                  <th className="w-[14%]">المزوّد</th>
                  <th className="w-[17%]">حجم السياق</th>
                  <th className="w-[14%]">المدخلات</th>
                  <th className="w-[18%]">القدرات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((m) => (
                  <tr key={m.id} className="*:px-5 *:py-4 *:align-top">
                    <td>
                      <ModelName model={m} onOpen={setSelected} />
                    </td>
                    <td>
                      <bdi>{m.provider}</bdi>
                    </td>
                    <td>
                      <Context value={m.contextLength} max={maxContext} />
                    </td>
                    <td className="leading-6">{inputsText(m)}</td>
                    <td className="leading-6">{capabilitiesText(m)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 lg:hidden">
            {visible.map((m) => (
              <li key={m.id} className="rounded-2xl bg-surface p-5 text-sm">
                <ModelName model={m} onOpen={setSelected} />
                <div className="mt-4">
                  <Context value={m.contextLength} max={maxContext} label="حجم السياق" />
                </div>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                  <dt className="text-muted">المزوّد</dt>
                  <dd>
                    <bdi>{m.provider}</bdi>
                  </dd>
                  <dt className="text-muted">المدخلات</dt>
                  <dd>{inputsText(m)}</dd>
                  <dt className="text-muted">القدرات</dt>
                  <dd>{capabilitiesText(m)}</dd>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}

      {selected && (
        <ModelDetails key={selected.id} model={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}

const inputsText = (m: FreeModel) => m.inputs.map(inputLabel).join("، ") || UNKNOWN;
const capabilitiesText = (m: FreeModel) =>
  m.capabilities.map((c) => CAPABILITY_LABELS[c]).join("، ") || UNKNOWN;

function ModelName({ model, onOpen }: { model: FreeModel; onOpen: (m: FreeModel) => void }) {
  return (
    <>
      <button
        type="button"
        onClick={() => onOpen(model)}
        aria-haspopup="dialog"
        className="text-start text-base font-medium underline decoration-line decoration-2 underline-offset-6 hover:decoration-action"
      >
        <bdi>{model.name}</bdi>
      </button>
      <div className="mt-1.5 flex items-center gap-1">
        <code dir="ltr" className="min-w-0 break-all font-sans text-xs text-muted">
          {model.id}
        </code>
        <CopyButton value={model.id} />
      </div>
    </>
  );
}

function Context({ value, max, label }: { value: number | null; max: number; label?: string }) {
  return (
    <>
      <div className="flex justify-between gap-4">
        {label && <span className="text-muted">{label}</span>}
        <span className="tabular-nums">{formatNumber(value)}</span>
      </div>
      <div aria-hidden className="mt-2 h-1.5 rounded-full bg-page">
        <div
          className="h-full rounded-full bg-action"
          style={{ width: `${((value ?? 0) / max) * 100}%` }}
        />
      </div>
    </>
  );
}

type Option = [value: string, label: string];

function Select(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
}) {
  return (
    <select
      aria-label={props.label}
      value={props.value}
      onChange={(e) => props.onChange(e.target.value)}
      className="control w-full min-w-0"
    >
      {props.options.map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
