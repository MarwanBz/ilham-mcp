import { DirectionProvider } from "@radix-ui/react-direction";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app";

const container = document.getElementById("root")!;
const app = <DirectionProvider dir="rtl"><App /></DirectionProvider>;

if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
