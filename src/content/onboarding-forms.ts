// Personal onboarding forms: each client is asked only what is still missing after the sales call.
import { buildForm, mainForm, type Field, type Form, type Screen } from "./onboarding";
import { starterForm } from "./onboarding-starter";

/** A question written for one client, on top of the ones picked from the bank. */
export interface OwnQuestion {
  id: string;
  label: string;
  en: string;
}

const bank = new Map<string, Field>([...starterForm.allFields, ...mainForm.allFields].map((f) => [f.id, f]));

/** Returns null when a question id is unknown or repeated, so a typo never shows a wrong form. */
export function personalForm(ids: string[], own: OwnQuestion[] = []): Form | null {
  const picked = ids.map((id) => bank.get(id));
  const all = [...ids, ...own.map((o) => o.id)];
  if (!all.length || picked.some((f) => !f) || new Set(all).size !== all.length || own.some((o) => bank.has(o.id))) return null;
  const screen: Screen = {
    id: "personal",
    title: "أسئلة البداية",
    en: "Missing information",
    fields: [
      ...(picked as Field[]),
      ...own.map((o): Field => ({ id: o.id, type: "textarea", label: o.label, en: o.en, required: true })),
    ],
  };
  return buildForm([screen], {
    welcome: [
      "مرحبًا! بقيت بعض المعلومات التي أحتاجها لأكمل ملفكِ.",
      "إجاباتكِ خاصة: أقرؤها أنا، بمساعدة أدوات ذكاء اصطناعي أستعملها في عملي.",
    ],
    doneBody: "سأقرؤها قبل جلستنا القادمة.",
  });
}

export const standardForm = mainForm;
