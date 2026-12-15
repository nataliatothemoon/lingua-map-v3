import { NextResponse } from "next/server";
import { enforceRateLimit, jsonError, parseImagePayload } from "@/lib/api";
import { getOpenAI, VISION_MODEL } from "@/lib/openai";
import {
  DISCLAIMER,
  FEATURE_MAPPINGS,
  KNOWLEDGE_PROMPT_BLOCK,
  SOURCE_ATTRIBUTIONS,
} from "@/lib/tcm/tongue-knowledge";
import type { TongueAnalysis, TongueFeatures } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function normalizeFeatures(raw: Partial<TongueFeatures> | undefined): TongueFeatures {
  return {
    bodyColor: String(raw?.bodyColor || "uncertain"),
    coating: {
      color: String(raw?.coating?.color || "uncertain"),
      thickness: String(raw?.coating?.thickness || "uncertain"),
      distribution: String(raw?.coating?.distribution || "uncertain"),
    },
    shape: Array.isArray(raw?.shape) ? raw!.shape.map(String) : [],
    moisture: String(raw?.moisture || "uncertain"),
    zones: {
      tip: String(raw?.zones?.tip || "not clearly assessable"),
      center: String(raw?.zones?.center || "not clearly assessable"),
      sides: String(raw?.zones?.sides || "not clearly assessable"),
      root: String(raw?.zones?.root || "not clearly assessable"),
    },
    notableSigns: Array.isArray(raw?.notableSigns) ? raw!.notableSigns.map(String) : [],
  };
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

  const imageDataUrl = parseImagePayload(body);
  if (!imageDataUrl) {
    return jsonError("Provide a valid imageDataUrl (data:image/...;base64,...)");
  }

  try {
    const openai = getOpenAI();
    const mappingHints = FEATURE_MAPPINGS.map(
      (m) => `- Signs: ${m.signs.join(", ")} → patterns: ${m.patterns.join("; ")} [${m.citations.join("; ")}]`,
    ).join("\n");

    const completion = await openai.chat.completions.create({
      model: VISION_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `${KNOWLEDGE_PROMPT_BLOCK}

Extract educational tongue features from the photo. Follow-up questions are generated in a later step, after the user's intake.
Return ONLY JSON:
{
  "features": {
    "bodyColor": string,
    "coating": { "color": string, "thickness": string, "distribution": string },
    "shape": string[],
    "moisture": string,
    "zones": { "tip": string, "center": string, "sides": string, "root": string },
    "notableSigns": string[]
  }
}

Rules:
- Describe only what is visible. Use "uncertain" or "not clearly assessable" rather than guessing.
- Note lighting or camera effects that could distort colour in notableSigns.
- Do not diagnose; extraction only.
- Sources for grounding: ${SOURCE_ATTRIBUTIONS.join(" | ")}
Feature mapping hints:
${mappingHints}
Disclaimer: ${DISCLAIMER}`,
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze this tongue photo for educational TCM-inspired feature extraction." },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
        },
      ],
      temperature: 0.3,
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw) as Partial<TongueAnalysis>;
    const analysis: TongueAnalysis = { features: normalizeFeatures(parsed.features) };

    return NextResponse.json(analysis);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tongue analysis failed";
    const status = message.includes("OPENAI_API_KEY") ? 500 : 502;
    return jsonError(message, status);
  }
}
