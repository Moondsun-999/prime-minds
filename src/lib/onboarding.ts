// Server-side helpers for the client onboarding form: private links, answer cleaning, and the
// Markdown file the answers are saved as (clients/<slug>/intake/ in the ops repo).
import type { Form } from "@/content/onboarding";
import { personalForm, standardForm, type OwnQuestion } from "@/content/onboarding-forms";

export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue>;

const MAX_TEXT = 4000;
const OTHER_SUFFIX = "__other";

const CODE = /^[A-Za-z0-9_-]{16,64}$/;
const SLUG = /^[a-z0-9-]{1,40}$/;

/**
 * ONBOARDING_CODES maps private link codes to client folder slugs for the standard form: "code1:kawtar,code2:nachwa".
 * Any variable named ONBOARDING_FORM_<NAME> holds one personal form, as JSON:
 * {"code":"…","slug":"…","fields":["name","email"],"own":[{"id":"…","label":"…","en":"…"}]}
 * Codes are long random strings; the page 404s for anything not listed.
 */
export function clientForCode(code: string): { slug: string; form: Form } | null {
  if (!CODE.test(code)) return null;
  for (const pair of (process.env.ONBOARDING_CODES ?? "").split(",")) {
    const [c, slug] = pair.split(":").map((s) => s.trim());
    if (c && slug && c === code && SLUG.test(slug)) return { slug, form: standardForm };
  }
  for (const [name, raw] of Object.entries(process.env)) {
    if (!name.startsWith("ONBOARDING_FORM_") || !raw) continue;
    try {
      const f = JSON.parse(raw) as { code?: unknown; slug?: unknown; fields?: unknown; own?: unknown };
      if (f.code !== code || typeof f.slug !== "string" || !SLUG.test(f.slug)) continue;
      const ids = Array.isArray(f.fields) ? f.fields.filter((x): x is string => typeof x === "string") : [];
      const own = (Array.isArray(f.own) ? f.own : []) as OwnQuestion[];
      if (own.some((o) => !/^[a-z0-9_]{1,40}$/.test(o?.id ?? "") || !o.label || !o.en)) return null;
      const form = personalForm(ids, own);
      return form && { slug: f.slug, form };
    } catch {
      /* a broken variable never opens a form */
    }
  }
  return null;
}

/** Keeps only known fields, trims and caps text, and drops options that aren't on the list. */
export function cleanAnswers(input: unknown, form: Form): Answers {
  const out: Answers = {};
  if (!input || typeof input !== "object") return out;
  const src = input as Record<string, unknown>;
  for (const f of form.allFields) {
    const v = src[f.id];
    if (f.type === "multi") {
      if (Array.isArray(v)) {
        const picked = v.filter((x): x is string => typeof x === "string" && (f.options ?? []).includes(x));
        if (picked.length) out[f.id] = picked;
      }
      const other = src[f.id + OTHER_SUFFIX];
      if (f.other && typeof other === "string" && other.trim()) out[f.id + OTHER_SUFFIX] = other.trim().slice(0, MAX_TEXT);
    } else if (f.type === "choice") {
      if (typeof v === "string" && (f.options ?? []).includes(v)) out[f.id] = v;
    } else if (typeof v === "string" && v.trim()) {
      out[f.id] = v.trim().slice(0, MAX_TEXT);
    } else if (typeof v === "number" && Number.isFinite(v)) {
      out[f.id] = String(v);
    }
  }
  return out;
}

/** Ids of required questions that have no answer. */
export function missingRequired(a: Answers, form: Form): string[] {
  return form.allFields
    .filter((f) => f.required)
    .filter((f) => {
      const v = a[f.id];
      const hasOther = typeof a[f.id + OTHER_SUFFIX] === "string";
      return !(Array.isArray(v) ? v.length > 0 : Boolean(v)) && !hasOther;
    })
    .map((f) => f.id);
}

function fmt(v: AnswerValue | undefined, other?: AnswerValue): string {
  const parts: string[] = [];
  if (Array.isArray(v)) parts.push(...v);
  else if (v) parts.push(v);
  if (typeof other === "string") parts.push(`غير ذلك: ${other}`);
  if (!parts.length) return "_(no answer)_";
  const text = parts.join(Array.isArray(v) ? ", " : "\n");
  return text
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}

export function toMarkdown(slug: string, a: Answers, submittedAt: string, form: Form): string {
  const lines: string[] = [
    `# ${slug} — onboarding answers`,
    "",
    `- Submitted: ${submittedAt}`,
    `- Source: khalk.co onboarding form (Arabic), ${form === standardForm ? "standard" : "personal"}. Questions: \`specs/onboarding-form.md\`.`,
    "- Client data: internal only, never in anything shared.",
    "",
  ];
  for (const s of form.screens) {
    lines.push(`## ${s.en}`, "");
    for (const f of s.fields) {
      lines.push(`**${f.en}** · ${f.label}`, "", fmt(a[f.id], a[f.id + OTHER_SUFFIX]), "");
    }
  }
  return lines.join("\n");
}

export const otherKey = (id: string) => id + OTHER_SUFFIX;
