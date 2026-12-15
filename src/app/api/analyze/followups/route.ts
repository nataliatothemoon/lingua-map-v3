import { NextResponse } from "next/server";
import { enforceRateLimit, jsonError } from "@/lib/api";
import {
  FOLLOWUP_TOPICS,
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  sanitizeQuestions,
  topUpWithFallbacks,
} from "@/lib/followups";
import { arr, enm, obj, str, structuredCall } from "@/lib/report/structured";
import { PATTERN_IDS, PATTERNS } from "@/lib/tcm/patterns";
import { DISCLAIMER, KNOWLEDGE_PROMPT_BLOCK } from "@/lib/tcm/tongue-knowledge";
import type { FollowUpResponse, IntakeAnswers, TongueFeatures } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = obj({
  candidatePatterns: arr(enm(PATTERN_IDS), "The 2 to 4 catalog patterns the tongue and intake currently point to"),
  questions: arr(
    obj({
      topic: enm(FOLLOWUP_TOPICS),
      question: str("One plain-language question, no jargon, answerable by choosing one option"),
      why: str("One sentence quoting the user's own tongue sign or intake answer, then saying what the question helps tell apart"),
      options: arr(str("Short, mutually exclusive answer"), "3 to 5 options"),
      distinguishes: arr(enm(PATTERN_IDS), "Two or more candidate patterns that different answers would separate"),
    }),
    `${MIN_QUESTIONS} to ${MAX_QUESTIONS} questions`,
  ),
});

function buildSystem() {
  const catalog = PATTERNS.map(
    (p) =>
      `- ${p.id}: ${p.name}. Tongue: ${p.tongueSigns.join("; ")}. Signs: ${p.associatedSigns.join("; ")}.`,
  ).join("\n");

  return `${KNOWLEDGE_PROMPT_BLOCK}

You write the follow-up questions of a TCM inquiry (wen). You already have the tongue features and the user's completed intake. Your questions exist to separate the leading candidate patterns from each other.

Process:
1. Choose 2 to 4 candidate patterns from the catalog that the tongue AND the intake currently point to.
2. Find where those candidates overlap, and write ${MIN_QUESTIONS} to ${MAX_QUESTIONS} questions whose answers would separate them.

Hard rules:
- The intake already covered: cold/heat tendency, energy, digestion, sleep, thirst, stool, urine, age, sex, and primary concerns. NEVER ask about those topics again, even reworded.
- Each question uses a different topic from the allowed list, and probes something the intake did not.
- "why" must quote or paraphrase this user's own tongue sign or intake answer, then say what the question clarifies. No generic reasons.
- 3 to 5 short, mutually exclusive options. Do not add a "not sure" option; it is added for you.
- Each question lists the candidate pattern ids it distinguishes (2 or more).
- Ask the "menstrual" topic only if the user's sex is not Male.
- Do not diagnose, name diseases, or give advice. Plain language, one question each.
- If a primary concern is Skin concerns, Stress / mood, or Menstrual / hormonal, prefer topics near it.

Pattern catalog:
${catalog}

Disclaimer: ${DISCLAIMER}`;
}

export async function POST(request: Request) {
  const limited = enforceRateLimit(request);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body");
  }

  const payload = body as { features?: TongueFeatures; intake?: Partial<IntakeAnswers> };
  if (!payload.features || !payload.intake) {
    return jsonError("features and intake are required");
  }
  const { features, intake } = payload;

  let candidatePatterns: string[] = [];
  let questions = [] as ReturnType<typeof sanitizeQuestions>;

  try {
    const raw = await structuredCall<{ candidatePatterns?: string[]; questions?: unknown }>({
      name: "followup_questions",
      schema,
      system: buildSystem(),
      user: JSON.stringify({ tongueFeatures: features, intake }),
      maxTokens: 1800,
      temperature: 0.4,
    });
    candidatePatterns = (raw.candidatePatterns || []).filter((id) => PATTERN_IDS.includes(id)).slice(0, 4);
    questions = sanitizeQuestions(raw.questions, intake);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("OPENAI_API_KEY")) return jsonError(message, 500);
    // Fall through: static fallbacks keep the flow moving if the model call fails.
  }

  const { questions: finalQuestions, usedFallback } = topUpWithFallbacks(questions, intake, candidatePatterns);
  const response: FollowUpResponse = {
    candidatePatterns,
    followUpQuestions: finalQuestions.slice(0, MAX_QUESTIONS),
    usedFallback,
  };
  return NextResponse.json(response);
}
