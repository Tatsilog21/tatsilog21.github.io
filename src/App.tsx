import { Suspense, useEffect, useState } from "react";
import { Link, Route, Routes } from "react-router";
import { NotFound, routes } from "@/routes";
import { SiteHeader } from "@/components/site";
import type { SiteNavLink } from "@/components/site";
import { Brand } from "@/components/Brand";
import { SiteFooter } from "@/components/site/SiteFooter";
import { BoothProvider } from "@/components/booth/booth-state";
import type { FrameStyleId, PresetId } from "@/lib/booth";
import { loadPrefs, savePrefs } from "@/lib/sessions";

const LINKS: readonly SiteNavLink[] = [
  { href: "/", label: "Home" },
  { href: "/booth", label: "Solo booth" },
  { href: "/pair", label: "Pair with a partner" },
  { href: "/gallery", label: "Saved strips" },
];

/* The shell: a top bar with the four places to go (home, the solo booth, pairing
   and the saved strips), the routes, and the ink footer.
   What the visitor chose for the next strip (look, size, border) lives here so
   every booth page shares it, and it is remembered for next time. */
export default function App() {
  const [initial] = useState(loadPrefs);
  const [presetId, setPresetId] = useState<PresetId>(initial.presetId);
  const [count, setCount] = useState<number>(initial.count);
  const [styleId, setStyleId] = useState<FrameStyleId>(initial.styleId);

  useEffect(() => {
    savePrefs({ presetId, count, styleId });
  }, [presetId, count, styleId]);

  return (
    <BoothProvider value={{ presetId, setPresetId, count, setCount, styleId, setStyleId }}>
      <div className="relative flex min-h-dvh flex-col">
        {/* Slow drifting blue light and a hint of grain behind every page. */}
        <div className="ambient" aria-hidden="true">
          <i />
        </div>
        <div className="ambient-grain" aria-hidden="true" />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <SiteHeader
          brand={<Brand />}
          links={LINKS}
          sticky
          menuTitle="Menu"
          className="border-border bg-background/55 backdrop-blur-xl"
          linkClassName="border-b-2 border-transparent py-1.5 font-mono text-[11px] uppercase tracking-label aria-[current=page]:border-primary aria-[current=page]:text-foreground"
          sheetLinkClassName="border-b border-border py-4 font-display text-2xl tracking-tight aria-[current=page]:text-primary"
        />
        <div className="flex-1">
          <Suspense fallback={<div className="min-h-screen" />}>
            <Routes>
              {routes.map(({ path, component: Page }) => (
                <Route key={path} path={path} element={<Page />} />
              ))}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
        <SiteFooter />
      </div>
    </BoothProvider>
  );
}

/** The one action a finished page offers back into the booth. */
export function StartLink({ label = "Start a session" }: { label?: string }) {
  return <Link to="/booth">{label}</Link>;
}
