import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import type { Capability, FreeModel, ModelsResult, QuotaResult } from "./types";

// Mirrors ../check_openrouter_free.py. Keep isFreeModel in step with it.
const BASE_URL = "https://openrouter.ai/api/v1";
const TIMEOUT_MS = 20_000;

type RawModel = {
  id?: string;
  name?: string;
  description?: string;
  created?: number;
  context_length?: number | null;
  architecture?: { input_modalities?: string[] | null } | null;
  pricing?: { prompt?: unknown; completion?: unknown } | null;
  top_provider?: {
    context_length?: number | null;
    max_completion_tokens?: number | null;
  } | null;
  supported_parameters?: string[] | null;
};

type RawKey = {
  free_model_daily_requests?: {
    used?: unknown;
    limit?: unknown;
    remaining?: unknown;
  } | null;
  is_free_tier?: unknown;
};

class HttpError extends Error {
  constructor(readonly status: number) {
    super(`OpenRouter responded with HTTP ${status}`);
  }
}

async function fetchJson<T>(path: string, apiKey?: string): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new HttpError(res.status);
  return res.json();
}

function isZero(value: unknown): boolean {
  // A missing or blank price is unknown, not free.
  if (typeof value === "string") return value.trim() !== "" && Number(value) === 0;
  return value === 0;
}

function isFreeModel(model: RawModel): boolean {
  const id = model.id ?? "";
  return (
    isZero(model.pricing?.prompt) &&
    isZero(model.pricing?.completion) &&
    (id.endsWith(":free") || id === "openrouter/free")
  );
}

const CAPABILITIES: Capability[] = ["tools", "reasoning", "structured_outputs"];

function toFreeModel(raw: RawModel): FreeModel {
  const id = raw.id ?? "";
  const providerId = id.split("/")[0].replace(/^~/, "");
  const fullName = (raw.name ?? id).replace(/\s*\(free\)\s*$/i, "").trim();
  const [, prefix, rest] = fullName.match(/^([^:]+):\s+(.+)$/) ?? [];
  const params = raw.supported_parameters ?? [];

  return {
    id,
    name: rest ?? fullName,
    providerId,
    provider: prefix ?? (providerId === "openrouter" ? "OpenRouter" : providerId),
    description: raw.description ?? "",
    contextLength: raw.context_length || raw.top_provider?.context_length || null,
    maxOutput: raw.top_provider?.max_completion_tokens || null,
    inputs: raw.architecture?.input_modalities ?? [],
    capabilities: CAPABILITIES.filter((c) => params.includes(c)),
    created: raw.created ?? null,
  };
}

const statusOf = (error: unknown) => (error instanceof HttpError ? error.status : null);

export const getFreeModels = cache(async (): Promise<ModelsResult> => {
  await connection();
  try {
    // The model list is public, so a bad key never hides it.
    const { data = [] } = await fetchJson<{ data?: RawModel[] }>("/models");
    return {
      ok: true,
      models: data.filter(isFreeModel).map(toFreeModel),
      total: data.length,
      fetchedAt: Date.now(),
    };
  } catch (error) {
    console.error("Loading models failed:", error);
    return { ok: false, status: statusOf(error) };
  }
});

const numberOrNull = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

export async function getQuota(): Promise<QuotaResult> {
  // Read the key per request, so a build without one does not freeze the notice in.
  await connection();
  const apiKey = (process.env.OPENROUTER_API_KEY ?? "").trim();
  if (!apiKey) return { ok: false, reason: "missing-key", status: null };

  try {
    const payload = await fetchJson<RawKey & { data?: RawKey }>("/key", apiKey);
    const key = payload.data ?? payload;
    const daily = key.free_model_daily_requests;
    return {
      ok: true,
      quota: {
        used: numberOrNull(daily?.used),
        limit: numberOrNull(daily?.limit),
        remaining: numberOrNull(daily?.remaining),
        isFreeTier: typeof key.is_free_tier === "boolean" ? key.is_free_tier : null,
      },
    };
  } catch (error) {
    console.error("Loading quota failed:", error);
    const status = statusOf(error);
    const invalid = status === 401 || status === 403;
    return { ok: false, reason: invalid ? "invalid-key" : "unavailable", status };
  }
}
