import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { expect, it, vi } from "vitest";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { glossary } from "../shared/glossary";
import { toolDocs } from "../shared/tools";
import { cdn, origin } from "../src/parse";
import { createServer } from "../src/server";
import type { createSource } from "../src/source";
import worker from "../src/worker";
import { detail, fontDetail, fontHome, home } from "./fixtures";

const url = new URL("https://local.example/mcp");
const env = {
  SCREENSHOTS_ENABLED: "true",
  MCP_RATE_LIMIT: { limit: async () => ({ success: true }) },
};
const webp = Uint8Array.from(atob("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEAAUAmJaQAA3AA/v89WAAAAA=="), c => c.charCodeAt(0));
const dispatch: typeof fetch = (input, init) => worker.fetch(new Request(input, init), env);

it("speaks Streamable HTTP and returns structured tool output", async () => {
  const upstream = vi.spyOn(globalThis, "fetch").mockImplementation(async input => {
    if (String(input) === `${origin}/robots.txt`) return new Response("User-agent: *\nAllow: /");
    if (String(input) === `${origin}/`) return new Response(home);
    if (String(input) === `${origin}/websites/sample-invoice/` ||
        String(input) === `${origin}/websites/sample-cafe/`) return new Response(detail);
    if (String(input) === `${origin}/fonts/`) return new Response(fontHome);
    if (String(input) === `${origin}/fonts/sample-sans/`) return new Response(fontDetail);
    return new Response(null, { status: 404 });
  });
  const client = new Client({ name: "integration-test", version: "1" });
  try {
    await client.connect(new StreamableHTTPClientTransport(url, { fetch: dispatch }));
    const toolNames = (await client.listTools()).tools.map(tool => tool.name).sort();
    expect(toolNames).toEqual([
      "compare_references", "get_font", "get_rtl_guidance", "get_website", "list_categories", "list_fonts",
      "lookup_design_term", "recommend_inspiration", "search_inspiration", "view_screenshot",
    ]);
    expect(toolNames).toEqual(toolDocs.map(tool => tool.name).sort());
    const result = await client.callTool({ name: "search_inspiration", arguments: { query: "فاتورة" } });
    expect(result.structuredContent).toMatchObject({
      total: 1, results: [{ slug: "sample-invoice" }], note: expect.stringContaining("Only 1 match"),
    });
    expect((await client.callTool({ name: "list_categories", arguments: {} })).structuredContent).toMatchObject({
      totalWebsites: 2, categories: [{ slug: "sas", websiteCount: 1 }, { slug: "food", websiteCount: 1 }, { slug: "healthcare", websiteCount: 0 }],
    });
    const emptyCategory = await client.callTool({ name: "recommend_inspiration", arguments: { description: "صمّم موقع لعيادة أسنان" } });
    expect(emptyCategory.structuredContent).toMatchObject({
      total: 0, results: [], note: expect.stringContaining("no websites in healthcare"),
      arabicDesignAdvice: expect.arrayContaining([expect.stringContaining("letter-spacing")]),
    });
    const noMatch = await client.callTool({ name: "search_inspiration", arguments: { query: "zxqv" } });
    expect(noMatch.structuredContent).toMatchObject({ note: expect.stringMatching(/No matches.*similar user task.*sas \(1\), food \(1\)/) });
    const mixed = await client.callTool({ name: "search_inspiration", arguments: { query: "مقهى داخل عيادة" } });
    expect(mixed.structuredContent).toMatchObject({ total: 1, note: expect.stringContaining("no websites in healthcare") });
    const withinCategory = await client.callTool({ name: "search_inspiration", arguments: { query: "فخم وهادي", category: "food" } });
    expect(withinCategory.structuredContent).toMatchObject({
      total: 1, results: [{ slug: "sample-cafe", matchScope: "browse" }], unmatchedTerms: ["فخم", "وهادي"],
      note: expect.stringMatching(/not ranked by relevance.*sas \(1\)/),
    });
    const fontRequest = await client.callTool({ name: "search_inspiration", arguments: { query: "مطعم بخط عربي للعناوين", category: "food" } });
    expect(fontRequest.structuredContent).toMatchObject({ total: 1, note: expect.stringContaining("For typefaces, call list_fonts.") });
    const emptyFontRequest = await client.callTool({ name: "search_inspiration", arguments: { query: "خط عربي", category: "healthcare" } });
    expect(emptyFontRequest.structuredContent).toMatchObject({ total: 0, note: expect.stringContaining("For typefaces, call list_fonts.") });
    const byPurpose = await client.callTool({ name: "search_inspiration", arguments: { query: "عطور", purposes: ["gifts"] } });
    expect(byPurpose.structuredContent).toMatchObject({ total: 0, note: expect.stringMatching(/gifts.*2 websites have no purpose labels yet/) });
    const unstyled = await client.callTool({ name: "search_inspiration", arguments: { query: "", styles: ["luxury"] } });
    expect(unstyled.structuredContent).toMatchObject({ total: 0, note: expect.stringMatching(/luxury.*2 websites have no style labels yet/) });
    const typedStyle = await client.callTool({ name: "search_inspiration", arguments: { query: "فخم" } });
    expect(typedStyle.structuredContent).toMatchObject({ total: 0, note: expect.stringContaining("2 websites have no style labels yet") });
    const unknownStyle = await client.callTool({ name: "search_inspiration", arguments: { query: "", styles: ["fancy"] } });
    expect(unknownStyle.isError).toBe(true);
    const unknown = await client.callTool({ name: "search_inspiration", arguments: { query: "", category: "restaurants" } });
    expect(unknown).toMatchObject({ isError: true, structuredContent: { error: { code: "UNKNOWN_CATEGORY", message: expect.stringContaining("food") } } });
    expect((await client.callTool({ name: "list_fonts", arguments: { query: "zxqv" } })).structuredContent).toHaveProperty("note");
    expect((await client.callTool({ name: "lookup_design_term", arguments: { query: "zxqv" } })).structuredContent).toHaveProperty("note");
    const fonts = await client.callTool({ name: "list_fonts", arguments: { query: "sample" } });
    expect(fonts.structuredContent).toMatchObject({ totalFonts: 2, fonts: [{ slug: "sample-sans" }] });
    const font = await client.callTool({ name: "get_font", arguments: { slug: "sample-sans" } });
    expect(font.structuredContent).toMatchObject({ font: { slug: "sample-sans", websites: [{ slug: "sample-invoice" }] } });
    const term = await client.callTool({ name: "lookup_design_term", arguments: { query: "bidi" } });
    expect(term.structuredContent).toMatchObject({
      origin: "Ilham MCP", totalTerms: glossary.length, terms: [{ id: "bidi-isolation" }],
    });
    const typography = await client.callTool({ name: "lookup_design_term", arguments: { category: "typography", limit: 50 } });
    expect(typography.structuredContent).toMatchObject({
      totalTerms: glossary.filter(item => item.category === "typography").length,
    });
    const bidi = await client.callTool({ name: "get_rtl_guidance", arguments: { topic: "bidi" } });
    expect(bidi.structuredContent).toMatchObject({ origin: "Ilham MCP", topics: [{ id: "bidi" }] });
    const allRtl = await client.callTool({ name: "get_rtl_guidance", arguments: {} });
    expect(allRtl.structuredContent).toMatchObject({ topics: expect.arrayContaining([expect.objectContaining({ id: "document" })]) });
    const missingImage = await client.callTool({ name: "view_screenshot", arguments: { slug: "sample-invoice", index: 99 } });
    expect(missingImage).toMatchObject({ isError: true, structuredContent: { error: { code: "SCREENSHOT_NOT_FOUND" } } });
    expect(await client.callTool({ name: "get_website", arguments: { slug: "../x" } }))
      .toMatchObject({ isError: true, structuredContent: { error: { code: "INVALID_SLUG" } } });
    expect((await client.callTool({ name: "get_website", arguments: { slug: `${origin}/websites/sample-invoice/` } })).structuredContent)
      .toMatchObject({ website: { slug: "sample-invoice" } });
    expect((await client.callTool({ name: "get_font", arguments: { slug: `${origin}/fonts/sample-sans` } })).structuredContent)
      .toMatchObject({ font: { slug: "sample-sans" } });
    expect((await client.callTool({ name: "get_website", arguments: { slug: "https://other.example/websites/sample-invoice/" } })).isError).toBe(true);
    expect((await client.callTool({ name: "search_inspiration", arguments: { query: "", limit: 50 } })).isError).toBeFalsy();
    expect((await client.callTool({
      name: "compare_references", arguments: { slugs: ["sample-invoice", `${origin}/websites/sample-invoice/`] },
    })).isError).toBe(true);
    const comparison = await client.callTool({
      name: "compare_references",
      arguments: { slugs: ["sample-invoice", "missing", "sample-cafe"], includeImages: true },
    });
    expect(comparison.isError).toBe(false);
    expect(comparison.structuredContent).toMatchObject({
      sites: [{ slug: "sample-invoice" }, { slug: "sample-cafe" }],
      sharedFonts: ["Sample Sans"],
      previews: [],
      issues: [{ slug: "missing", stage: "detail" }, { stage: "image" }, { stage: "image" }],
    });
    expect((await client.callTool({
      name: "compare_references", arguments: { slugs: ["sample-invoice", "sample-invoice"] },
    })).isError).toBe(true);
  } finally {
    await client.close();
    upstream.mockRestore();
  }
}, 15_000);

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

it("charges image calls more of the caller's rate budget", async () => {
  const limit = vi.fn(async (_input: { key: string; delta?: number }) => ({ success: false }));
  const call = (name: string, args = {}) => worker.fetch(new Request(url, {
    method: "POST", headers: { "CF-Connecting-IP": "192.0.2.1" },
    body: JSON.stringify({ method: "tools/call", params: { name, arguments: args } }),
  }), { ...env, MCP_RATE_LIMIT: { limit } });
  await call("get_website");
  await call("view_screenshot");
  await call("compare_references", { includeImages: true });
  await call("recommend_inspiration");
  await call("recommend_inspiration", { includeImages: false });
  expect(limit.mock.calls.map(([input]) => input)).toEqual([
    { key: "192.0.2.1", delta: 1 }, { key: "192.0.2.1", delta: 5 }, { key: "192.0.2.1", delta: 3 },
    { key: "192.0.2.1", delta: 3 }, { key: "192.0.2.1", delta: 1 },
  ]);
});

it("shows preview images with recommendations and reports the ones that fail", async () => {
  let imageRequests = 0;
  const upstream = vi.spyOn(globalThis, "fetch").mockImplementation(async input => {
    if (String(input).endsWith("/robots.txt")) return new Response("User-agent: *\nAllow: /");
    if (String(input) === `${origin}/`) return new Response(home);
    if (String(input) === `${cdn}/screenshots/sample.webp`) {
      imageRequests += 1;
      return new Response(webp, { headers: { "Content-Type": "image/webp" } });
    }
    return new Response(null, { status: 404 });
  });
  vi.resetModules();
  const { default: fresh } = await import("../src/worker");
  const connect = async (SCREENSHOTS_ENABLED: string) => {
    const client = new Client({ name: "preview-test", version: "1" });
    await client.connect(new StreamableHTTPClientTransport(url, {
      fetch: (input, init) => fresh.fetch(new Request(input, init), { ...env, SCREENSHOTS_ENABLED }),
    }));
    return client;
  };
  const clients: Client[] = [];
  const types = (result: unknown) => (result as { content: Array<{ type: string }> }).content.map(item => item.type);
  try {
    const client = await connect("true");
    clients.push(client);
    const disabled = await connect("false");
    clients.push(disabled);
    const invoice = { name: "recommend_inspiration", arguments: { description: "فاتورة" } };
    const shown = await client.callTool(invoice);
    expect(types(shown)).toEqual(["text", "image"]);
    expect(shown.structuredContent).toMatchObject({ previews: [{ slug: "sample-invoice", imagePosition: 0 }] });
    // Screenshots are read on demand and never kept.
    await client.callTool(invoice);
    expect(imageRequests).toBe(2);

    expect(types(await client.callTool({ ...invoice, arguments: { ...invoice.arguments, includeImages: false } }))).toEqual(["text"]);
    expect(types(await client.callTool({ name: "search_inspiration", arguments: { query: "فاتورة" } }))).toEqual(["text"]);
    expect(types(await client.callTool({ name: "search_inspiration", arguments: { query: "فاتورة", includeImages: true } }))).toEqual(["text", "image"]);
    expect(types(await disabled.callTool(invoice))).toEqual(["text"]);

    const missing = await client.callTool({ name: "recommend_inspiration", arguments: { description: "مطعم" } });
    expect(missing.isError).toBeFalsy();
    expect(missing.structuredContent).toMatchObject({ results: [{ slug: "sample-cafe" }], previews: [], issues: [{ slug: "sample-cafe", stage: "image" }] });
  } finally {
    await Promise.all(clients.map(item => item.close()));
    upstream.mockRestore();
  }
}, 15_000);

it("passes purposes to the ranking and names substitutes", async () => {
  const site = (slug: string) => ({ slug, name: slug, ilhamUrl: `${origin}/websites/${slug}/`, thumbnailUrl: `${cdn}/${slug}.webp`, category: null });
  const source = { catalogue: async () => ({ categories: [], entries: [site("raseel"), site("micspod"), site("new-site")] }) } as unknown as ReturnType<typeof createSource>;
  const client = new Client({ name: "purpose-test", version: "1" });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await Promise.all([createServer(source, false).connect(serverSide), client.connect(clientSide)]);
  const search = async (args: Record<string, unknown>) => (await client.callTool({ name: "search_inspiration", arguments: args })).structuredContent;
  expect(await search({ query: "عطور", purposes: ["gifts"] })).toMatchObject({
    total: 1, results: [{ slug: "raseel", matchScope: "purpose", matchedPurposes: ["gifts"] }], note: expect.stringContaining("similar job"),
  });
  expect(await search({ query: "new-site بودكاست تاريخي" })).toMatchObject({
    results: [{ slug: "new-site" }, { slug: "micspod" }], note: expect.stringMatching(/similar job.*1 website has no purpose labels yet/),
  });
  await client.close();
});
