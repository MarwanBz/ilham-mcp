import type { ComponentType } from "react";
import { App } from "./app";
import { AboutPage } from "./pages/about";
import { ExamplesPage } from "./pages/examples";
import { ForAgentsPage } from "./pages/for-agents";
import { GlossaryPage } from "./pages/glossary";
import { RtlGuidePage } from "./pages/rtl-guide";
import { ToolsPage } from "./pages/tools";

export interface SiteRoute {
  component: ComponentType;
  lang: "ar" | "en";
  dir: "rtl" | "ltr";
}

const routes: Record<string, SiteRoute> = {
  "/": { component: App, lang: "ar", dir: "rtl" },
  "/for-agents": { component: ForAgentsPage, lang: "en", dir: "ltr" },
  "/glossary": { component: GlossaryPage, lang: "ar", dir: "rtl" },
  "/rtl-guide": { component: RtlGuidePage, lang: "ar", dir: "rtl" },
  "/about": { component: AboutPage, lang: "ar", dir: "rtl" },
  "/tools": { component: ToolsPage, lang: "ar", dir: "rtl" },
  "/examples": { component: ExamplesPage, lang: "ar", dir: "rtl" },
};

export function resolveRoute(path: string) {
  return routes[path] ?? routes["/"];
}
