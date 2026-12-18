import type { ComponentType } from "react";
import { App } from "./app";
import { ForAgentsPage } from "./pages/for-agents";
import { GlossaryPage } from "./pages/glossary";

export interface SiteRoute {
  component: ComponentType;
  lang: "ar" | "en";
  dir: "rtl" | "ltr";
}

const routes: Record<string, SiteRoute> = {
  "/": { component: App, lang: "ar", dir: "rtl" },
  "/for-agents": { component: ForAgentsPage, lang: "en", dir: "ltr" },
  "/glossary": { component: GlossaryPage, lang: "ar", dir: "rtl" },
};

export function resolveRoute(path: string) {
  return routes[path] ?? routes["/"];
}
