import { DirectionProvider } from "@radix-ui/react-direction";
import { Analytics } from "@vercel/analytics/react";
import { renderToString } from "react-dom/server";
import { resolveRoute } from "./routes";

export function render(path = "/") {
  const route = resolveRoute(path);
  const Page = route.component;
  return renderToString(<DirectionProvider dir={route.dir}><Page /><Analytics /></DirectionProvider>);
}

// Exposed so the prerender script can build structured data from the same sources as the pages.
export { glossary } from "../../shared/glossary";
export { toolDocs } from "../../shared/tools";
