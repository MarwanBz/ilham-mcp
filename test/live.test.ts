import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { expect, it } from "vitest";
import worker from "../src/worker";

it.runIf(process.env.ILHAM_LIVE === "1")("serves public Ilham data and screenshot bytes over MCP", async () => {
  const client = new Client({ name: "ilham-live-smoke", version: "1" });
  const transport = new StreamableHTTPClientTransport(new URL("https://local.example/mcp"), {
    fetch: (input, init) => worker.fetch(new Request(input, init), {
      SCREENSHOTS_ENABLED: "true",
      MCP_RATE_LIMIT: { limit: async () => ({ success: true }) },
    }),
  });
  try {
    await client.connect(transport);
    const categories = await client.callTool({ name: "list_categories" });
    expect(categories.structuredContent).toMatchObject({ categories: expect.arrayContaining([expect.objectContaining({ slug: "sas" })]) });
    const search = await client.callTool({ name: "search_inspiration", arguments: { query: "نشرة", limit: 1 } });
    expect(search.structuredContent).toMatchObject({ results: [{ slug: "nashra" }] });
    const recommendations = await client.callTool({ name: "recommend_inspiration", arguments: { description: "Arabic invoicing dashboard", category: "sas", limit: 3 } });
    expect(recommendations.structuredContent).toMatchObject({ results: [{ category: { slug: "sas" } }, {}, {}] });
    const detail = await client.callTool({ name: "get_website", arguments: { slug: "nashra" } });
    expect(detail.structuredContent).toMatchObject({ website: { slug: "nashra", sourceUrl: expect.any(String), fonts: expect.any(Array), screenshots: expect.any(Array) } });
    const fonts = await client.callTool({ name: "list_fonts", arguments: { query: "IBM Plex", limit: 3 } });
    expect(fonts.structuredContent).toMatchObject({
      fonts: expect.arrayContaining([expect.objectContaining({ slug: "ibm-plex-sans-arabic" })]),
    });
    const font = await client.callTool({ name: "get_font", arguments: { slug: "ibm-plex-sans-arabic" } });
    expect(font.structuredContent).toMatchObject({
      font: { slug: "ibm-plex-sans-arabic", websites: expect.arrayContaining([expect.any(Object)]) },
    });
    const image = await client.callTool({ name: "view_screenshot", arguments: { slug: "nashra" } });
    expect(image.content).toEqual(expect.arrayContaining([expect.objectContaining({
      type: "image", mimeType: "image/webp", data: expect.stringMatching(/^UklGR/),
    })]));
  } finally {
    await client.close();
  }
}, 30_000);
