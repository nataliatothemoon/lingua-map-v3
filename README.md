# Lingua Map v3 — tongue analysis, made simple

An ETERNA build. In traditional Chinese medicine the tongue is viewed as a map of the body's organs, and reading it is one of the key steps of TCM diagnosis. Lingua Map guides you through a photo, a short intake and a few tailored follow-up questions, then writes an educational report.

**Not medical advice.** Output is educational, TCM-inspired information only and does not replace licensed medical or TCM care.

This is a copy of the [lingua-map-v2](https://github.com/nataliatothemoon/lingua-map-v2) architecture with a new landing page, ETERNA visual identity, and a new follow-up question step. v2 is untouched.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS 4
- OpenAI (`gpt-4o` by default) from server API routes
- Session state in `sessionStorage`. Photos are not stored.
- Fonts: Newsreader, Geist, Geist Mono. Design tokens are mirrored from `eterna-tech-site` in `src/app/globals.css`.

## Flow

1. `/` landing
2. `/assess`: capture, quality gate, feature extraction, intake, **tailored follow-ups**, report generation
3. `/results`: long-form report

API routes (all `POST`, rate-limited ~10/min/IP):

| Route | Purpose |
| --- | --- |
| `/api/analyze/quality` | Photo quality gate |
| `/api/analyze/tongue` | Extracts tongue features only |
| `/api/analyze/followups` | **New.** Takes features + intake, picks candidate patterns, returns 3 to 5 questions that tell them apart, never repeating intake topics |
| `/api/analyze/diagnose` | Two-stage report synthesis |

## Follow-up questions (what changed from v2)

v2 generated follow-ups from the photo alone, before the intake, so they repeated intake topics and had generic reasons. v3 generates them after the intake. Each question has a `topic` outside the intake, a `distinguishes` list of pattern ids, and a `why` that quotes the user's own sign or answer. `src/lib/followups.ts` validates the model output (drops repeats, requires 2+ valid pattern ids, adds a "Not sure" option) and tops up from curated fallbacks. Run `npm test`.

## Run locally

```bash
cp .env.example .env.local   # set OPENAI_API_KEY
npm install
npm run dev
```

Open http://localhost:3000/lingua-map (the root redirects there). Camera needs HTTPS or localhost.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | yes | Server-side OpenAI key. Never commit it. |
| `OPENAI_VISION_MODEL` | no | Model override, default `gpt-4o` |
| `NEXT_PUBLIC_BASE_PATH` | no | Mount path, default `/lingua-map`. `none` serves from the root. |
| `NEXT_PUBLIC_ETERNA_URL` | no | Target of the ETERNA wordmark, default `https://eternalabs.tech` |

All client `fetch` calls use `apiUrl()` (`src/lib/base-path.ts`), because Next does not prefix `fetch` with the base path.

## Docs

- `docs/features/lingua-map-v3.md`: feature requirement document
- `docs/integration/eterna-rewrite.md`: mounting under the ETERNA domain
- `docs/features/tcm-tongue-diagnostics.md`, `docs/features/detailed-educational-report.md`, `docs/reference/*`: carried over from v2
