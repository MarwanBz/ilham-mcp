import { DirectionProvider } from "@radix-ui/react-direction";
import { Analytics } from "@vercel/analytics/react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { resolveRoute } from "./routes";

function currentPath() {
  return window.location.pathname
    .replace(/\/index\.html$/, "/")
    .replace(/\.html$/, "")
    .replace(/\/+$/, "") || "/";
}

const route = resolveRoute(currentPath());
const Page = route.component;
const container = document.getElementById("root")!;
const app = <DirectionProvider dir={route.dir}><Page /><Analytics /></DirectionProvider>;

if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
