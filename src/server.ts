import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { glossary, glossaryCategories, glossaryCategoryIds } from "../shared/glossary";
import { arabicDesignAdvice, rtlGuidance, rtlTopicIds } from "../shared/rtl";
import { origin, slugPattern, SourceError, type Category, type Entry } from "./parse";
import { purposeIds, purposesOf, type PurposeId } from "./purposes";
import { hasPurposeWord, hasStyleWord, matchCategories, mentionsFonts, normalize, rank, rankFonts, searchGlossary, unmatchedTerms } from "./search";
import type { createSource } from "./source";
import { styleIds, stylesOf, type StyleId } from "./styles";

const slug = z.string().trim().max(200).describe("Website slug returned by search, or its Ilham gallery URL");
const fontSlug = z.string().trim().max(200).describe("Font slug returned by list_fonts, or its Ilham font URL");
// Agents often ask for "50" or paste a gallery link. Both have one sensible reading, so accept them.
function countUpTo(max: number, fallback: number, noun: string) {
  return z.number().int().min(1).default(fallback).describe(`Number of ${noun}, up to ${max}. Larger values return ${max}.`);
}

function toSlug(value: string, section: "websites" | "fonts") {
  const path = `${origin}/${section}/`;
  const slug = value.startsWith(path) ? value.slice(path.length).replace(/\/$/, "") : value;
  if (!slugPattern.test(slug)) {
    throw new SourceError(`Use a slug such as "${section === "websites" ? "nashra" : "ibm-plex-sans-arabic"}" or its ${path} URL.`, "INVALID_SLUG");
  }
  return slug;
}

const category = z.string().trim().min(1).max(80).optional().describe([
  "Browse one Ilham category. To find a kind of business, prefer purposes. Every website in it is a match, best first, unless styles narrow it.",
  "Slugs: sas (web apps, dashboards, platforms), coaching (training, consulting, session booking), agency (creative and marketing studios), personal (portfolios, freelancers, photographers), tech (technology and AI companies), culture (arts, events, magazines, nonprofits), finance-business (finance, investment, corporate), real-estate (property, architecture, interiors), tourism (travel, hospitality), retail (a few logistics and car businesses, no online shops yet), education (courses, schools), food (one entry), healthcare (none yet). Call list_categories for current counts.",
].join(" "));
const styles = z.array(z.enum(styleIds)).max(4).optional().describe("Look, mood, or main colors the user wants, translated to these values. With purposes, they put the closest look first. On their own, only websites with at least half of them are returned. Labels are Ilham MCP's own reading of each first screenshot");
const purposes = z.array(z.enum(purposeIds)).max(4).optional().describe("The best way to find a kind of business. Choose what the website is for, and add close substitutes when the exact business is missing: a perfume shop is gifts, beauty, jewelry; a clinic is health, therapy, booking; a law firm is consulting, booking; a wedding photographer is video, portfolio; furniture moving is logistics. Searches every category, so omit category. Combine with styles to put the closest look first. Labels are Ilham MCP's own reading of each first screenshot");
const limit = countUpTo(20, 8, "references");
const annotations = { readOnlyHint: true, openWorldHint: true };
const localAnnotations = { readOnlyHint: true, openWorldHint: false };

type ImageBlock = Extract<CallToolResult["content"][number], { type: "image" }>;

function imageBlock(bytes: Uint8Array, mimeType: string): ImageBlock {
  let data = "";
  // Each full chunk ends on a three-byte boundary, so only the last can pad.
  for (let offset = 0; offset < bytes.length; offset += 24_576) {
    data += btoa(String.fromCharCode(...bytes.subarray(offset, offset + 24_576)));
  }
  return { type: "image", mimeType, data };
}

const previewCount = 3;
const imageBudget = 2 * 1024 * 1024;

function includePreviews(fallback: boolean) {
  return z.boolean().default(fallback).describe(`Attach the first screenshot of the top ${previewCount} results as images, so you can see them before choosing`);
}

function json(data: Record<string, unknown>): CallToolResult {
  return { structuredContent: data, content: [{ type: "text", text: JSON.stringify(data) }] };
}

function errorDetails(error: unknown) {
  if (!(error instanceof SourceError)) {
    return { code: "SOURCE_ERROR", message: "The upstream response could not be processed. Try again later." };
  }
  return {
    code: error.code,
    message: error.message,
    ...(error.retryAfterSeconds === undefined ? {} : { retryAfterSeconds: error.retryAfterSeconds }),
  };
}

async function result(work: () => Promise<CallToolResult>): Promise<CallToolResult> {
  try {
    return await work();
  } catch (error) {
    const details = errorDetails(error);
    return { ...json({ error: details }), isError: true, content: [{ type: "text", text: details.message }] };
  }
}

function countByCategory(categories: Category[], entries: Entry[]) {
  return categories.map(item => ({ ...item, websiteCount: entries.filter(entry => entry.category?.slug === item.slug).length }));
}

// Categories with a comparable user task, such as booking, for the ones that are small or empty.
const related: Record<string, string[]> = {
  healthcare: ["coaching"], education: ["coaching"], food: ["tourism"], retail: ["tourism", "culture"],
};

// Tell the agent when the catalogue is thin or part of the request went unmatched.
function searchNote(input: {
  categories: ReturnType<typeof countByCategory>;
  query: string;
  selected: Category | undefined;
  total: number;
  siteMatch: boolean;
  anyMatch: boolean;
  unmatched: string[];
}) {
  const { categories, query, selected, total, siteMatch, anyMatch, unmatched } = input;
  const wanted = selected ? [selected] : matchCategories(categories, query);
  const empty = wanted.filter(item => categories.some(({ slug, websiteCount }) => slug === item.slug && !websiteCount));
  const notes: string[] = [];
  if (empty.length) notes.push(`Ilham lists no websites in ${empty.map(item => `${item.slug} (${item.name})`).join(", ")} yet.`);
  else if (!total) notes.push("No matches. Try one or two subject keywords in Arabic or English. Use the styles field for a look, mood, or color, and list_fonts for typefaces.");
  const unranked = Boolean(selected && total && !anyMatch && unmatched.length);
  if (unranked) notes.push(`No website here matched the request's words (${unmatched.slice(0, 8).join(", ")}), so these are not ranked by relevance. Check the screenshots before suggesting them.`);
  else if (total && unmatched.length && !siteMatch) notes.push(`These match by category or style only. Nothing matched: ${unmatched.slice(0, 8).join(", ")}.`);
  if (total && total < 3) notes.push(`Only ${total} ${total === 1 ? "match" : "matches"}.`);
  if (total < 3 || empty.length || (unmatched.length && !siteMatch)) {
    const near = new Set(wanted.flatMap(item => related[item.slug] ?? []));
    const alternatives = categories.filter(item => item.websiteCount && !wanted.some(({ slug }) => slug === item.slug))
      .sort((a, b) => Number(near.has(b.slug)) - Number(near.has(a.slug)) || b.websiteCount - a.websiteCount)
      .map(item => `${item.slug} (${item.websiteCount})`).join(", ");
    if (alternatives) notes.push(`If these do not fit, call again with purposes that have a similar user task, or browse a category: ${alternatives}.`);
  }
  return notes.join(" ");
}

type Request = { query: string; category?: string; styles?: StyleId[]; purposes?: PurposeId[]; limit: number; includeImages: boolean };

export function createServer(source: ReturnType<typeof createSource>, screenshotsEnabled = true) {
  const server = new McpServer({ name: "ilham-mcp", version: "1.0.0" }, {
    instructions: "Discover Arabic-first website and typography references curated by Ilham. Start with recommend_inspiration and the purposes closest to the user's project, plus styles when they describe a look or mood; it shows screenshots of its top matches. You can also use search_inspiration for a name or keyword, list_fonts and get_font to explore Arabic fonts, lookup_design_term for bilingual design vocabulary, get_rtl_guidance for practical RTL checks, compare_references to compare two or three references, and view_screenshot to inspect visual evidence. Font, technology, and palette metadata is published by Ilham, while purpose and style labels, lookup_design_term, and get_rtl_guidance are original Ilham MCP guidance; distinguish both from your own observations. Cite the Ilham gallery page for references you use and create original work.",
  });

  async function search({ query, category: facet, styles: wantedStyles, purposes: wantedPurposes, limit }: Request) {
    const count = Math.min(limit, 20);
    const catalogue = await source.catalogue();
    const selected = facet && catalogue.categories.find(item =>
      item.slug.toLowerCase() === facet.toLowerCase() || normalize(item.name) === normalize(facet));
    if (facet && !selected) {
      throw new SourceError(`Unknown category. Use one of: ${catalogue.categories.map(item => item.slug).join(", ")}.`, "UNKNOWN_CATEGORY");
    }
    const matches = rank(catalogue.entries, query, selected || undefined, catalogue.entries.length, wantedStyles, wantedPurposes);
    const unmatched = unmatchedTerms(matches, query);
    const siteMatch = matches.some(item => item.matchScope === "site" || (item.matchScope === "purpose" && item.matchedTerms.length));
    const note = searchNote({
      categories: countByCategory(catalogue.categories, catalogue.entries), query, selected: selected || undefined,
      total: matches.length, siteMatch: siteMatch || Boolean(wantedPurposes?.length && matches.length),
      anyMatch: matches.some(item => item.matchedTerms.length), unmatched,
    });
    const notes = note ? [note] : [];
    if (unmatched.length && matches.slice(0, count).some(item => item.matchScope === "purpose")) {
      notes.unshift(`Some results match by purpose only. Nothing matched: ${unmatched.slice(0, 8).join(", ")}. Present results with matchScope "purpose" as doing a similar job, not as the same business.`);
    }
    if (mentionsFonts(query) && !note?.includes("list_fonts")) notes.push("For typefaces, call list_fonts.");
    if (wantedPurposes?.length || (!selected && hasPurposeWord(query))) {
      const unlabelled = catalogue.entries.filter(entry => !purposesOf(entry.slug).length).length;
      if (wantedPurposes?.length && !matches.length) notes.unshift(`No website is labelled ${wantedPurposes.join(" or ")}. Try other purposes.`);
      if (unlabelled) notes.push(`${unlabelled} ${unlabelled === 1 ? "website has" : "websites have"} no purpose labels yet, so this search may miss ${unlabelled === 1 ? "it" : "them"}.`);
    }
    if (!wantedPurposes?.length && (wantedStyles?.length || (!selected && hasStyleWord(query)))) {
      // The catalogue grows without us, so say when a new website could not be considered.
      const unlabelled = catalogue.entries.filter(entry => (!selected || entry.category?.slug === selected.slug) && !stylesOf(entry.slug).length).length;
      if (wantedStyles?.length && !matches.length) notes.unshift(`No website ${selected ? `in ${selected.slug} ` : ""}is labelled ${wantedStyles.join(" or ")}. Try other styles${selected ? " or omit category" : ""}.`);
      if (unlabelled) notes.push(`${unlabelled} ${unlabelled === 1 ? "website has" : "websites have"} no style labels yet, so this search may miss ${unlabelled === 1 ? "it" : "them"}.`);
    }
    return {
      total: matches.length, results: matches.slice(0, count),
      ...(unmatched.length ? { unmatchedTerms: unmatched } : {}), ...(notes.length ? { note: notes.join(" ") } : {}),
    };
  }

  async function searchResult(request: Request, extra: Record<string, unknown> = {}) {
    const found = { ...await search(request), ...extra };
    if (!request.includeImages || !screenshotsEnabled) return json(found);
    const images: ImageBlock[] = [];
    const previews: Array<{ slug: string; imagePosition: number; url: string }> = [];
    const issues: Array<{ slug: string; stage: "image" } & ReturnType<typeof errorDetails>> = [];
    let remaining = imageBudget;
    for (const entry of found.results.slice(0, previewCount)) {
      try {
        const { url, bytes, mimeType } = await source.preview(entry.thumbnailUrl);
        if (bytes.length > remaining) throw new SourceError("Preview image budget reached.");
        remaining -= bytes.length;
        previews.push({ slug: entry.slug, imagePosition: images.length, url });
        images.push(imageBlock(bytes, mimeType));
      } catch (error) {
        // The references are still useful when a picture is not available.
        issues.push({ slug: entry.slug, stage: "image", ...errorDetails(error) });
      }
    }
    const response = json({ ...found, previews, ...(issues.length ? { issues } : {}) });
    return { ...response, content: [...response.content, ...images] };
  }

  server.registerTool("list_categories", {
    description: "List Ilham's website categories with Arabic names, stable slugs, and how many websites each one has.",
    inputSchema: {}, annotations,
  }, () => result(async () => {
    const { categories, entries } = await source.catalogue();
    return json({ totalWebsites: entries.length, categories: countByCategory(categories, entries) });
  }));

  server.registerTool("search_inspiration", {
    description: "Find Arabic website designs by name, slug or category keywords. Pass purposes for a kind of business and styles for a look, mood, or color. Use an empty query to browse.",
    inputSchema: { query: z.string().trim().max(250).describe("Arabic or English keywords, or an empty string to browse"), purposes, styles, category, limit, includeImages: includePreviews(false) },
    annotations,
  }, request => result(() => searchResult(request)));

  server.registerTool("recommend_inspiration", {
    description: "Shortlist Ilham references by matching a project brief against titles, purposes, styles, and categories, with screenshots of the top matches. Pass purposes for the kind of business, and styles when the user describes a look, mood, or color. Matched and unmatched terms explain relevance.",
    inputSchema: { description: z.string().trim().min(1).max(1200).describe("Project brief with concrete industry and audience keywords"), purposes, styles, category, limit, includeImages: includePreviews(true) },
    annotations,
  }, ({ description, ...request }) => result(() => searchResult({ ...request, query: description }, { arabicDesignAdvice })));

  server.registerTool("get_website", {
    description: "Read an Ilham entry's published description, original website URL, fonts, technologies, palette, and screenshot indexes.",
    inputSchema: { slug }, annotations,
  }, ({ slug }) => result(async () => json({ website: await source.website(toSlug(slug, "websites")) })));

  server.registerTool("list_fonts", {
    description: "Find Arabic fonts used by Ilham references, with website counts and Ilham font page URLs. Use an empty query to list the most-used fonts.",
    inputSchema: {
      query: z.string().trim().max(120).default("").describe("Font name or slug keywords, or an empty string to list popular fonts"),
      limit: countUpTo(50, 20, "fonts"),
    },
    annotations,
  }, ({ query, limit }) => result(async () => {
    const all = await source.fonts();
    const fonts = rankFonts(all, query, Math.min(limit, 50));
    return json({
      totalFonts: all.length, fonts,
      ...(fonts.length ? {} : { note: "No font matches. Font names use Latin letters, such as \"kufi\" or \"plex\". Use an empty query for the most-used fonts." }),
    });
  }));

  server.registerTool("get_font", {
    description: "Read a font's Ilham page description and the websites in Ilham that use it, with gallery links and thumbnails.",
    inputSchema: { slug: fontSlug }, annotations,
  }, ({ slug }) => result(async () => json({ font: await source.font(toSlug(slug, "fonts")) })));

  server.registerTool("lookup_design_term", {
    description: "Look up Arabic and English web and product design vocabulary with short bilingual definitions and RTL usage notes. Use an empty query to browse terms, or filter by category.",
    inputSchema: {
      query: z.string().trim().max(120).default("").describe("Arabic or English design term, alias, or keyword, or an empty string to browse"),
      category: z.enum(glossaryCategoryIds).optional().describe("Optional category filter: layout, typography, rtl, or interface"),
      limit: countUpTo(50, 10, "terms"),
    },
    annotations: localAnnotations,
  }, ({ query, category, limit }) => result(async () => {
    const pool = category ? glossary.filter(term => term.category === category) : glossary;
    const terms = searchGlossary(pool, query, Math.min(limit, 50));
    return json({
      origin: "Ilham MCP",
      categories: glossaryCategories,
      totalTerms: pool.length,
      terms,
      ...(terms.length ? {} : { note: `No term matches. Use an empty query with limit ${pool.length} to browse every term.` }),
    });
  }));

  server.registerTool("get_rtl_guidance", {
    description: "Get practical RTL guidance for Arabic web interfaces covering document direction, layout, typography, mixed text, icons, forms, and testing. Omit topic to return all topics.",
    inputSchema: {
      topic: z.enum(rtlTopicIds).optional().describe("Optional topic filter: document, layout, typography, bidi, icons, forms, or testing"),
    },
    annotations: localAnnotations,
  }, ({ topic }) => result(async () => {
    const topics = topic ? rtlGuidance.filter(item => item.id === topic) : rtlGuidance;
    return json({ origin: "Ilham MCP", topics });
  }));

  server.registerTool("compare_references", {
    description: "Compare two or three Ilham references, with shared fonts and optional native screenshots in input order.",
    inputSchema: {
      slugs: z.array(slug).min(2).max(3),
      includeImages: z.boolean().default(false).describe("Include the first available gallery screenshot per reference within a 2 MiB raw image budget"),
    },
    annotations,
  }, ({ slugs, includeImages }) => result(async () => {
    const references = new Set(slugs.map(item => toSlug(item, "websites")));
    if (references.size < slugs.length) throw new SourceError("Use two or three different websites.", "INVALID_SLUG");
    const sites: Array<Awaited<ReturnType<typeof source.website>>> = [];
    const issues: Array<{ slug: string; stage: "detail" | "image" } & ReturnType<typeof errorDetails>> = [];
    for (const reference of references) {
      try {
        sites.push(await source.website(reference));
      } catch (error) {
        if (!(error instanceof SourceError)) throw error;
        issues.push({ slug: reference, stage: "detail", ...errorDetails(error) });
      }
    }

    const images: ImageBlock[] = [];
    const previews: Array<{ slug: string; index: number; imagePosition: number; url: string }> = [];
    let remaining = imageBudget;
    if (includeImages) {
      for (const site of sites) {
        const shot = site.screenshots[0];
        try {
          if (!screenshotsEnabled) throw new SourceError("Inline screenshots are disabled.");
          if (!shot) throw new SourceError("No supported gallery screenshot is available.", "SCREENSHOT_NOT_FOUND");
          if (remaining === 0) throw new SourceError("Comparison image budget reached.");
          const { bytes, mimeType } = await source.screenshot(site.slug, shot.index);
          if (bytes.length > remaining) throw new SourceError("Comparison image budget reached.");
          remaining -= bytes.length;
          previews.push({ slug: site.slug, index: shot.index, imagePosition: images.length, url: shot.url });
          images.push(imageBlock(bytes, mimeType));
        } catch (error) {
          if (!(error instanceof SourceError)) throw error;
          issues.push({ slug: site.slug, stage: "image", ...errorDetails(error) });
        }
      }
    }

    const sharedFonts = sites.length >= 2
      ? sites[0].fonts.filter(font => sites.every(site => site.fonts.includes(font)))
      : [];
    const response = json({ sites, sharedFonts, previews, issues });
    return { ...response, content: [...response.content, ...images], isError: sites.length < 2 };
  }));

  server.registerTool("view_screenshot", {
    description: "Return a published gallery screenshot as native MCP image content for visual analysis.",
    inputSchema: { slug, index: z.number().int().min(0).max(100).default(0).describe("Zero-based gallery index from get_website") },
    annotations,
  }, ({ slug, index }) => result(async () => {
    if (!screenshotsEnabled) throw new SourceError("This deployment has disabled inline screenshot delivery.");
    const { shot, bytes, mimeType, width, height, pageUrl } = await source.screenshot(toSlug(slug, "websites"), index);
    return {
      content: [
        { type: "text", text: `${shot.alt ?? "Ilham gallery screenshot"} (${width} × ${height})\nGallery: ${pageUrl}\nImage: ${shot.url}` },
        imageBlock(bytes, mimeType),
      ],
    };
  }));

  return server;
}
