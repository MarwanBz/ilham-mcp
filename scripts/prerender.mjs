import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";
import { glossary, render, toolDocs } from "../dist/server/entry-server.js";

const site = new URL(process.env.SITE_URL ?? "https://ilham-mcp.vercel.app").origin;
const mcpEndpoint = new URL(process.env.MCP_ENDPOINT ?? "https://ilham-mcp.kaka-mer1998.workers.dev/mcp").href;
const webDir = fileURLToPath(new URL("../dist/web/", import.meta.url));
const pages = [
  {
    path: "/",
    file: "index.html",
    lang: "ar",
    dir: "rtl",
    title: "Ilham MCP — مراجع تصميم عربية وRTL لوكلاء البرمجة",
    description: "خادم MCP مجاني يساعد Coding Agent على استكشاف تصاميم مواقع عربية حقيقية، ومقارنة الخطوط واتجاه RTL، وفتح اللقطات قبل بناء واجهتك.",
  },
  {
    path: "/for-agents",
    file: "for-agents.html",
    lang: "en",
    dir: "ltr",
    title: "For AI agents — Ilham MCP",
    description: "How AI coding agents can use Ilham MCP for Arabic-first website design, RTL, and typography references: workflow, citation guidance, limits, and endpoint.",
  },
  {
    path: "/glossary",
    file: "glossary.html",
    lang: "ar",
    dir: "rtl",
    title: "قاموس مصطلحات تصميم الويب وRTL — Ilham MCP",
    description: "قاموس عربي وإنجليزي مختصر لمصطلحات التصميم واتجاه RTL: التخطيط، الخطوط، النصوص المختلطة، والمكوّنات، مع ملاحظات عملية لكل مصطلح.",
  },
  {
    path: "/rtl-guide",
    file: "rtl-guide.html",
    lang: "ar",
    dir: "rtl",
    title: "دليل RTL لواجهات الويب العربية — Ilham MCP",
    description: "دليل عملي لبناء واجهات عربية من اليمين إلى اليسار: اتجاه المستند، التخطيط، الخط العربي، النص المختلط، الأيقونات، النماذج، والاختبار.",
  },
  {
    path: "/about",
    file: "about.html",
    lang: "ar",
    dir: "rtl",
    title: "عن Ilham MCP: المصادر والمنهجية والحدود",
    description: "تعرّف على Ilham MCP: مصادر بيانات إلهام المنشورة، أدلة المصطلحات وRTL الأصلية، منطق اختيار النتائج، الاستقلالية، والحدود والاستشهاد.",
    schemaType: "AboutPage",
  },
  {
    path: "/tools",
    file: "tools.html",
    lang: "ar",
    dir: "rtl",
    title: "أدوات Ilham MCP: مراجع عربية وخطوط ومصطلحات وRTL",
    description: "دليل أدوات Ilham MCP العشر للبحث عن مراجع مواقع عربية، ومقارنتها وفحص لقطاتها، واستكشاف الخطوط والمصطلحات وإرشادات RTL.",
    schemaType: "CollectionPage",
  },
  {
    path: "/examples",
    file: "examples.html",
    lang: "ar",
    dir: "rtl",
    title: "أمثلة عملية لاستخدام Ilham MCP — مراجع عربية وRTL",
    description: "ثلاثة أمثلة عملية لاستخدام Ilham MCP في تصميم موقع عقاري ومتجر إلكتروني وموقع وكالة: موجز جاهز للنسخ، مراجع من إلهام، وأسئلة توجّه الوكيل.",
    schemaType: "CollectionPage",
  },
];

const escapeHtml = value => value.replace(/[&<>"]/g, character => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[character]
));

const ogImage = new URL("/og.png", site).href;

const markdownPath = page => (page.path === "/" ? "/index.md" : `${page.path}.md`);

// Converts the prerendered <main> content into plain Markdown for agents that prefer text over HTML.
function toMarkdown(page, html) {
  const $ = cheerio.load(html);
  const inline = node => $(node).clone().find("script,style,svg,button").remove().end().html()
    .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, text) => `[${text.replace(/<[^>]+>/g, "")}](${new URL(href, site).href})`)
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/g, (_, text) => `\`${text.replace(/<[^>]+>/g, "")}\``)
    .replace(/<br\s*\/?>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();
  const lines = [`# ${page.title}`, "", `> ${page.description}`, "", `Source: ${pageUrl(page.path)}`, ""];
  $("main").find("h1,h2,h3,h4,p,li,pre").each((_, node) => {
    const tag = node.tagName;
    if (tag === "pre") return void lines.push("```", $(node).text().trim(), "```", "");
    const text = inline(node);
    if (!text) return;
    if (tag === "li") return void lines.push(`- ${text}`);
    if (/^h[1-4]$/.test(tag)) return void lines.push("", `${"#".repeat(Math.max(2, Number(tag[1])))} ${text}`, "");
    lines.push(text, "");
  });
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

function pageUrl(path) {
  return new URL(path, site).href;
}

function structuredData(page) {
  const url = pageUrl(page.path);
  const website = {
    "@type": "WebSite",
    "@id": `${site}/#website`,
    name: "Ilham MCP",
    alternateName: ["إلهام MCP", "Ilham MCP"],
    url: `${site}/`,
    inLanguage: "ar",
  };
  const software = {
    "@type": "SoftwareApplication",
    "@id": `${site}/#software`,
    name: "Ilham MCP",
    alternateName: "إلهام MCP",
    applicationCategory: "DeveloperApplication",
    applicationSubCategory: "Model Context Protocol server",
    operatingSystem: "Web",
    url: `${site}/`,
    isAccessibleForFree: true,
    featureList: [
      "Search Arabic website design references",
      "Recommend references from a project brief",
      "Compare up to three references and shared fonts",
      "Read published fonts and technologies",
      "Find Arabic fonts used in references",
      "Look up bilingual Arabic and English design vocabulary",
      "Get practical RTL guidance for Arabic interfaces",
      "Inspect gallery screenshots",
    ],
  };
  if (page.path === "/") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        { ...website, description: page.description },
        { ...software, url, description: page.description, isPartOf: { "@id": `${site}/#website` } },
      ],
    };
  }
  return {
    "@context": "https://schema.org",
    "@type": page.schemaType ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: page.lang,
    isPartOf: { ...website, description: "Arabic-first design references for coding agents" },
    about: software,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Ilham MCP", item: `${site}/` },
        { "@type": "ListItem", position: 2, name: page.title, item: url },
      ],
    },
    ...(page.path === "/glossary" && {
      mainEntity: {
        "@type": "DefinedTermSet",
        "@id": `${url}#terms`,
        name: "مصطلحات تصميم الويب وRTL",
        inLanguage: ["ar", "en"],
        hasDefinedTerm: glossary.map(term => ({
          "@type": "DefinedTerm",
          name: term.ar,
          alternateName: term.en,
          description: term.definitionAr,
          inDefinedTermSet: `${url}#terms`,
        })),
      },
    }),
    ...(page.path === "/tools" && {
      mainEntity: {
        "@type": "ItemList",
        name: "Ilham MCP tools",
        numberOfItems: toolDocs.length,
        itemListElement: toolDocs.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          description: tool.summaryEn,
        })),
      },
    }),
  };
}

function head(page) {
  const url = pageUrl(page.path);
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const jsonLd = JSON.stringify(structuredData(page)).replace(/</g, "\\u003c");
  return [
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" type="text/markdown" href="${pageUrl(markdownPath(page))}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Ilham MCP" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${page.lang === "ar" ? "ar_AR" : "en_US"}" />`,
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Ilham MCP: Arabic and RTL design references for AI coding agents" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${ogImage}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join("\n    ");
}

const template = await readFile(join(webDir, "index.html"), "utf8");
const root = '<div id="root"></div>';
if (!template.includes(root)) throw new Error("Could not find the root element in dist/web/index.html");

for (const page of pages) {
  const html = template
    .replace('<html lang="ar" dir="rtl"', `<html lang="${page.lang}" dir="${page.dir}"`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(page.description)}" />`)
    .replace("</head>", `    ${head(page)}\n  </head>`)
    .replace(root, `<div id="root">${render(page.path)}</div>`);
  await writeFile(join(webDir, page.file), html);
  await writeFile(join(webDir, markdownPath(page).slice(1)), toMarkdown(page, html));
  console.log(`Prerendered ${page.path}`);
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(page => `  <url>\n    <loc>${pageUrl(page.path)}</loc>\n  </url>`),
  "</urlset>",
  "",
].join("\n");

const robots = [
  "User-agent: *",
  "Allow: /",
  "",
  "# Public pages may be crawled, indexed, and cited.",
  `Sitemap: ${site}/sitemap.xml`,
  "",
].join("\n");

const llms = `# Ilham MCP

> Ilham MCP is an independent, unofficial, free MCP server that lets coding agents explore Arabic-first website designs curated by Ilham, look up Arabic fonts and bilingual design vocabulary, compare published typography and technology metadata, and open gallery screenshots.

Use it when a user is designing an Arabic website or an RTL interface and needs real references to study. Treat the catalogue as reference material, inspect screenshots when visual evidence matters, and create original work. The catalogue, screenshots, fonts, and featured websites belong to Ilham and their respective owners.

## Start

- [Agent briefing](${site}/for-agents): When to use Ilham MCP, a recommended tool workflow, citation guidance, and honest limits.
- [Arabic setup guide](${site}/): Install the remote MCP server in Codex, Claude Code, Cursor, OpenCode, or Antigravity, and copy a bilingual example prompt.
- [Arabic design glossary](${site}/glossary): Arabic and English web and RTL design terms with definitions and usage notes.
- [Arabic RTL guide](${site}/rtl-guide): Practical guidance for document direction, layout, typography, mixed text, icons, forms, and testing.
- [About and methodology](${site}/about): Data sources, lexical selection, independence, attribution, and honest limits.
- [Tool reference](${site}/tools): All ten MCP tools with Arabic documentation and request examples.
- [Worked examples](${site}/examples): Three Arabic briefs for real estate, retail, and agency sites with prompts, starting references, and agent questions.
- [Full text](${site}/llms-full.txt): Every page below in a single Markdown file.
- Every page above also has a Markdown copy: append \`.md\` to the path (the home page is \`${site}/index.md\`).
- [MCP server card](${site}/.well-known/mcp/server-card.json): Machine-readable endpoint, transport, and tool summary.
- MCP endpoint: ${mcpEndpoint} (Streamable HTTP, stateless POST). No account or API key is required.

## Tools

- \`list_categories\`: List Ilham categories with Arabic names and stable slugs.
- \`search_inspiration\`: Search Arabic website designs by name, slug, or category keywords. Use an empty query to browse.
- \`recommend_inspiration\`: Shortlist references matched to a concrete project brief, with the matched terms explained.
- \`get_website\`: Read an entry's published description, original website URL, fonts, technologies, palette, and screenshot indexes.
- \`list_fonts\`: Find Arabic fonts used by Ilham references, with website counts and Ilham font page URLs.
- \`get_font\`: Read a font's Ilham page description and the websites in Ilham that use it.
- \`lookup_design_term\`: Look up Arabic and English design vocabulary with bilingual definitions and RTL usage notes.
- \`get_rtl_guidance\`: Get original RTL guidance for Arabic interfaces, optionally filtered to document direction, layout, typography, bidi, icons, forms, or testing.
- \`compare_references\`: Compare two or three references, their shared fonts, and optional first screenshots.
- \`view_screenshot\`: Open one gallery screenshot as an image for visual inspection.

## Limits

- Search and recommendations use lexical matching, not visual similarity or a persistent index.
- A still screenshot cannot establish responsive behavior, animation, keyboard access, or accessibility.
- Font and technology labels reflect Ilham's listing at fetch time.
- Glossary definitions and RTL guidance are original Ilham MCP content, separate from Ilham's published catalogue metadata.
- The public endpoint is rate-limited and screenshots are bounded in size.
`;

const tools = [...llms.matchAll(/^- `(\w+)`: (.+)$/gm)].map(([, name, description]) => ({ name, description }));
const serverCard = {
  // Draft MCP server-card shape; fields may change as the specification settles.
  serverInfo: { name: "ilham-mcp", title: "Ilham MCP", version: "1.0.0" },
  description: "Free, unofficial MCP server for Arabic-first website design references, fonts, and RTL guidance.",
  documentationUrl: `${site}/for-agents`,
  transport: { type: "streamable-http", url: mcpEndpoint },
  authentication: { required: false },
  tools,
};
await mkdir(join(webDir, ".well-known/mcp"), { recursive: true });
await writeFile(join(webDir, ".well-known/mcp/server-card.json"), `${JSON.stringify(serverCard, null, 2)}\n`);
// One-file copy of every page for agents that want the whole site in a single fetch.
const fullPages = await Promise.all(pages.map(page => readFile(join(webDir, markdownPath(page).slice(1)), "utf8")));
await writeFile(join(webDir, "llms-full.txt"), `${llms}\n---\n\n${fullPages.join("\n---\n\n")}`);
await writeFile(join(webDir, "sitemap.xml"), sitemap);
await writeFile(join(webDir, "robots.txt"), robots);
await writeFile(join(webDir, "llms.txt"), llms);
console.log("Wrote robots.txt, sitemap.xml, and llms.txt");
