import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

function ilhamDevProxy(): Plugin {
  return {
    name: "ilham-dev-proxy",
    configureServer(server) {
      server.middlewares.use("/mcp", async (request, response) => {
        if (request.method !== "POST" || request.url !== "/") {
          response.writeHead(405, { Allow: "POST" }).end();
          return;
        }
        try {
          const chunks: Buffer[] = [];
          let length = 0;
          for await (const chunk of request) {
            length += chunk.length;
            if (length > 16 * 1024) {
              response.writeHead(413).end();
              return;
            }
            chunks.push(chunk);
          }
          const remote = await fetch("https://ilham-mcp.kaka-mer1998.workers.dev/mcp", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json, text/event-stream",
              "MCP-Protocol-Version": "2025-06-18",
            },
            redirect: "error",
            body: Buffer.concat(chunks),
            signal: AbortSignal.timeout(20_000),
          });
          response.writeHead(remote.status, { "Content-Type": remote.headers.get("content-type") ?? "application/json" });
          response.end(Buffer.from(await remote.arrayBuffer()));
        } catch {
          if (!response.headersSent) response.writeHead(502);
          response.end();
        }
      });
    },
  };
}

export default defineConfig({
  root: "web",
  plugins: [react(), tailwindcss(), ilhamDevProxy()],
  build: { outDir: fileURLToPath(new URL("./dist/web", import.meta.url)), emptyOutDir: true },
});
