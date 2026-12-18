import { DirectionProvider } from "@radix-ui/react-direction";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app";
import { ForAgentsPage } from "./pages/for-agents";

function currentPath() {
  return window.location.pathname
    .replace(/\/index\.html$/, "/")
    .replace(/\.html$/, "")
    .replace(/\/+$/, "") || "/";
}

const path = currentPath();
const arabic = path !== "/for-agents";
const container = document.getElementById("root")!;
const app = <DirectionProvider dir={arabic ? "rtl" : "ltr"}>{arabic ? <App /> : <ForAgentsPage />}</DirectionProvider>;

if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
