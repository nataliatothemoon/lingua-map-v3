"use client";

import { useState } from "react";
import { TONGUE_ZONES } from "@/lib/tcm/tongue-knowledge";
import { TONGUE_OUTLINE, ZONE_PATHS, type ZoneKey } from "@/lib/tongue-paths";
import type { TongueFeatures } from "@/lib/types";

type Props = {
  features: TongueFeatures;
  imageDataUrl?: string;
};

export function TongueMap({ features, imageDataUrl }: Props) {
  const [active, setActive] = useState<ZoneKey>("center");
  const zone = TONGUE_ZONES[active];
  const observation = features.zones[active];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
      <div className="relative overflow-hidden border border-[var(--line)] bg-ink-950 p-4">
        {imageDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageDataUrl}
            alt="Captured tongue"
            className="mb-4 max-h-40 w-full object-cover opacity-90"
          />
        )}
        <svg viewBox="0 0 200 270" className="mx-auto h-auto w-full max-w-sm" role="img" aria-label="Tongue zone map">
          <path d={TONGUE_OUTLINE} fill="#0e120f" stroke="#ebe6d8" strokeOpacity="0.5" strokeWidth="1" />
          {(Object.keys(ZONE_PATHS) as ZoneKey[]).map((key) => (
            <path
              key={key}
              d={ZONE_PATHS[key]}
              fill={active === key ? "rgba(157,179,161,0.42)" : "rgba(127,154,133,0.14)"}
              stroke={active === key ? "#bccabd" : "#7f9a85"}
              strokeWidth={active === key ? 1.5 : 0.75}
              className="cursor-pointer transition"
              tabIndex={0}
              role="button"
              aria-label={`${TONGUE_ZONES[key].label} zone`}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setActive(key)}
              onClick={() => setActive(key)}
            />
          ))}
        </svg>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {(Object.keys(TONGUE_ZONES) as ZoneKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setActive(key)}
              className={`text-label border px-3 py-1.5 ${
                active === key
                  ? "border-sage-300 bg-sage-300 text-ink-950"
                  : "border-ivory-50/20 text-[var(--ink-muted)]"
              }`}
            >
              {TONGUE_ZONES[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-[var(--line)] bg-ink-900 p-5">
        <p className="text-label text-[var(--accent)]">Tongue map</p>
        <h3 className="mt-2 font-serif font-light text-2xl text-[var(--ink)]">
          {zone.label}
          <span className="block text-base font-normal text-[var(--ink-muted)]">{zone.organs}</span>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">{zone.notes}</p>
        <div className="mt-4 bg-[var(--panel)] p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--ink-muted)]">
            Observation from your photo
          </p>
          <p className="mt-2 text-sm text-[var(--ink)]">{observation}</p>
        </div>
        <dl className="mt-4 grid gap-3 text-sm">
          <div>
            <dt className="text-[var(--ink-muted)]">Body color</dt>
            <dd className="font-medium text-[var(--ink)]">{features.bodyColor}</dd>
          </div>
          <div>
            <dt className="text-[var(--ink-muted)]">Coating</dt>
            <dd className="font-medium text-[var(--ink)]">
              {features.coating.color}, {features.coating.thickness}, {features.coating.distribution}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--ink-muted)]">Shape / moisture</dt>
            <dd className="font-medium text-[var(--ink)]">
              {(features.shape.length ? features.shape.join(", ") : "unremarkable")} · {features.moisture}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
