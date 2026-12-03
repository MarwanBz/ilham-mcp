import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { expect, it, vi } from "vitest";
import { origin } from "../src/parse";
import worker from "../src/worker";
import { home } from "./fixtures";

const url = new URL("https://local.example/mcp");
const env = {
  SCREENSHOTS_ENABLED: "true",
  MCP_RATE_LIMIT: { limit: async () => ({ success: true }) },
};
const dispatch: typeof fetch = (input, init) => worker.fetch(new Request(input, init), env);

it("speaks Streamable HTTP and returns structured tool output", async () => {
  const upstream = vi.spyOn(globalThis, "fetch").mockImplementation(async input => {
    if (String(input) === `${origin}/robots.txt`) return new Response("User-agent: *\nAllow: /");
    if (String(input) === `${origin}/`) return new Response(home);
    return new Response(null, { status: 404 });
  });
  const client = new Client({ name: "integration-test", version: "1" });
  try {
    await client.connect(new StreamableHTTPClientTransport(url, { fetch: dispatch }));
    expect((await client.listTools()).tools.map(tool => tool.name).sort()).toEqual([
      "get_website", "list_categories", "recommend_inspiration", "search_inspiration", "view_screenshot",
    ]);
    const result = await client.callTool({ name: "search_inspiration", arguments: { query: "فاتورة" } });
    expect(result.structuredContent).toMatchObject({ results: [{ slug: "sample-invoice" }] });
    expect((await client.callTool({ name: "get_website", arguments: { slug: "../x" } })).isError).toBe(true);
    expect((await client.callTool({ name: "view_screenshot", arguments: { slug: "sample-invoice" } })).isError).toBe(true);
  } finally {
    await client.close();
    upstream.mockRestore();
  }
});

it("rejects cross-origin and rate-limited requests", async () => {
  expect((await dispatch(url, { method: "POST", headers: { Origin: "https://untrusted.example" } })).status).toBe(403);
  expect((await dispatch(url)).status).toBe(405);
  const response = await worker.fetch(new Request(url, { method: "POST" }), {
    ...env,
    MCP_RATE_LIMIT: { limit: async () => ({ success: false }) },
  });
  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("60");
});
