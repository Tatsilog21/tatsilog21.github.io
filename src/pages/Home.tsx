import { Link } from "react-router";
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Seo } from "@/components/Seo";
import { Strip } from "@/components/booth/Strip";
import { LookSwatch } from "@/components/booth/LookSwatch";
import { BorderSwatch } from "@/components/booth/BorderPicker";
import { SectionHead } from "@/components/booth/SectionHead";
import { Reveal, Stagger } from "@/components/motion";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { business, countdownSeconds, frameStyles, presets } from "@/content/business";
import { findPreset } from "@/lib/looks";

/* Two frames already in the strip, two still waiting: the state a visitor is in
   when they arrive. Drawn, not photographed — the picture is the product. */
const HERO_FRAMES = [findPreset("bluehour"), findPreset("cyanotype")];

const STEPS = [
  {
    title: "Set up your strip",
    body: `Choose 2, 4, 6 or 8 photos, one of ${presets.length} looks and one of ${frameStyles.length} borders. You can change all of it again afterwards.`,
  },
  {
    title: "Take the photos",
    body: `A ${countdownSeconds}-second countdown before each shot, and a pose prompt so you are never guessing. The strip fills as you go.`,
  },
  {
    title: "Edit, then keep it",
    body: "Add stickers and text, fix the brightness, change a look photo by photo, then download the strip as a picture.",
  },
];

const FAQ = [
  {
    q: "Where do the pictures go?",
    a: "Nowhere. The camera stream is drawn straight into the page and a frame is only saved when you press save. Sessions live in this browser's storage, so clearing your site data clears them too. When you pair, live video and photos travel directly between your two browsers and are not stored anywhere.",
  },
  {
    q: "How does pairing work without an account?",
    a: "One of you creates a booth on the pair page and gets a six-character code and a link. Send either to your partner, wherever they are. When they join, you see each other live, the countdown runs on both cameras at once, and every frame holds the two of you, one above the other. Each of you saves your own copy.",
  },
  {
    q: "Does it work on a phone?",
    a: "Yes. The viewfinder, the preset strip and the capture button are laid out to fit a 360px screen, and the shutter is a thumb's height. Pair mode works on phones too: each of you uses your own camera.",
  },
  {
    q: "Can I decorate the photos?",
    a: "Yes. After you take a strip it opens in the editor: add emoji stickers and text anywhere on a photo and drag them into place, change the look or brightness of any single photo, pick a different border, and rename the strip. Your edits are saved on this device as you go.",
  },
  {
    q: "Can I take it again?",
    a: "As often as you like. Each strip is kept when you save it, so retakes sit next to the first attempt in the gallery rather than replacing it.",
  },
];

export default function Home() {
  return (
    <main id="main">
      <Seo
        title={`${business.name} — a browser photo booth for one or two`}
        description="Take a 2, 4, 6 or 8 photo strip in your browser, pick a look and a border, add stickers and text, pair with a partner anywhere by code, and download the result. Nothing is uploaded."
      />

      {/* 01 — the first screen: the strip beside the statement. */}
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-content gap-10 px-gutter pb-14 pt-10 md:grid-cols-12 md:items-end md:gap-8 md:pb-20 md:pt-16">
          <div className="md:col-span-6 md:pb-2">
            <p className="font-mono text-[11px] uppercase tracking-label text-ink-muted">
              <span className="text-ink-blue">01</span> {business.tagline}
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.75rem,6.6vw,5.5rem)] leading-[0.94]">
              Take your photos.
              <br />
              Pick a look.
              <br />
              Keep them.
            </h1>
            <p className="mt-6 max-w-md text-[0.9375rem] leading-relaxed text-ink-muted">
              A photo booth that runs in the browser, alone or with someone
              beside you. No account, no upload, no queue.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button asChild size="lg" className="h-12 px-6">
                <Link to="/booth">Open the booth</Link>
              </Button>
              <Link
                to="/pair"
                className="inline-flex items-center gap-2 border-b border-ink-border pb-1 text-sm font-medium text-ink-foreground underline-offset-4 hover:border-ink-foreground"
              >
                Pair with a partner
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-6 md:pl-4">
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 -z-0"
                style={{
                  background:
                    "radial-gradient(closest-side, color-mix(in oklab, var(--primary) 45%, transparent), transparent)",
                }}
              />
              <div className="relative border border-ink-border bg-ink p-3 sm:p-4">
                <div className="mb-3 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-label text-ink-muted">
                  <span>{business.name} / photo strip</span>
                  <span>2 / 4 exposed</span>
                </div>
                <Strip
                  size="lg"
                  count={4}
                  frames={HERO_FRAMES.map((preset, index) => ({
                    id: `hero-${index}`,
                    presetId: preset.id,
                    src: null,
                  }))}
                  label="A photo strip with two frames taken and two still to take"
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-label text-ink-muted">
                  <span>ISO 400 · 1/60 · f/2.8</span>
                  <span>DEVICE CAMERA</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

   
      <section className="bg-background">
        <div className="mx-auto max-w-content px-gutter py-section">
          <SectionHead
            index="02"
            label="Presets"
            heading={`${presets.length} looks, ${frameStyles.length} borders.`}
          >
            Every look is a filter applied to the photo, not a copy of it — so
            a look costs nothing to try, and you can change it photo by photo
            in the editor.
          </SectionHead>

          <ul className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:gap-6">
            {presets.map((preset) => (
              <li
                key={preset.id}
                className="w-[62%] shrink-0 snap-start sm:w-[40%] md:w-[26%] lg:w-[18rem]"
              >
                <LookSwatch preset={preset} />
                <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-border pt-2">
                  <h3 className="font-display text-lg leading-tight">
                    {preset.name}
                  </h3>
                  <span className="font-mono text-[10px] uppercase tracking-label text-muted-foreground">
                    {preset.code}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-snug text-muted-foreground">
                  {preset.description}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-label text-muted-foreground">
            Scroll for all {presets.length} · swipe on a phone
          </p>

          <h3 className="mt-10 font-mono text-[11px] uppercase tracking-label text-muted-foreground">
            Borders
          </h3>
          <ul className="mt-3 grid grid-cols-5 gap-3 sm:grid-cols-7">
            {frameStyles.map((style) => (
              <li key={style.id}>
                <BorderSwatch style={style} className="border border-border" />
                <span className="mt-1 block truncate font-mono text-[10px] uppercase tracking-label text-muted-foreground">
                  {style.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 — editorial split on how a session works. */}
      <section className="bg-secondary">
        <div className="mx-auto grid max-w-content gap-10 px-gutter py-section md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <h2 className="font-display text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.02]">
              Three steps, one screen each.
            </h2>
            <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground">
              The camera, the looks, the borders and the shutter sit on one
              screen, so a session is set up, shoot, edit — with the strip you
              are building always in view beside the lens.
            </p>
            <Link
              to="/booth"
              className="mt-8 inline-flex min-h-11 items-center gap-2 border-b border-foreground pb-1 text-sm font-medium hover:gap-3 motion-safe:transition-all"
            >
              Open the booth
              <ArrowUpRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="md:col-span-7">
            <Stagger as="ol" className="grid gap-px bg-border">
              {STEPS.map((step, index) => (
                <li key={step.title} className="bg-background p-6 md:p-8">
                  <div className="flex items-baseline gap-5">
                    <span className="font-display text-[2.5rem] leading-none text-primary tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-display text-xl leading-tight">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {step.body}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* 05 — FAQ accordion beside its heading. */}
      <section className="bg-background">
        <div className="mx-auto grid max-w-content gap-10 px-gutter py-section md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
              <span className="text-primary">03</span> Questions
            </p>
            <h2 className="mt-4 font-display text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.02]">
              What visitors ask before the first shot.
            </h2>
          </div>
          <div className="md:col-span-8">
            <Accordion type="single" collapsible>
              {FAQ.map((item) => (
                <AccordionItem key={item.q} value={item.q}>
                  <AccordionTrigger className="text-base">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-[0.9375rem] leading-relaxed text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* 06 — where the booth is, and how to write to it. */}
      <section className="bg-secondary">
        <div className="mx-auto max-w-content px-gutter py-section">
          <Reveal className="grid gap-10 md:grid-cols-12 md:items-start md:gap-8">
            <div className="md:col-span-7">
              <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
                <span className="text-primary">04</span> The booth you can stand in
              </p>
              <h2 className="mt-4 font-display text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.02]">
                {business.address}
              </h2>
              <p className="mt-4 max-w-lg text-[0.9375rem] leading-relaxed text-muted-foreground">
                The browser booth is the whole product. There is also a real one
                in the studio, with a bigger light and a longer queue — this site
                is where you book the quiet hour.
              </p>
            </div>
            {/* The hours sit on their own row, so the two columns above stay level. */}
            <dl className="grid gap-px bg-border sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] md:order-last md:col-span-12">
              {business.studioHours.map((row) => (
                <div key={row.days} className="bg-background px-5 py-4">
                  <dt className="font-mono text-[10px] uppercase tracking-label text-muted-foreground">
                    {row.days}
                  </dt>
                  <dd className="mt-1 font-display text-xl tabular-nums">{row.hours}</dd>
                </div>
              ))}
            </dl>
            <div className="md:col-span-5">
              <div className="border border-border bg-background p-6">
                <h3 className="font-display text-xl">Book the studio booth</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Write a line with the date you want and how many of you there
                  will be. We answer from the studio, usually the same day.
                </p>
                <a
                  href={`mailto:${business.email}`}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-between gap-2 border border-foreground px-4 text-sm font-medium hover:bg-foreground hover:text-background motion-safe:transition-colors"
                >
                  {business.email}
                  <ArrowUpRightIcon className="size-4" aria-hidden="true" />
                </a>
                <a
                  href={`tel:${business.phone.replace(/\s/g, "")}`}
                  className="mt-2 inline-flex min-h-11 w-full items-center justify-between gap-2 border border-border px-4 text-sm hover:border-foreground motion-safe:transition-colors"
                >
                  {business.phone}
                  <span className="font-mono text-[10px] uppercase tracking-label text-muted-foreground">
                    Call
                  </span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
