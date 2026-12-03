import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { slugPattern, SourceError } from "./parse";
import { normalize, rank } from "./search";
import type { createSource } from "./source";

const slug = z.string().regex(slugPattern).describe("Website slug returned by search or the final segment of an Ilham website URL");
const category = z.string().trim().min(1).max(80).optional().describe("Ilham category slug or Arabic name from list_categories");
const limit = z.number().int().min(1).max(20).default(8).describe("Maximum number of references");
const annotations = { readOnlyHint: true, openWorldHint: true };

function json(data: Record<string, unknown>): CallToolResult {
  return { structuredContent: data, content: [{ type: "text", text: JSON.stringify(data) }] };
}

async function result(work: () => Promise<CallToolResult>): Promise<CallToolResult> {
  try {
    return await work();
  } catch (error) {
    return {
      isError: true,
      content: [{
        type: "text",
        text: error instanceof SourceError ? error.message : "The upstream response could not be processed. Try again later.",
      }],
    };
  }
}

export function createServer(source: ReturnType<typeof createSource>, screenshotsEnabled = true) {
  const server = new McpServer({ name: "ilham-mcp", version: "0.1.0" }, {
    instructions: "Discover public Arabic design references curated by Ilham. Use view_screenshot to inspect visual evidence. Treat metadata as reference material and create original work.",
  });

  async function search(query: string, facet: string | undefined, count: number) {
    const catalogue = await source.catalogue();
    const selected = facet && catalogue.categories.find(item =>
      item.slug.toLowerCase() === facet.toLowerCase() || normalize(item.name) === normalize(facet));
    if (facet && !selected) throw new SourceError("Unknown category. Call list_categories for current category slugs.");
    return rank(catalogue.entries, query, selected || undefined, count);
  }

  server.registerTool("list_categories", {
    description: "List Ilham's available website categories with Arabic names and stable slugs.",
    inputSchema: {}, annotations,
  }, () => result(async () => json({ categories: (await source.catalogue()).categories })));

  server.registerTool("search_inspiration", {
    description: "Find Arabic website designs by name, slug or category keywords. Use an empty query to browse.",
    inputSchema: { query: z.string().trim().max(250).describe("Arabic or English keywords, or an empty string to browse"), category, limit },
    annotations,
  }, ({ query, category, limit }) => result(async () => json({ results: await search(query, category, limit) })));

  server.registerTool("recommend_inspiration", {
    description: "Shortlist Ilham references by matching a project brief against titles, categories and verified editorial topics. Matched terms explain relevance.",
    inputSchema: { description: z.string().trim().min(1).max(1200).describe("Project brief with concrete industry and audience keywords"), category, limit },
    annotations,
  }, ({ description, category, limit }) => result(async () => {
    const results = await search(description, category, limit);
    return json({
      results,
      ...(results.length ? {} : { note: "No lexical matches. Try a specific industry keyword or browse a category with search_inspiration." }),
    });
  }));

  server.registerTool("get_website", {
    description: "Read an Ilham entry's published description, original website URL, fonts, technologies, palette, and screenshot indexes.",
    inputSchema: { slug }, annotations,
  }, ({ slug }) => result(async () => json({ website: await source.website(slug) })));

  server.registerTool("view_screenshot", {
    description: "Return a published gallery screenshot as native MCP image content for visual analysis.",
    inputSchema: { slug, index: z.number().int().min(0).max(100).default(0).describe("Zero-based gallery index from get_website") },
    annotations,
  }, ({ slug, index }) => result(async () => {
    if (!screenshotsEnabled) throw new SourceError("This deployment has disabled inline screenshot delivery.");
    const { shot, bytes, mimeType, width, height } = await source.screenshot(slug, index);
    let data = "";
    // Each full chunk ends on a three-byte boundary, so only the last can pad.
    for (let offset = 0; offset < bytes.length; offset += 24_576) {
      data += btoa(String.fromCharCode(...bytes.subarray(offset, offset + 24_576)));
    }
    return {
      content: [
        { type: "text", text: `${shot.alt ?? "Ilham gallery screenshot"} (${width} × ${height})\n${shot.url}` },
        { type: "image", mimeType, data },
      ],
    };
  }));

  return server;
}
