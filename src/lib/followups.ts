import { PATTERN_IDS } from "@/lib/tcm/patterns";
import type { FollowUpQuestion, IntakeAnswers } from "@/lib/types";

export const NOT_SURE = "Not sure / doesn't apply";

/** Topics already covered by the base intake form. Follow-ups must never repeat them. */
export const INTAKE_TOPICS = ["cold-heat", "energy", "digestion", "sleep", "thirst", "stool", "urine"] as const;

/** Topics follow-ups may probe: things the intake does not ask about. */
export const FOLLOWUP_TOPICS = [
  "fluids-sweating",
  "appetite-cravings",
  "diet-temperature",
  "diet-flavour",
  "emotions-stress",
  "weather-sensitivity",
  "head-dizziness",
  "pain-pattern",
  "skin-hair",
  "phlegm-mucus",
  "mouth-taste",
  "palpitations-heart",
  "bloating-timing",
  "menstrual",
  "recovery-immunity",
] as const;

export type FollowUpTopic = (typeof FOLLOWUP_TOPICS)[number];

export const MIN_QUESTIONS = 3;
export const MAX_QUESTIONS = 5;

type Candidate = Omit<FollowUpQuestion, "id">;

/** Static fallbacks, each tied to the patterns it separates. Used only to top up. */
export const FALLBACK_QUESTIONS: Candidate[] = [
  {
    topic: "weather-sensitivity",
    question: "How do you react to wind, cold drafts or a change in weather?",
    why: "Frequent colds or sensitivity to wind can point to weak defensive Qi rather than plain Qi or Yang deficiency.",
    options: ["I catch colds easily", "I feel chilled but rarely get ill", "I run warm and dislike heat", "Weather rarely affects me", NOT_SURE],
    distinguishes: ["wei-qi-weakness", "yang-deficiency", "qi-deficiency"],
  },
  {
    topic: "emotions-stress",
    question: "Which best describes how stress shows up for you?",
    why: "Tension that comes and goes with emotions points to constrained Qi, while exhaustion and worry point to a depleted Spleen.",
    options: ["Tightness, sighing, irritability", "Overthinking and feeling drained", "Anxious with a racing mind at night", "Low mood and flat energy", NOT_SURE],
    distinguishes: ["qi-stagnation", "qi-deficiency", "yin-deficiency"],
  },
  {
    topic: "diet-temperature",
    question: "What do you usually reach for to drink or eat?",
    why: "Iced and raw foods tend to build Cold or Dampness, while hot, spicy foods tend to build Heat or dry out Yin.",
    options: ["Iced or cold drinks and raw food", "Warm drinks and cooked food", "Spicy, fried or rich food", "A mix with no pattern", NOT_SURE],
    distinguishes: ["cold", "dampness", "heat", "damp-heat"],
  },
  {
    topic: "fluids-sweating",
    question: "Do you notice sweating at night or with little effort?",
    why: "Night sweats lean toward Yin deficiency, while sweating with little effort leans toward Qi deficiency.",
    options: ["Night sweats or hot palms and soles", "Sweat easily with little effort", "Rarely sweat", "Normal sweating", NOT_SURE],
    distinguishes: ["yin-deficiency", "qi-deficiency", "wei-qi-weakness"],
  },
  {
    topic: "pain-pattern",
    question: "If you have aches, which describes them best?",
    why: "Fixed, sharp pain suggests Blood stasis, wandering pain suggests Wind, and dull, heavy aches suggest Dampness.",
    options: ["Fixed, sharp or stabbing", "Moves around", "Heavy, dull, worse in damp weather", "Better with warmth", "No notable aches"],
    distinguishes: ["blood-stasis", "wind", "dampness", "cold"],
  },
  {
    topic: "mouth-taste",
    question: "Is there a taste in your mouth, or do you feel thick mucus?",
    why: "A sticky or bitter taste and thick mucus help separate Damp-Heat and Phlegm from simple Dampness.",
    options: ["Sticky or sweet taste", "Bitter taste", "Thick phlegm in the throat", "Dry mouth with little saliva", "None of these"],
    distinguishes: ["damp-heat", "phlegm", "dampness", "yin-deficiency"],
  },
];

/** Intake topics the user has actually answered, as normalised topic ids. */
export function answeredIntakeTopics(intake: Partial<IntakeAnswers>): Set<string> {
  const map: [keyof IntakeAnswers, string][] = [
    ["coldHeat", "cold-heat"],
    ["energy", "energy"],
    ["digestion", "digestion"],
    ["sleep", "sleep"],
    ["thirst", "thirst"],
    ["stool", "stool"],
    ["urine", "urine"],
  ];
  const out = new Set<string>();
  for (const [key, topic] of map) if (intake[key]) out.add(topic);
  return out;
}

const norm = (t: string) => t.trim().toLowerCase();

/** Bucket loose model topics onto the intake topics so duplicates can be caught. */
const INTAKE_ALIASES: Record<string, string> = {
  sleep: "sleep",
  insomnia: "sleep",
  digestion: "digestion",
  appetite: "digestion",
  bloating: "digestion",
  "cold-heat": "cold-heat",
  coldheat: "cold-heat",
  "cold hands": "cold-heat",
  energy: "energy",
  fatigue: "energy",
  thirst: "thirst",
  stool: "stool",
  bowel: "stool",
  urine: "urine",
};

export function sanitizeQuestions(
  raw: unknown,
  intake: Partial<IntakeAnswers>,
): FollowUpQuestion[] {
  if (!Array.isArray(raw)) return [];
  const blocked = answeredIntakeTopics(intake);
  const seenTopics = new Set<string>();
  const out: FollowUpQuestion[] = [];

  for (const item of raw) {
    const q = item as Partial<FollowUpQuestion>;
    const topic = norm(String(q.topic || ""));
    const question = String(q.question || "").trim();
    const why = String(q.why || "").trim();
    if (!topic || !question || !why) continue;

    const aliased = INTAKE_ALIASES[topic];
    if (aliased && blocked.has(aliased)) continue;
    if ((INTAKE_TOPICS as readonly string[]).includes(topic) && blocked.has(topic)) continue;
    if (seenTopics.has(topic)) continue;

    const distinguishes = Array.isArray(q.distinguishes)
      ? [...new Set(q.distinguishes.map(String).filter((id) => PATTERN_IDS.includes(id)))]
      : [];
    if (distinguishes.length < 2) continue;

    const options = (Array.isArray(q.options) ? q.options.map((o) => String(o).trim()).filter(Boolean) : [])
      .filter((o) => norm(o) !== norm(NOT_SURE))
      .slice(0, 5);
    if (options.length < 2) continue;

    seenTopics.add(topic);
    out.push({
      id: `fu-${out.length + 1}-${topic.replace(/[^a-z0-9]+/g, "-")}`,
      topic,
      question,
      why,
      options: [...options, NOT_SURE],
      distinguishes,
    });
    if (out.length >= MAX_QUESTIONS) break;
  }
  return out;
}

/** Top the list up from static fallbacks so there are always at least MIN_QUESTIONS, never repeating intake or an existing topic. */
export function topUpWithFallbacks(
  questions: FollowUpQuestion[],
  intake: Partial<IntakeAnswers>,
  preferredPatterns: string[] = [],
): { questions: FollowUpQuestion[]; usedFallback: boolean } {
  if (questions.length >= MIN_QUESTIONS) return { questions, usedFallback: false };
  const blocked = answeredIntakeTopics(intake);
  const have = new Set(questions.map((q) => q.topic));
  const score = (c: Candidate) => c.distinguishes.filter((id) => preferredPatterns.includes(id)).length;
  const pool = FALLBACK_QUESTIONS.filter((c) => {
    const aliased = INTAKE_ALIASES[c.topic];
    return !have.has(c.topic) && !(aliased && blocked.has(aliased));
  }).sort((a, b) => score(b) - score(a));

  const out = [...questions];
  for (const c of pool) {
    if (out.length >= MIN_QUESTIONS) break;
    out.push({ ...c, id: `fu-${out.length + 1}-${c.topic}` });
  }
  return { questions: out, usedFallback: true };
}
