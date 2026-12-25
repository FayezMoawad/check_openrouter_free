export type FreeModel = {
  id: string;
  name: string;
  providerId: string;
  provider: string;
  description: string;
  contextLength: number | null;
  maxOutput: number | null;
  inputs: string[];
  capabilities: Capability[];
  /** Unix seconds */
  created: number | null;
};

export type Capability = "tools" | "reasoning" | "structured_outputs";

export type ModelsResult =
  | { ok: true; models: FreeModel[]; total: number; fetchedAt: number }
  | { ok: false; status: number | null };

export type Quota = {
  used: number | null;
  limit: number | null;
  remaining: number | null;
  isFreeTier: boolean | null;
};

export type QuotaResult =
  | { ok: true; quota: Quota }
  | { ok: false; reason: "missing-key" | "invalid-key" | "unavailable"; status: number | null };
