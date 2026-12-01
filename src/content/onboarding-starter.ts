// Starter questions, for a client who has a skill and an idea but no offer yet. Together with the main
// form they make the question bank that personal forms pick from (onboarding-forms.ts).
import { buildForm, screens, type Field, type Screen } from "./onboarding";

const field = (id: string): Field => {
  const f = screens.flatMap((s) => s.fields).find((x) => x.id === id);
  if (!f) throw new Error(`Unknown onboarding field: ${id}`);
  return f;
};
const fields = (...ids: string[]) => ids.map(field);

const t = (id: string, label: string, en: string, extra: Partial<Field> = {}): Field => ({
  id, type: "textarea", label, en, required: true, ...extra,
});

const tools = screens.find((s) => s.id === "tools")!;
const noNames = "دون أسماء أطفال، ودون تفاصيل صحية عنهم أو أي معلومة تكشف هويتهم.";

const starterScreens: Screen[] = [
  {
    id: "you", title: "أنتِ", en: "You",
    fields: [
      field("name"),
      t("email", "بريدكِ الإلكتروني", "Email", { type: "text" }),
      t("whatsapp", "رقم واتساب، مع رمز البلد", "WhatsApp number", { type: "text" }),
      t("country", "في أي بلد ومدينة تعيشين؟ (لنضبط توقيت المكالمات)", "Country and city (time zone)", { type: "text" }),
      t("ai_language", "بأي لغة تكتبين لـ ChatGPT عادةً؟", "Language she uses with ChatGPT", {
        type: "multi", other: true, options: ["الدارجة", "العربية الفصحى", "الفرنسية", "الإنجليزية", "لا أستعمله بعد"],
      }),
      t("work_language", "بأي لغة تفضّلين العمل والدروس؟", "Preferred working language", {
        type: "choice", options: ["الدارجة", "العربية الفصحى", "الفرنسية", "الإنجليزية"],
      }),
      { ...field("call_days"), group: undefined, label: "ما الأيام التي تناسبكِ للمكالمات؟" },
      { ...field("call_time"), group: undefined, label: "وما الوقت الأنسب، بتوقيت بلدكِ؟" },
      t("found_us", "كيف عرفتِني؟", "How she found us", { type: "text" }),
    ],
  },
  {
    id: "story", title: "مساركِ", en: "Background and method",
    fields: [
      t("today_work", "ما عملكِ اليوم، ومنذ متى؟", "Current work and since when"),
      t("training", "ما الذي درستِه، وما الشهادات التي حصلتِ عليها؟ وهل عندكِ ترخيص لممارسة مهنتكِ؟", "Training, certificates and licence to practise"),
      t("why_this", "لماذا اخترتِ المجال الذي تريدين التدريب فيه؟", "Why this field"),
      t("method", "ما الطريقة أو التقنيات التي تستعملينها؟ اشرحيها كما تشرحينها لصديقة.", "Her method, in plain words"),
      t("method_origin", "من أين جاءت هذه الطريقة؟ ما الذي تعلّمتِه، وما الذي طوّرتِه بنفسكِ؟", "Where the method comes from"),
    ],
  },
  {
    id: "people", title: "من تريدين مساعدتهم", en: "Who she wants to help",
    fields: [
      t("who_want", "من تريدين مساعدتهم؟ صفي شخصًا واحدًا تعرفينه.", "Who she wants to help", { hint: noNames }),
      t("their_problem", "ما المشكلة التي يشتكي منها؟ وبأي كلمات يقولها؟", "Their problem, in their words", { hint: noNames }),
      t("change", "ما الذي يتغيّر عنده بعد أن تساعديه؟", "What changes for them"),
      t("helped_count", "كم شخصًا ساعدتِ في هذا الموضوع، ولو مجانًا؟", "People helped so far, even for free", {
        type: "choice", options: ["لا أحد بعد", "1 إلى 3", "4 إلى 10", "أكثر من 10"],
      }),
      t("helped_story", "حدّثيني عن شخص ساعدتِه: أين كان، وماذا تغيّر؟", "One person she helped", { required: false, hint: noNames }),
      t("paid_before", "هل دفع لكِ أحد مقابل هذه المساعدة من قبل؟", "Has anyone paid her for this", {
        type: "choice", options: ["لا", "نعم، مرة أو مرتين", "نعم، عدة مرات"],
      }),
    ],
  },
  {
    id: "presence", title: "أين يجدكِ الناس", en: "Where people find her",
    fields: [
      ...fields("link_website", "link_instagram", "link_tiktok", "link_youtube", "link_facebook", "link_linkedin", "link_other"),
      t("followers", "كم متابعًا عندكِ في كل حساب اليوم؟", "Followers per account today (starting number)"),
      ...fields("main_channel", "post_freq"),
      t("posts", "ألصقي روابط آخر المنشورات أو الريلز، رابطًا في كل سطر.", "Links to recent posts", { required: false, hint: "لا ترسلي روابط تظهر فيها معلومات خاصة عن طفل." }),
      t("posts_result", "كم مشاهدة وتعليقًا ورسالة جاءت منها، تقريبًا؟", "Views, comments and messages (starting numbers)"),
      t("posts_about", "عمّ كنتِ تتحدثين فيها؟ ولماذا لم تصل إلى الناس في رأيكِ؟", "Topics, and why she thinks they got no reach", { hint: noNames }),
    ],
  },
  {
    id: "clarity", title: "أين أنتِ الآن", en: "Clarity today",
    fields: [
      t("unclear", "ما الأشياء غير الواضحة لكِ اليوم في مشروعكِ؟", "What is unclear today"),
      t("offer_idea", "إن كانت عندكِ فكرة عن الخدمة التي ستقدّمينها، فما هي؟", "Offer idea, if any", { required: false }),
      t("stopped", "ما الذي أوقفكِ حتى الآن؟", "What has stopped her so far"),
    ],
  },
  { ...tools, fields: tools.fields.filter((f) => f.id !== "tools_hosting") },
  {
    id: "goal", title: "إلى أين تريدين الوصول", en: "Where you want to go",
    fields: [
      t("vision", "إذا سار عملنا معًا بشكل جيد، ما الذي يتغيّر في عملكِ وحياتكِ؟", "If the work goes well, what is different"),
      t("number", "لو وضعتِ لذلك رقمًا وتاريخًا (عملاء، دخل، ساعات)، ماذا سيكونان؟", "The number and date she would put on it", {
        hint: "لا جواب خاطئ، وهذا ليس وعدًا.",
      }),
      field("goal_fear"),
    ],
  },
  {
    id: "together", title: "عملنا معًا", en: "Working together",
    fields: [
      field("hours"),
      t("tried", "ماذا جرّبتِ من قبل لبدء مشروعكِ (دورات، مدرّبون، طرق)؟ ولماذا لم ينجح معكِ في رأيكِ؟", "What she tried before and why it didn't work"),
      field("why_yes"),
      t("consent_record", "هل توافقين على تسجيل مكالماتنا، لأراجعها وأتابع تقدّمكِ؟", "Consent to record calls (private use)", {
        type: "choice", options: ["نعم", "لا"],
        hint: "التسجيل خاص ولا يُنشر. قد أستعمل أدوات ذكاء اصطناعي لتحويله إلى نص، ويبقى النص خاصًا أيضًا. يمكنكِ أن تطلبي إيقاف التسجيل في أي لحظة.",
      }),
      t("consent_proof", "إن أعجبني شيء قلتِه أو نتيجة حققتِها، هل يمكنني استعماله علنًا؟", "Public use of her words or results", {
        type: "choice", options: ["اسألني في كل مرة", "لا"],
        hint: "لن أنشر أي شيء قبل أن تريه وتوافقي عليه، ولن أنشر أي معلومة عن طفل. ويمكنكِ تغيير رأيكِ متى شئتِ.",
      }),
      field("anything"),
    ],
  },
];

export const starterForm = buildForm(starterScreens, {
  welcome: [
    "مرحبًا! هذه الأسئلة تساعدني على فهم مساركِ وفكرتكِ قبل جلستنا القادمة، لنبدأ من حيث أنتِ فعلًا.",
    "سؤال واحد في كل مرة. إجاباتكِ خاصة: أقرؤها أنا، بمساعدة أدوات ذكاء اصطناعي أستعملها في عملي، لأبني خطتكِ.",
    "من فضلكِ لا تكتبي أسماء أطفال ولا تفاصيل صحية عنهم.",
    "إجاباتكِ تُحفظ على هذا الجهاز وأنتِ تكتبين، فيمكنكِ التوقف والعودة لاحقًا من الرابط نفسه.",
  ],
  doneBody: "سأقرؤها بتمعّن قبل جلستنا القادمة. وفي الجلسة نكتب هدفكِ معًا.",
});
