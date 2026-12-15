import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FALLBACK_QUESTIONS,
  MIN_QUESTIONS,
  NOT_SURE,
  sanitizeQuestions,
  topUpWithFallbacks,
} from "../src/lib/followups";
import { PATTERN_IDS } from "../src/lib/tcm/patterns";
import type { IntakeAnswers } from "../src/lib/types";

const intake: IntakeAnswers = {
  ageRange: "35–44",
  sex: "Female",
  primaryConcerns: ["Low energy"],
  coldHeat: "Neutral",
  energy: "Often depleted",
  digestion: "Bloating / heaviness",
  sleep: "Mostly restorative",
  thirst: "Normal thirst",
  stool: "Normal",
  urine: "Normal",
};

const good = {
  topic: "weather-sensitivity",
  question: "How do you react to cold drafts?",
  why: "Your pale body suggests Qi is low.",
  options: ["Catch colds easily", "Feel chilled", "Run warm"],
  distinguishes: ["wei-qi-weakness", "qi-deficiency"],
};

test("drops questions whose topic the intake already covered", () => {
  const out = sanitizeQuestions([{ ...good, topic: "sleep" }, { ...good, topic: "digestion" }, good], intake);
  assert.deepEqual(out.map((q) => q.topic), ["weather-sensitivity"]);
});

test("requires two valid pattern ids and drops unknown ids", () => {
  const out = sanitizeQuestions(
    [
      { ...good, topic: "mouth-taste", distinguishes: ["qi-deficiency"] },
      { ...good, topic: "pain-pattern", distinguishes: ["qi-deficiency", "not-a-pattern"] },
      { ...good, topic: "menstrual", distinguishes: ["blood-stasis", "qi-stagnation", "bogus"] },
    ],
    intake,
  );
  assert.equal(out.length, 1);
  assert.deepEqual(out[0].distinguishes, ["blood-stasis", "qi-stagnation"]);
});

test("adds a single trailing Not sure option and de-duplicates topics", () => {
  const out = sanitizeQuestions([{ ...good, options: ["A", "B", NOT_SURE] }, good], intake);
  assert.equal(out.length, 1);
  assert.equal(out[0].options.at(-1), NOT_SURE);
  assert.equal(out[0].options.filter((o) => o === NOT_SURE).length, 1);
});

test("tops up from fallbacks without repeating topics, and fallback ids are real patterns", () => {
  const have = sanitizeQuestions([good], intake);
  const { questions, usedFallback } = topUpWithFallbacks(have, intake, ["cold", "dampness"]);
  assert.ok(usedFallback);
  assert.ok(questions.length >= MIN_QUESTIONS);
  assert.equal(new Set(questions.map((q) => q.topic)).size, questions.length);
  for (const f of FALLBACK_QUESTIONS) {
    assert.ok(f.distinguishes.length >= 2);
    assert.ok(f.distinguishes.every((id) => PATTERN_IDS.includes(id)), f.topic);
  }
});

test("no top-up when enough questions", () => {
  const three = sanitizeQuestions(
    ["weather-sensitivity", "mouth-taste", "pain-pattern"].map((topic) => ({ ...good, topic })),
    intake,
  );
  assert.equal(topUpWithFallbacks(three, intake).usedFallback, false);
});
