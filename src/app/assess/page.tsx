"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { FollowUpForm, areFollowUpsComplete } from "@/components/FollowUpForm";
import { IntakeForm, isIntakeComplete } from "@/components/IntakeForm";
import { TongueCapture } from "@/components/TongueCapture";
import { Container } from "@/components/ui/container";
import { Label } from "@/components/ui/label";
import { apiUrl } from "@/lib/base-path";
import { cn } from "@/lib/cn";
import { compressImageToDataUrl, emptySession, saveSession } from "@/lib/session";
import type {
  FollowUpQuestion,
  FollowUpResponse,
  IntakeAnswers,
  QualityResult,
  TongueAnalysis,
} from "@/lib/types";

type Step = "capture" | "intake" | "followups" | "synthesizing";

const STEPS: { id: Exclude<Step, "synthesizing">; label: string }[] = [
  { id: "capture", label: "Look" },
  { id: "intake", label: "Intake" },
  { id: "followups", label: "Follow-ups" },
];

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Request failed");
  return json as T;
}

export default function AssessPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("capture");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState<QualityResult | null>(null);
  const [analysis, setAnalysis] = useState<TongueAnalysis | null>(null);
  const [followUps, setFollowUps] = useState<FollowUpQuestion[]>([]);
  const [intake, setIntake] = useState<Partial<IntakeAnswers>>({
    sex: "Prefer not to say",
    primaryConcerns: [],
  });
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const followUpsReady = useMemo(
    () => followUps.length > 0 && areFollowUpsComplete(followUps, followUpAnswers),
    [followUps, followUpAnswers],
  );

  async function handleCaptured(rawDataUrl: string) {
    setError(null);
    setBusy(true);
    setQuality(null);
    try {
      const compressed = await compressImageToDataUrl(rawDataUrl);
      setImageDataUrl(compressed);

      const qualityResult = await postJson<QualityResult>("/api/analyze/quality", { imageDataUrl: compressed });
      setQuality(qualityResult);
      if (!qualityResult.clear) return;

      setAnalysis(await postJson<TongueAnalysis>("/api/analyze/tongue", { imageDataUrl: compressed }));
      setFollowUps([]);
      setFollowUpAnswers({});
      setStep("intake");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function loadFollowUps() {
    if (!analysis || !isIntakeComplete(intake)) return;
    setError(null);
    setBusy(true);
    try {
      const res = await postJson<FollowUpResponse>("/api/analyze/followups", {
        features: analysis.features,
        intake,
      });
      setFollowUps(res.followUpQuestions);
      setFollowUpAnswers({});
      setStep("followups");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not prepare your follow-up questions");
    } finally {
      setBusy(false);
    }
  }

  async function runDiagnosis() {
    if (!imageDataUrl || !analysis || !isIntakeComplete(intake)) return;
    setError(null);
    setBusy(true);
    setStep("synthesizing");
    try {
      const report = await postJson<NonNullable<ReturnType<typeof emptySession>["report"]>>("/api/analyze/diagnose", {
        features: analysis.features,
        intake,
        followUpAnswers,
        followUpQuestions: followUps,
      });

      saveSession({
        ...emptySession(imageDataUrl),
        quality,
        analysis,
        followUpQuestions: followUps,
        intake,
        followUpAnswers,
        report,
      });
      router.push("/results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Diagnosis failed");
      setStep("followups");
      setBusy(false);
    }
  }

  const activeIndex = STEPS.findIndex((s) => s.id === step);
  const panel = "space-y-6 border hairline bg-ink-900 p-5 sm:p-8";
  const ghostBtn =
    "text-label border border-ivory-50/25 px-5 py-3 text-ivory-100 transition-colors duration-300 hover:border-ivory-50/60 hover:bg-ivory-50/5 disabled:opacity-50";
  const solidBtn =
    "text-label border border-ivory-50 bg-ivory-50 px-5 py-3 text-ink-950 transition-colors duration-300 hover:border-sage-300 hover:bg-sage-300 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <main id="main" className="relative isolate pb-24 pt-28 sm:pt-32">
      <div aria-hidden className="guides pointer-events-none absolute inset-0 -z-10 opacity-40" />
      <Container className="max-w-4xl space-y-8">
        <header>
          <ol className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s.id} className="flex items-center gap-4">
                <Label
                  className={cn(
                    i === activeIndex || step === "synthesizing" ? "text-sage-300" : "text-ivory-500",
                  )}
                >
                  {String(i + 1).padStart(2, "0")} · {s.label}
                </Label>
                {i < STEPS.length - 1 && <span aria-hidden className="h-px w-8 bg-ivory-50/20" />}
              </li>
            ))}
          </ol>
          <h1 className="text-display mt-6 text-[clamp(2rem,4.6vw,3.5rem)] text-ivory-50">
            {step === "capture" && "Capture your tongue"}
            {step === "intake" && "A short intake"}
            {step === "followups" && "A few questions, chosen for you"}
            {step === "synthesizing" && "Building your report"}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ivory-300">
            {step === "capture" && "Use the guided camera, or upload an existing photo."}
            {step === "intake" && "The basics a TCM practitioner asks about alongside tongue inspection (问)."}
            {step === "followups" &&
              "Based on your photo and intake, these questions help tell apart the patterns that look most alike. We skip anything you have already told us."}
            {step === "synthesizing" && "Combining tongue features with your answers…"}
          </p>
        </header>

        <DisclaimerBanner compact />

        {error && (
          <div role="alert" className="border border-clay-400/40 bg-clay-400/10 px-4 py-3 text-sm text-ivory-100">
            {error}
          </div>
        )}

        {step === "capture" && <TongueCapture onCaptured={handleCaptured} quality={quality} busy={busy} />}

        {step === "intake" && (
          <div className={panel}>
            <IntakeForm value={intake} onChange={setIntake} />
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setStep("capture")} className={ghostBtn}>
                Recapture
              </button>
              <button
                type="button"
                disabled={!isIntakeComplete(intake) || busy}
                onClick={loadFollowUps}
                className={solidBtn}
              >
                {busy ? "Preparing your questions…" : "Continue to follow-ups"}
              </button>
            </div>
          </div>
        )}

        {step === "followups" && (
          <div className={panel}>
            <FollowUpForm questions={followUps} answers={followUpAnswers} onChange={setFollowUpAnswers} />
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setStep("intake")} className={ghostBtn}>
                Back
              </button>
              <button type="button" disabled={!followUpsReady || busy} onClick={runDiagnosis} className={solidBtn}>
                Generate report
              </button>
            </div>
          </div>
        )}

        {step === "synthesizing" && (
          <div className={cn(panel, "p-10 text-center")}>
            <div className="mx-auto size-10 animate-spin rounded-full border border-ivory-50/20 border-t-sage-300 [animation-duration:1.4s]" />
            <p className="mt-4 text-sm text-ivory-300">
              Writing your detailed report: first the overall picture, then a deep dive into each pattern.
            </p>
            <p className="text-label mt-3 text-ivory-500">This usually takes 30 to 60 seconds</p>
          </div>
        )}
      </Container>
    </main>
  );
}
