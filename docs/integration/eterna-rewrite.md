# Mounting Lingua Map v3 on the ETERNA site

v3 is its own Next.js app, deployed as its own Vercel project, and served under `https://eternalabs.tech/lingua-map` through a rewrite in `eterna-tech-site`. v3 is built with `basePath: "/lingua-map"`.

## 1. Vercel project for v3

- Import `nataliatothemoon/lingua-map-v3` as a new Vercel project (Next.js preset, no changes).
- Environment variable (Production and Preview): `OPENAI_API_KEY`. v2's Vercel secret cannot be read from outside, so copy the same key value from the v2 project into this one.
- Optional: `NEXT_PUBLIC_ETERNA_URL` (defaults to `https://eternalabs.tech`).
- The deployment is then available at `https://<project>.vercel.app/lingua-map` (the root redirects there).

## 2. Changes needed in `eterna-tech-site` (separate PR, not yet made)

`next.config.ts`:

```ts
async rewrites() {
  const dest = process.env.LINGUA_MAP_ORIGIN ?? "https://<lingua-map-v3-project>.vercel.app";
  return [
    { source: "/lingua-map", destination: `${dest}/lingua-map` },
    { source: "/lingua-map/:path*", destination: `${dest}/lingua-map/:path*` },
  ];
},
```

Headers: the site currently sets `Permissions-Policy: camera=()` on every path (`source: "/:path*"`). That would block the tongue camera under `/lingua-map`. Change the global header's `source` to `"/((?!lingua-map).*)"`, and add a second rule for `/lingua-map/:path*` with `camera=(self)`. The `X-Frame-Options` and `nosniff` headers can stay on every path.

Nav (`lib/site.ts`) and flagship card (`lib/content.ts`, `initiatives.items`): the nav uses in-page anchors, so add a separate item that links to `/lingua-map` (a real path, not an anchor). The initiative card needs a `StageBadge` of `prototype`.

Content principle to decide: the eterna `AGENTS.md` says "Do not collect health information". Lingua Map processes a tongue photo and health answers per request (nothing is stored). Either note this exception on the card and on the site's privacy copy, or keep the card as a link-out with its own privacy statement.

## 3. Things to verify after wiring

- `/lingua-map/assess` camera permission prompt appears (header fix above).
- A full run through to `/lingua-map/results`. `/api/analyze/diagnose` can take 30-120 s through the proxy. If Vercel's rewrite proxy cuts it off, have the browser call the v3 deployment origin directly for that route.
- Hash links such as `/lingua-map/#how` and the "ETERNA" wordmark link back to the main site.
