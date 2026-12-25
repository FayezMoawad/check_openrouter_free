import type { Capability } from "./types";

export const UNKNOWN = "غير متاح";

export const formatNumber = (n: number | null) =>
  n === null ? UNKNOWN : n.toLocaleString("en-US");

const INPUT_LABELS: Record<string, string> = {
  text: "نص",
  image: "صورة",
  audio: "صوت",
  video: "فيديو",
  file: "ملف",
};
export const inputLabel = (input: string) => INPUT_LABELS[input] ?? input;

export const CAPABILITY_LABELS: Record<Capability, string> = {
  tools: "أدوات",
  reasoning: "استدلال",
  structured_outputs: "مخرجات منظمة",
};

const plural = new Intl.PluralRules("ar");

export function countModels(n: number): string {
  switch (plural.select(n)) {
    case "zero":
      return "لا نماذج";
    case "one":
      return "نموذج واحد";
    case "two":
      return "نموذجان";
    case "few":
      return `${n} نماذج`;
    case "many":
      return `${n} نموذجًا`;
    default:
      return `${n} نموذج`;
  }
}
