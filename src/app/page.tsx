import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { Container } from "@/components/ui/container";
import { Label } from "@/components/ui/label";
import { ButtonLink } from "@/components/ui/button-link";
import { Reveal } from "@/components/ui/reveal";
import { Section, SectionHeader } from "@/components/ui/section";
import { StageBadge } from "@/components/ui/stage-badge";
import { TongueDiagram } from "@/components/visuals/tongue-diagram";
import { deliverables, hero, how, map, photoTips, privacy } from "@/lib/content";
import { SOURCE_ATTRIBUTIONS } from "@/lib/tcm/tongue-knowledge";
import type { CSSProperties } from "react";

const delay = (ms: number) => ({ "--intro-delay": `${ms}ms` }) as CSSProperties;

export default function HomePage() {
  return (
    <main id="main">
      <section
        id="top"
        aria-labelledby="hero-title"
        className="relative isolate flex min-h-svh flex-col overflow-hidden"
      >
        <div aria-hidden className="guides pointer-events-none absolute inset-0 -z-20 opacity-70" />
        <div
          className="intro pointer-events-none absolute -right-[22%] top-[12%] -z-10 w-[130%] max-w-none opacity-45 sm:-right-[6%] sm:top-1/2 sm:w-[70vw] sm:-translate-y-[46%] sm:opacity-90 lg:-right-[2%] lg:w-[min(58vw,118svh)]"
          style={delay(150)}
        >
          <TongueDiagram className="hidden h-auto w-full sm:block" />
          <TongueDiagram labelled={false} className="mx-auto h-auto w-3/4 sm:hidden" />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_80%,rgba(6,8,7,0.92)_0%,rgba(6,8,7,0.6)_45%,transparent_75%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48 bg-linear-to-t from-ink-950 to-transparent"
        />

        <Container className="relative flex flex-1 flex-col justify-end pb-14 pt-36 sm:pb-20 lg:pt-40">
          <div className="intro flex flex-wrap items-center gap-4" style={delay(100)}>
            <span aria-hidden className="h-px w-10 bg-sage-400/70" />
            <Label className="text-sage-300">{hero.eyebrow}</Label>
            <StageBadge>Prototype</StageBadge>
          </div>

          <h1
            id="hero-title"
            className="intro mt-6 max-w-5xl font-serif text-[clamp(2.9rem,9.5vw,8.5rem)] font-light leading-[0.95] tracking-[-0.02em] text-ivory-50 text-balance"
            style={{ ...delay(250), fontVariationSettings: '"opsz" 144' }}
          >
            {hero.title}
          </h1>

          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p
                className="intro max-w-2xl font-serif text-[clamp(1.25rem,2.4vw,1.9rem)] font-light leading-[1.3] tracking-[-0.005em] text-ivory-100 text-pretty"
                style={delay(450)}
              >
                {hero.lede}
              </p>
              <p className="intro mt-5 max-w-xl text-base leading-relaxed text-ivory-300 sm:text-lg" style={delay(520)}>
                {hero.body}
              </p>
              <div className="intro mt-10 flex flex-col gap-3 sm:flex-row" style={delay(600)}>
                <ButtonLink href="/assess" variant="solid" className="sm:min-w-64">
                  Start tongue analysis
                </ButtonLink>
                <ButtonLink href="/#how" className="sm:min-w-64">
                  How it works
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>

        <div className="intro relative border-t hairline bg-ink-950/60 backdrop-blur-[2px]" style={delay(900)}>
          <Container>
            <dl className="grid grid-cols-2 lg:grid-cols-4">
              {hero.meta.map((item, i) => (
                <div
                  key={item.label}
                  className={`py-5 pr-4 lg:py-6 ${i % 2 === 1 ? "pl-4 sm:pl-6" : ""} ${
                    i > 1 ? "border-t hairline lg:border-t-0" : ""
                  } ${i > 0 ? "lg:border-l lg:pl-6 hairline" : ""} ${i % 2 === 1 ? "border-l hairline" : ""}`}
                >
                  <dt>
                    <Label className="text-ivory-500">{item.label}</Label>
                  </dt>
                  <dd className="mt-1.5 font-mono text-sm tracking-wide text-ivory-100">{item.value}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </div>
      </section>

      <Section id="how" labelledBy="how-title" className="bg-ink-900">
        <SectionHeader id="how-title" index={how.index} eyebrow={how.eyebrow} title={how.title} intro={how.intro} />
        <ol className="mt-16 grid gap-px border hairline bg-ivory-50/10 lg:mt-24 lg:grid-cols-3">
          {how.steps.map((step, i) => (
            <Reveal as="li" key={step.code} delay={i * 90} className="bg-ink-900 p-6 sm:p-8 lg:p-10">
              <Label className="text-sage-400">{step.code}</Label>
              <h3 className="text-display mt-6 text-3xl text-ivory-50">{step.title}</h3>
              <p className="mt-4 text-base leading-relaxed text-ivory-300">{step.body}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section id="map" labelledBy="map-title">
        <SectionHeader id="map-title" index={map.index} eyebrow={map.eyebrow} title={map.title} intro={map.intro} />
        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-6">
            <div className="border hairline bg-ink-950 p-6 sm:p-10">
              <TongueDiagram className="mx-auto h-auto w-full max-w-lg" />
              <Label className="mt-6 block text-ivory-500">{map.caption}</Label>
            </div>
          </Reveal>
          <Reveal delay={120} className="lg:col-span-6">
            <dl className="divide-y divide-ivory-50/10 border-y hairline">
              {map.zones.map((z) => (
                <div key={z.key} className="grid gap-1 py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
                  <dt>
                    <Label className="text-sage-400">{z.name}</Label>
                    <p className="mt-1 font-serif text-xl text-ivory-50">{z.organs}</p>
                  </dt>
                  <dd className="text-sm leading-relaxed text-ivory-300 sm:text-base">{z.note}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </Section>

      <Section id="report" labelledBy="report-title" className="bg-ink-900">
        <div className="grid gap-12 lg:grid-cols-12">
          <SectionHeader
            className="lg:col-span-6"
            id="report-title"
            index={deliverables.index}
            eyebrow={deliverables.eyebrow}
            title={deliverables.title}
          />
          <Reveal className="lg:col-span-6" delay={120}>
            <ul className="divide-y divide-ivory-50/10 border-y hairline">
              {deliverables.items.map((item) => (
                <li key={item} className="flex gap-4 py-4 text-base leading-relaxed text-ivory-300">
                  <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-sage-400" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      <Section id="photo" labelledBy="photo-title">
        <SectionHeader id="photo-title" index={photoTips.index} eyebrow={photoTips.eyebrow} title={photoTips.title} />
        <ol className="mt-14 grid gap-px border hairline bg-ivory-50/10 sm:grid-cols-2 lg:grid-cols-4">
          {photoTips.tips.map((tip, i) => (
            <Reveal as="li" key={tip} delay={i * 70} className="bg-ink-950 p-6 sm:p-8">
              <Label className="text-sage-400">{String(i + 1).padStart(2, "0")}</Label>
              <p className="mt-4 text-base leading-relaxed text-ivory-300">{tip}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section id="privacy" labelledBy="privacy-title" className="bg-ink-900">
        <SectionHeader id="privacy-title" index={privacy.index} eyebrow={privacy.eyebrow} title={privacy.title} />
        <Reveal className="mt-12 max-w-3xl space-y-3">
          <ul className="divide-y divide-ivory-50/10 border-y hairline">
            {privacy.points.map((p) => (
              <li key={p} className="flex gap-4 py-4 text-base leading-relaxed text-ivory-300">
                <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-sage-400" />
                {p}
              </li>
            ))}
          </ul>
          <div className="pt-6">
            <DisclaimerBanner />
          </div>
          <details className="border hairline px-4 py-3 text-sm text-ivory-300">
            <summary className="text-label cursor-pointer text-ivory-100">Knowledge sources</summary>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {SOURCE_ATTRIBUTIONS.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </details>
          <div className="pt-8">
            <ButtonLink href="/assess" variant="solid" className="sm:min-w-64">
              Start tongue analysis
            </ButtonLink>
          </div>
        </Reveal>
      </Section>
    </main>
  );
}
