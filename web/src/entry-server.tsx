import { DirectionProvider } from "@radix-ui/react-direction";
import { renderToString } from "react-dom/server";
import { App } from "./app";

export function render() {
  return renderToString(<DirectionProvider dir="rtl"><App /></DirectionProvider>);
}
