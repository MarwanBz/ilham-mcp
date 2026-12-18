import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { render } from "../dist/server/entry-server.js";

const output = fileURLToPath(new URL("../dist/web/index.html", import.meta.url));
const template = await readFile(output, "utf8");
const root = '<div id="root"></div>';

if (!template.includes(root)) throw new Error("Could not find the root element in dist/web/index.html");

await writeFile(output, template.replace(root, `<div id="root">${render()}</div>`));
console.log("Prerendered /");
