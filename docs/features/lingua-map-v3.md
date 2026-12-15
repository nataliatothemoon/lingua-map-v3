# Lingua Map v3 — Feature Requirement Document

Status: APPROVED (implementation started 2026-12-15). Design reference: `cursor/eterna-homepage-v1` branch of `nataliatothemoon/eterna-tech-site`.

## Feature Name

Lingua Map v3: Tongue Analysis, Made Simple (flagship build on the eterna tech website)

## Goal

- Ship Lingua Map as a polished, public-facing flagship product of eterna tech, in a NEW repo. v2 (`nataliatothemoon/lingua-map-v2`, https://lingua-map-v2.vercel.app) stays untouched and running.
- Problem solved: v2 is a working MVP, but its landing page is generic, its follow-up questions are weakly personalised (see Data Requirements), and its look (pale teal, Fraunces/DM Sans) does not match the eterna brand.
- v3 keeps v2's architecture and proven report pipeline, and changes four things:
  1. a clear landing page,
  2. better follow-up questions,
  3. eterna visual identity,
  4. a navigable place inside the eterna site.

## User Story

- As a curious visitor to the eterna tech site, I want to understand what tongue analysis is and try it in a couple of minutes, so that I get an educational TCM-style reading of my tongue and tailored next steps.
- As Natalia, I want Lingua Map to appear as a flagship build on eterna with a consistent brand, so that the site shows a coherent product portfolio.

## Functional Requirements

### FR-1 Landing page (`/`)

- Hero headline: "Tongue analysis, made simple."
- Hero subcopy (polished): "In traditional Chinese medicine, the tongue is viewed as a map of the organs of the body. Reading it is one of the key steps of the TCM diagnostic process. Lingua Map brings that practice to your phone: take a photo, answer a few smart questions, and get a clear, educational report."
- Primary CTA "Start tongue analysis" links to `/assess`. Secondary CTA "How it works" scrolls to the next section.
- Sections, in order:
  1. What it does (3 steps: capture, questions, report).
  2. The tongue map: static or interactive zone diagram (tip = Heart/Lung, center = Spleen/Stomach, sides = Liver/Gallbladder, root = Kidney/Bladder).
  3. What you get (sample report excerpt).
  4. How to photograph.
  5. Privacy: photos are processed per request and not stored.
  6. Disclaimer and knowledge sources (carried over from v2).
- The page works with no JS beyond Next defaults and is responsive from 360px up.

### FR-2 Assessment flow (parity with v2)

- Guided camera capture with a tongue outline, plus upload fallback.
- Quality gate (`/api/analyze/quality`), then feature extraction (`/api/analyze/tongue`).
- Intake form, follow-up questions, two-stage synthesis (`/api/analyze/diagnose`), then the long-form report at `/results`.
- Rate limit of about 10 requests/min/IP is retained.
- Session state stays in `sessionStorage`.

### FR-3 Improved follow-up questions

Findings on v2 (to be fixed):
- v2 generates follow-ups inside `/api/analyze/tongue`, from the image alone, before the user has answered the intake.
- The model therefore cannot see the intake answers. Typical symptoms are asked twice (intake has sleep, digestion, cold/heat, thirst, stool, urine; follow-ups repeat "sleep", "digestion", "cold/heat" by name as fallbacks).
- Options are free-form and `why` text is often generic.
- Questions are not tied to the pattern candidates they would separate.

v3 requirements:
- Split into two steps. Step A: `/api/analyze/tongue` extracts features only. Step B: a NEW `/api/analyze/followups` takes `{features, intake}` and returns the questions.
- Order the UI as capture, intake, follow-ups (unchanged for the user).
- Step B asks the model to first list the 2 to 4 leading candidate patterns from the curated catalog (`src/lib/tcm/patterns.ts`), then ask 3 to 5 questions that DISCRIMINATE between those candidates.
- Each question carries `distinguishes: [patternIdA, patternIdB]`, and `why` is a plain-language sentence referencing the user's own tongue sign or intake answer (e.g. "Your tongue has scalloped edges and you reported bloating after meals...").
- Hard rules:
  - Never repeat a topic already answered in intake.
  - Never ask about symptoms the user already gave.
  - Each question has 3 to 5 mutually exclusive options plus "Not sure / doesn't apply".
  - No leading or diagnostic language.
- Keep the v2 static fallback questions, but filter out any fallback whose topic was covered in intake.
- The report's synthesis receives the `distinguishes` metadata so answers are weighed against the candidate patterns.
- Validation: schema-checked output (reuse `structuredCall` in `lib/report/structured.ts`), dedupe by topic, cap at 5.

### FR-4 eterna visual identity

- Replace the v2 palette and typography with the eterna hero's design tokens: background, gradient/glow treatment, accent color, display font, body font, button style, corner radius, and card style.
- Tokens live in one place (CSS variables in `globals.css`, Tailwind v4 `@theme`) so they can be synced with the eterna site.
- Apply the tokens to the landing page, the assessment steps (capture frame, intake, follow-ups, spinner), the tongue map, and all report components.
- Contrast must meet WCAG AA on all text.
- Print stylesheet from v2 is kept.

### FR-5 Integration with eterna site

- v3 is a standalone Next.js app configured with `basePath: "/lingua-map"` (and matching `assetPrefix`), deployed as its own Vercel project.
- The eterna site mounts it at `eterna.<domain>/lingua-map` through a rewrite (`/lingua-map` and `/lingua-map/:path*` to the v3 deployment), and adds:
  - a nav link "Lingua Map",
  - a flagship-build card on the home page linking to `/lingua-map`.
- v3 has a slim shared header with an "eterna" wordmark linking back to the site root, and a link to "All builds".
- Fallback if the rewrite is not yet configured: the eterna nav and card link to the v3 Vercel URL directly. v3 supports being deployed at `/` or `/lingua-map` through the `NEXT_PUBLIC_BASE_PATH` env var.
- Changes to the eterna repo (nav, card, rewrite) are a SEPARATE PR in that repo, done after approval and after the repo has content.

### FR-6 Repo and deployment

- New repo `nataliatothemoon/lingua-map-v3`, copy of v2's structure (see Data Requirements), with a fresh git history.
- Own Vercel project and its own `OPENAI_API_KEY` env var. v2's project and env vars are not touched.
- README, `.env.example`, and this FRED at `docs/features/lingua-map-v3.md`.

## Data Requirements

- No database. No accounts. No photo persistence (as in v2).
- Reused from v2 without change: the `src/lib/tcm/*` knowledge modules (patterns, treatments, tongue-knowledge), the `src/lib/report/*` pipeline, the report components, and the types.
- Type changes:
  - `FollowUpQuestion` gains `distinguishes?: string[]`.
  - `TongueAnalysis` becomes `{ features }`, and the questions move to a new `FollowUpResponse`.
  - `AssessmentSession` gets a new storage key (`tcm-tongue-assessment-v3`), so v2 and v3 sessions never collide.
- New env vars:
  - `OPENAI_API_KEY` (required), `OPENAI_VISION_MODEL` (optional),
  - `NEXT_PUBLIC_BASE_PATH` (optional, default empty),
  - `NEXT_PUBLIC_ETERNA_URL` (optional, link-back target).
- Design tokens file (`globals.css`) is derived from the eterna hero. This is BLOCKED until the eterna hero source or URL is available (see Open Items).

## User Flow

1. User opens the eterna site, clicks "Lingua Map" in the nav or the flagship card, and lands on `/lingua-map`.
2. They read the hero and "what it does" sections, then click "Start tongue analysis".
3. `/assess`: allow camera or upload a photo. The quality gate either passes or shows retake tips.
4. Features are extracted. The user fills the base intake.
5. The user answers 3 to 5 tailored follow-up questions, each with a reason shown.
6. "Generate report" shows a 30 to 60 s progress state, then `/results` renders the long-form report.
7. The user can print the report, start over, or return to eterna.

## Acceptance Criteria

1. v2 repo has zero new commits, branches, or PRs, and https://lingua-map-v2.vercel.app is unchanged and returns 200.
2. The new repo exists under `nataliatothemoon`, builds with `npm run build`, and passes `npm run lint` with no errors.
3. The landing hero contains the headline and the polished copy from FR-1, and the CTA reaches `/assess` in one click.
4. The full flow (capture, intake, follow-ups, report) works end to end with a real photo against the OpenAI key.
5. Follow-ups: in at least 5 varied test cases (fixtures), no question repeats an intake topic, each has `distinguishes` with 2 or more valid pattern ids, and each `why` mentions a user-specific tongue sign or intake answer.
6. A before/after comparison of v2 vs v3 follow-ups on the same 3 cases is documented in the PR.
7. The visual design matches the eterna hero (side-by-side screenshots in the PR) and text contrast is AA.
8. With a `/lingua-map` basePath, all routes, assets, API calls, and redirects work.
9. The eterna site has a nav link and a flagship card to Lingua Map (separate PR), or the fallback direct link is in place.
10. The disclaimer is visible on the landing page, assessment, and results.

## Edge Cases

- Camera denied or unavailable: upload fallback.
- Non-tongue image, blurry image, or poor lighting: the quality gate blocks it with retake tips.
- Oversized image (>8 MB data URL): rejected with a clear message. Client compresses to 1280px.
- The OpenAI call fails or times out, or returns malformed JSON: show a friendly error with a retry, and keep entered intake answers. The follow-up step falls back to static questions (filtered for dupes).
- The model returns fewer than 3 valid follow-ups after dedupe: pad from the filtered fallbacks.
- The user chose "Not sure" for most questions: the report lowers confidence and says so.
- Rate limit (429): show the retry-after time. Note the in-memory limiter is per serverless instance (known v2 limitation).
- The user refreshes `/results` with no session: redirect to `/assess`.
- Direct hits to `/lingua-map/api/...` must resolve under basePath.
- Red-flag symptoms in the intake (e.g. chest pain, blood in stool): the report's red-flag section is shown prominently and advises seeking care.
- Users under 18 or pregnant: disclaimer and treatment cautions apply (kept from v2).

## Non-Functional Requirements

- Educational only, not medical advice. The disclaimer is retained and the v2 knowledge-source attributions are preserved.
- Privacy: no photo storage, no analytics that capture images, and the API key stays server-side only.
- Performance: landing page LCP under 2.5 s on mobile. Follow-up generation under 10 s. Full report under 60 s (v2 baseline).
- Stack parity with v2: Next.js 15 App Router, TypeScript, Tailwind 4, openai SDK. (The eterna site is on a different Next version, but there is no shared runtime, so this is fine under the rewrite approach.)
- Accessibility: keyboard-navigable, labeled form fields, alt text, `prefers-reduced-motion` respected.
- Security: input validation on all routes (as in v2), the 8 MB cap, and no secrets in the repo.

## Implementation Notes (added after approval)

- Design tokens were taken from `eterna-tech-site` (`app/globals.css`, `components/sections/hero.tsx`): ink/forest/sage/ivory palette, brass reserved for the stage badge, Newsreader (display), Geist (body), Geist Mono (labels), hairline borders, guide lines, grain overlay, square buttons with mono labels, `intro`/`rise` motion with `prefers-reduced-motion` respected.
- The hero visual is an original SVG tongue-map drawing in the same technical style as the eterna globe (no globe or atlas imagery reused).
- The base path defaults to `/lingua-map`. `NEXT_PUBLIC_BASE_PATH=none` serves from the root. The root path redirects to the base path.
- All client `fetch` calls go through `apiUrl()` in `src/lib/base-path.ts`.
- Follow-ups: `/api/analyze/tongue` now returns features only. `/api/analyze/followups` (new) runs after the intake, validated by `src/lib/followups.ts` (unit tests in `tests/followups.test.ts`).
- The eterna site's `AGENTS.md` says the site must not collect health information, and its `Permissions-Policy` sets `camera=()`. See `docs/integration/eterna-rewrite.md`.

## Open Items and Risks

1. The follow-up question quality needs a live check with a real `OPENAI_API_KEY` against several photos and intakes. The unit tests cover validation only.
2. The Vercel external-rewrite timeout for the `/diagnose` call (up to 120 s) is unverified.
3. The eterna domain rewrite and nav/card are a separate PR in `eterna-tech-site`.
