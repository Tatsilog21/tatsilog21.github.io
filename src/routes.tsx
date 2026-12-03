import { lazy } from "react";
import type { ComponentType } from "react";
import Home from "@/pages/Home";

export type SiteRoute = {
  /** The URL path, e.g. "/" or "/about". */
  path: string;
  /** The page component. It renders one <main>, one <h1> and a <Seo>. */
  component: ComponentType;
};

/* The route table. The engine writes it from the plan's pages after they
   are written, so every page has its path; a page added later goes in
   here too. Home loads eagerly so the first paint needs one request;
   every other page is lazy, so a production build splits it into its
   own chunk. */
export const routes: SiteRoute[] = [
  { path: "/", component: Home },
  { path: "/booth", component: lazy(() => import("@/pages/Booth")) },
  { path: "/pair", component: lazy(() => import("@/pages/Pair")) },
  { path: "/edit/:id", component: lazy(() => import("@/pages/Edit")) },
  { path: "/gallery", component: lazy(() => import("@/pages/Gallery")) },
];

export const NotFound = lazy(() => import("@/pages/NotFound"));
