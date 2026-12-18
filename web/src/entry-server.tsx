import { DirectionProvider } from "@radix-ui/react-direction";
import { renderToString } from "react-dom/server";
import { resolveRoute } from "./routes";

export function render(path = "/") {
  const route = resolveRoute(path);
  const Page = route.component;
  return renderToString(<DirectionProvider dir={route.dir}><Page /></DirectionProvider>);
}
