import { TONGUE_OUTLINE, ZONE_PATHS, type ZoneKey } from "@/lib/tongue-paths";

const labels: { zone: ZoneKey; text: string; x: number; y: number; ax: number; ay: number; anchor: "start" | "end" }[] = [
  { zone: "tip", text: "HEART · LUNG", x: 196, y: 56, ax: 140, ay: 70, anchor: "start" },
  { zone: "sides", text: "LIVER · GB", x: 4, y: 120, ax: 52, ay: 122, anchor: "end" },
  { zone: "center", text: "SPLEEN · STOMACH", x: 196, y: 150, ax: 132, ay: 150, anchor: "start" },
  { zone: "root", text: "KIDNEY · BLADDER", x: 196, y: 232, ax: 126, ay: 226, anchor: "start" },
];

/**
 * Original line drawing of the standard teaching tongue map, in the same
 * hairline technical style as the ETERNA hero. Static SVG, no client JS.
 */
export function TongueDiagram({ className, labelled = true }: { className?: string; labelled?: boolean }) {
  return (
    <svg
      viewBox={labelled ? "-70 0 380 280" : "0 10 200 260"}
      role="img"
      aria-label="Line drawing of a tongue divided into four zones: tip, centre, sides and root"
      className={className}
      fill="none"
    >
      <defs>
        <clipPath id="tongue-clip">
          <path d={TONGUE_OUTLINE} />
        </clipPath>
        <linearGradient id="scan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bccabd" stopOpacity="0" />
          <stop offset="1" stopColor="#bccabd" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <g className="origin-center animate-spin-slower" style={{ transformOrigin: "100px 146px", transformBox: "view-box" }}>
        <circle cx="100" cy="146" r="136" stroke="#ebe6d8" strokeOpacity="0.1" strokeDasharray="1 5" />
      </g>
      <circle cx="100" cy="146" r="118" stroke="#ebe6d8" strokeOpacity="0.08" />
      <path d="M100 6v280M-20 146h240" stroke="#ebe6d8" strokeOpacity="0.07" />

      <path d={TONGUE_OUTLINE} stroke="#ebe6d8" strokeOpacity="0.55" strokeWidth="1" fill="#0e120f" fillOpacity="0.7" />
      <path d="M100 52 C101 110 99 170 100 236" stroke="#ebe6d8" strokeOpacity="0.18" strokeWidth="0.75" />

      {(Object.keys(ZONE_PATHS) as ZoneKey[]).map((key) => (
        <path
          key={key}
          d={ZONE_PATHS[key]}
          fill="#7f9a85"
          fillOpacity={key === "center" ? 0.2 : 0.1}
          stroke="#9db3a1"
          strokeOpacity="0.7"
          strokeWidth="0.75"
        />
      ))}

      <g clipPath="url(#tongue-clip)" aria-hidden>
        <rect x="0" y="0" width="200" height="40" fill="url(#scan)" className="animate-scan" />
      </g>

      {labelled
        ? labels.map((l) => (
            <g key={l.zone}>
              <line x1={l.ax} y1={l.ay} x2={l.x + (l.anchor === "start" ? -4 : 4)} y2={l.y} stroke="#9db3a1" strokeOpacity="0.5" strokeWidth="0.6" />
              <circle cx={l.ax} cy={l.ay} r="1.6" fill="#bccabd" />
              <text
                x={l.x}
                y={l.y + 2.5}
                textAnchor={l.anchor}
                fill="#c9c4b4"
                fontSize="7"
                letterSpacing="1"
                fontFamily="var(--font-geist-mono), monospace"
              >
                {l.text}
              </text>
            </g>
          ))
        : null}
    </svg>
  );
}
