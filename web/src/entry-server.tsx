import { DirectionProvider } from "@radix-ui/react-direction";
import { renderToString } from "react-dom/server";
import { App } from "./app";
import { ForAgentsPage } from "./pages/for-agents";

export function render(path = "/") {
  const arabic = path !== "/for-agents";
  return renderToString(
    <DirectionProvider dir={arabic ? "rtl" : "ltr"}>{arabic ? <App /> : <ForAgentsPage />}</DirectionProvider>,
  );
}
