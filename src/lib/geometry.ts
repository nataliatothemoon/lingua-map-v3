/**
 * Small, dependency-free geometry helpers used to generate the original
 * cartographic and network visualizations. All output is deterministic so
 * server-rendered SVG is stable between builds.
 */

const RAD = Math.PI / 180;

export type LonLat = { lon: number; lat: number };
export type Projected = { x: number; y: number; visible: boolean };

/** Seeded PRNG (mulberry32). */
export function createRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function fmt(n: number, digits = 1): string {
  return n.toFixed(digits);
}

/** Orthographic projection centred on (lon0, lat0). SVG coordinates (y down). */
export function orthographic(
  lon: number,
  lat: number,
  lon0: number,
  lat0: number,
  radius: number,
): Projected {
  const l = (lon - lon0) * RAD;
  const p = lat * RAD;
  const p0 = lat0 * RAD;
  const cosc =
    Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  const x = radius * Math.cos(p) * Math.sin(l);
  const y = -radius * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l));
  return { x, y, visible: cosc > 0 };
}

/** Build an SVG path from projected points, splitting at the horizon. */
export function visiblePath(points: Projected[]): string {
  let d = "";
  let drawing = false;
  for (const pt of points) {
    if (pt.visible) {
      d += `${drawing ? "L" : "M"}${fmt(pt.x)} ${fmt(pt.y)}`;
      drawing = true;
    } else {
      drawing = false;
    }
  }
  return d;
}

/** Points along the great circle between two coordinates. */
export function greatCircle(a: LonLat, b: LonLat, steps = 48): LonLat[] {
  const toVec = ({ lon, lat }: LonLat): [number, number, number] => [
    Math.cos(lat * RAD) * Math.cos(lon * RAD),
    Math.cos(lat * RAD) * Math.sin(lon * RAD),
    Math.sin(lat * RAD),
  ];
  const va = toVec(a);
  const vb = toVec(b);
  const dot = Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const omega = Math.acos(dot);
  const out: LonLat[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sa = omega === 0 ? 1 - t : Math.sin((1 - t) * omega) / Math.sin(omega);
    const sb = omega === 0 ? t : Math.sin(t * omega) / Math.sin(omega);
    const v: [number, number, number] = [
      sa * va[0] + sb * vb[0],
      sa * va[1] + sb * vb[1],
      sa * va[2] + sb * vb[2],
    ];
    out.push({
      lon: Math.atan2(v[1], v[0]) / RAD,
      lat: Math.asin(Math.max(-1, Math.min(1, v[2]))) / RAD,
    });
  }
  return out;
}

export function polar(radius: number, angleDeg: number): { x: number; y: number } {
  const a = angleDeg * RAD;
  return { x: radius * Math.cos(a), y: radius * Math.sin(a) };
}
