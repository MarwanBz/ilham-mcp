# Research and decisions

Observed on 2026-12-03 with ordinary public HTTP requests.

## Reference implementations

| Repository and inspected revision | Patterns reviewed |
| --- | --- |
| [Awwwards-mcp](https://github.com/INSANE0777/Awwwards-mcp/tree/e31f43f), MIT | `src/awwwards.ts` builds facet requests, separates page and CDN fetching, and distinguishes blocked, transient, and timeout failures. Its SQLite cache and live capture support a larger catalogue and aren't needed for the current Ilham index. |
| [inspo](https://github.com/Nutlope/inspo/tree/022f809), MIT | `apps/mcp/src/http-handler.ts` uses the SDK's Web Standard Streamable HTTP transport. `inline-images.ts` bounds bytes and returns native image blocks. Search and gallery share a ranker, with separately seeded screenshots and metadata described in SEEDING.md. |
| [firecrawl-mcp-server](https://github.com/firecrawl/firecrawl-mcp-server/tree/85e50c3), MIT | `src/mcp/runtime.ts` implements stateless Streamable HTTP with fresh transport and server instances. `tool-output.ts` and `recovery.ts` show structured results and actionable rate-limit and connection failures. |
| [awwwards-skills](https://github.com/INSANE0777/awwwards-skills/tree/d322737), MIT | The inspiration skill converts a brief into search facets, shortlists references, inspects visual evidence, then synthesizes a direction. |

Each repository's checked-out LICENSE was verified. This project implements those patterns independently and incorporates no source or assets from the repositories. The [Agent Skills specification](https://agentskills.io/specification) defines the skill directory and frontmatter.

## Ilham's public surface

- [robots.txt](https://ilham.io/robots.txt) allowed all paths and linked the [sitemap](https://ilham.io/sitemap.xml). The sitemap contained 183 website URLs and 13 category URLs. The [homepage](https://ilham.io/) rendered cards for the same 183 entries and links with Arabic category names. The [technology category](https://ilham.io/category/tech/) had JSON-LD for its collection and item URLs but omitted individual titles from the item list.
- [Nashra](https://ilham.io/websites/nashra/), [Bynh](https://ilham.io/websites/bynh/), and [Mahmoud Shehata](https://ilham.io/websites/mahmouduiux-framer/) expose breadcrumb JSON-LD, SEO descriptions, and server-rendered detail HTML with a visit link, listed font names, a build technology, colors, and ordered gallery images. Next.js appears as plain text on Nashra. Framer appears as a linked technology on Mahmoud's entry. The description on Nashra is editorial SEO copy. The page doesn't provide an independent design critique.
- The pages include Next.js hydration payloads. No documented public API, advertised RSS feed, or terms link surfaced on the inspected pages. The implementation avoids private endpoints and hydration formats. Public visibility does not grant a license to reuse designs.
- In this environment the gallery's `ilham.b-cdn.net/screenshots/nashra.webp` URL issued a 308 to [Ilham's screenshot route](https://ilham.io/screenshots/nashra.webp), which returned a 110,112-byte WebP at 2048 × 2560. The adapter accepts only gallery URLs on those exact origins and screenshot paths, checks robots before requests, and validates redirects. Screenshot delivery can be disabled by the operator.

## Implementation decisions

Use the server-rendered homepage as the search index and fetch detail pages only on demand. The sitemap establishes observed coverage. If the homepage starts paginating, search covers only the rendered cards until the adapter is updated. Parse HTML with the Cheerio slim entry point, avoiding its Node HTTP client and encoding stack. Use public JSON-LD for breadcrumb category data where available. Use native MCP image blocks, fixed byte and dimension budgets, an in-memory TTL cache for metadata, and a stateless Worker with the SDK's Web Standard transport. No catalogue mirrors, captures, external AI services, or database are needed. The Worker bundles with Node compatibility enabled for SDK dependencies and is exercised locally through Wrangler.

## Turning references into design decisions

[Inspo's evidence builder](https://github.com/Nutlope/inspo/blob/022f809/apps/mcp/src/evidence.ts) measures what is common among results for a brief, counting each site once. It surfaces both common choices and outliers so the agent can choose which conventions to keep. Ilham can support a small qualitative version of that workflow. Compare the same design property on three sites before deciding whether to adopt it. Ilham's catalogue does not supply the computed layout, display type, or imagery tags used by inspo, so these observations come from viewing the screenshots.

[Awwwards' design brief](https://github.com/INSANE0777/Awwwards-mcp/blob/e31f43f/src/design-brief.ts) keeps source references and evidence availability alongside proposed decisions. Its [inspiration skill](https://github.com/INSANE0777/awwwards-skills/blob/d322737/skills/awwwards-inspiration/SKILL.md) shortlists across multiple directions and synthesizes a brief. For Ilham, attach a slug and screenshot index to each observation, then define an independent decision for the new site.

| Ilham evidence | How to use it |
| --- | --- |
| Category and title | Find two close peers and one adjacent reference with a similar user task. Compare recognizable conventions with different approaches. |
| Gallery images | Trace the reading order, hero message, primary action, typography scale, alignment, density, and repeated spacing. Compare corresponding sections and distinct sites. Record what is visible. |
| Font names | Make a type shortlist. Test with your Arabic headlines, long labels and mixed Arabic and Latin strings. Check licensing, language coverage and rendering separately. |
| Palette | Observe which screenshots use color for calls to action, status, or section boundaries. Choose a palette for your own brand and verify contrast. |
| Listed technology | Understand the reference's implementation context. Keep framework selection tied to the requirements of your own project. |
| Source URL | Cite the original and verify behavior through permitted public viewing when a design decision depends on it. |

For an Arabic invoicing product, search for `invoice` and `محاسبة`, then browse `sas` or `finance-business` if the title matches are sparse. Inspect how three relevant sites handle a primary action, proof, and Arabic type hierarchy. Use those observations to write an independent brief, for example a concise right-aligned headline, a single trial action, a product preview with realistic Arabic invoice data, and a typographic scale verified using your own content. Treat that example as a design hypothesis to test. Static screenshots cannot establish keyboard behavior, responsive layout, or the intended text direction inside a mixed-script component.

### A three-reference pass for invoicing

I inspected the first gallery image (index 0) of each reference. These observations describe the published crops.

| Reference | What the screenshot shows | Decision it informs |
| --- | --- | --- |
| [Daftra](https://ilham.io/websites/daftra/) | A centered, heavy Arabic headline and vivid trial action precede a wide dashboard preview. The preview makes a broad ERP promise concrete, though its many tiles compete for attention in the crop. | Show one focused Arabic invoice workflow with legible rows and totals. Use the broader dashboard further down if the product scope warrants it. |
| [Fatora](https://ilham.io/websites/fatora/) | A right-aligned benefit statement sits opposite product imagery. Compact proof marks sit close to the primary action, and a section boundary introduces the next product view. | Keep the Arabic message first in reading order. Place one substantiated proof point near the action, and use a clear spacing break before the next section. |
| [Nashra](https://ilham.io/websites/nashra/) | An adjacent SaaS reference with a restrained, mostly neutral first view. A short headline and compact action row give way to a framed product preview that carries much of the color. | Let authentic product content supply visual detail. Keep the surrounding page quiet enough for Arabic hierarchy and the trial action to remain clear. |

An original direction from these observations is a right-aligned promise about sending and tracking an invoice, one trial action, and a preview with realistic Arabic line items. Test long customer names, mixed Latin invoice IDs, and currency formatting in the prototype. The preview and proof should come from the new product.

## Bilingual relevance implementation

Inspo builds a lexical haystack from each screen's title, description, industry, components, typography, and other indexed attributes, then gives extra weight to specific fields. Its optional hybrid ranker adds a vector score. Ilham's public homepage exposes titles and categories, so the initial adaptation adds a small editorial vocabulary verified from individual reference screenshots. Site-level terms sort ahead of category-only terms, and `matchScope` makes that distinction visible to callers. The [Daftra](https://ilham.io/websites/daftra/) and [Fatora](https://ilham.io/websites/fatora/) tags address the observed invoicing query failure without introducing a separate index or embedding service. [Inspo search implementation](https://github.com/Nutlope/inspo/blob/022f809/packages/db/src/search.ts)

## Reference comparison implementation

Inspo resolves a batch of screen slugs, reports missing rows, intersects shared style tags, and associates native thumbnails with the comparison. Ilham resolves up to three distinct public entries, intersects their published font labels, and keeps the preview-to-site mapping explicit. Preview failures preserve useful metadata. The image budget is 2 MiB before base64 encoding, alongside the existing per-image limit. Ilham's source lacks observed spacing scales and layout tags, so those observations belong in the agent's analysis of the gallery. [Inspo comparison handler](https://github.com/Nutlope/inspo/blob/022f809/apps/mcp/src/tools.ts#L758)

## Cited brief workflow

Awwwards evaluates criterion coverage across the whole shortlist from recorded candidate evidence, then reports partial or inconclusive status when required criteria lack sufficient support. Its design brief carries evidence availability with source slugs. Ilham adapts this in the skill rather than the Worker. The agent inspects the available images, cites a gallery index for each observation, and records any unverified criterion before proposing an original RTL direction. [Awwwards shortlist decision code](https://github.com/INSANE0777/Awwwards-mcp/blob/e31f43f/src/shortlist/decide.ts#L235) · [Awwwards design brief](https://github.com/INSANE0777/Awwwards-mcp/blob/e31f43f/src/design-brief.ts)

## Tool error recovery

Firecrawl's recovery payload exposes a stable code, a human-readable message, and retry timing when available. Ilham keeps its existing human-readable tool errors and adds those fields to structured content. Comparison results also attach the same details to each failed reference. For upstream HTTP 429 and 503 responses, the reported delay comes from the Worker cooldown, which honors the upstream Retry-After header. [Firecrawl recovery implementation](https://github.com/firecrawl/firecrawl-mcp-server/blob/85e50c3/src/recovery.ts#L170)

## Ilham MCP gallery design

The gallery uses Ilham MCP as its source. Tend informed the concise Arabic wording and the choice of IBM Plex Sans Arabic. Nashra informed the typographic hierarchy and room around actual product imagery. Preznta informed the use of dark and light contrast to frame real screenshots. The combination is an original Arabic-first browsing and comparison interface. [Tend](https://ilham.io/websites/trytend/) · [Nashra](https://ilham.io/websites/nashra/) · [Preznta](https://ilham.io/websites/preznta/)

## Previews and short results

Inspo attaches a small thumbnail to every search result and returns a `count` with a `tip`, so an agent sees designs before it chooses. Ilham adapts this for a smaller catalogue: `recommend_inspiration` attaches screenshots of its top three results, `search_inspiration` does so on request, and both return `total`. Ilham publishes full-size images only, so three keeps the response and upstream load bounded. When fewer than three references match, a `note` names larger categories or says that the category is empty. Inspo's full-sentence searches also match fragments of words; Ilham ignores request words and matches whole ones, plus Arabic prefixes, common word forms, and the start of longer names. [Inspo search handler](https://github.com/Nutlope/inspo/blob/022f809/apps/mcp/src/tools.ts) · [Inspo ranker](https://github.com/Nutlope/inspo/blob/022f809/packages/db/src/search.ts)

## Installation-first website

Inspo's home page puts a copyable install command beside its explanation of the product. Ilham MCP follows that setup-first structure with Arabic instructions and tabs for the four supported clients. The title and sample prompt describe capabilities verified through the public Ilham MCP server. Its screenshot of Nashra and published Thmanyah Sans label show the kind of reference an agent receives. [Inspo](https://inspomcp.dev/) · [Nashra on Ilham](https://ilham.io/websites/nashra/)

Inspo's MCP page pairs the one-command installer with an "Ask your agent" tab: one prompt names the hosted endpoint, the server name, and a merge-don't-overwrite instruction, then asks the agent to verify the connection by listing tools. Client tabs carry short notes and a one-click Cursor deeplink. Ilham adapts both without the installer: the Arabic-first guide leads with an «اسأل وكيلك» tab whose bilingual prompt registers `ilham` at the Workers endpoint, merges into any existing config, and verifies with `list_categories`, and the Cursor tab adds the same style of deeplink. Ilham has no npm package, so there is no stdio fallback and no one-command installer — the paste-into-your-agent prompt is the simplest path, and per-client snippets stay as the manual equivalent. [Inspo MCP setup](https://inspomcp.dev/mcp)

### Copy and category examples

The public guide now uses the same «تغذية بصرية» terminology as Ilham's catalogue, with plain Arabic instructions and English product terms. Inspo’s setup page pairs client-specific installation with a small example and a link to actual references. Awwwards MCP documents its detailed tools separately from worked inspiration examples, and Firecrawl places client setup near the start of its guide. Ilham MCP follows that pattern by pairing copyable prompts with real Ilham entries from the selected category. The public MCP server was checked for the available categories and sample entries. [Ilham catalogue](https://ilham.io/) · [Inspo MCP setup](https://inspomcp.dev/mcp) · [Awwwards README](https://github.com/INSANE0777/Awwwards-mcp/blob/e31f43f/README.md) · [Firecrawl README](https://github.com/firecrawl/firecrawl-mcp-server/blob/85e50c3/README.md)

## README tool reference

Awwwards documents every tool in one README table with parameters, defaults, caps, and caveats, plus a routing table that maps an intent to a tool. Inspo keeps the main README short and points to a full tool table in its MCP package README. Ilham keeps one authoritative tools table in the root README because the README is the tool-contract source of truth for agents and contributors, and a second tools file would drift from `src/server.ts`. The table documents the Zod schemas (limits, defaults), the `matchScope` distinction between site-level and category-level matches, the stable error codes with `retryAfterSeconds`, and the image budgets, followed by an intent-to-tool routing table and abbreviated worked examples. [Awwwards README](https://github.com/INSANE0777/Awwwards-mcp/blob/e31f43f/README.md) · [Inspo MCP README](https://github.com/Nutlope/inspo/blob/022f809/apps/mcp/README.md)

## Search and agent discovery surfaces

Every public page is prerendered at build time (`scripts/prerender.mjs`) so crawlers and agents read the full content without running JavaScript. The same script derives the discovery files from one page list, so they cannot drift apart.

| Surface | Purpose | Notes |
| --- | --- | --- |
| Canonical, robots meta, Open Graph, Twitter card | Search and social previews | The OG image (`web/public/og.png`) is a 1200×630 Arabic-first card rendered in headless Chrome with IBM Plex Sans Arabic, which shapes Arabic correctly. |
| JSON-LD | Entity and page-type signals | `WebSite` and `SoftwareApplication` everywhere, a page-specific type, `BreadcrumbList` on inner pages, `DefinedTermSet` on the glossary, and `ItemList` on the tool reference. Built from `shared/` data, so structured data matches the visible content. |
| `sitemap.xml`, `robots.txt` | Crawl discovery | No `lastmod`: Vercel's shallow clone cannot give accurate per-page dates, and an inaccurate `lastmod` is worse than none. |
| `llms.txt`, `llms-full.txt`, per-page `.md` copies | Agent-readable text | Pages link their Markdown copy with `rel="alternate" type="text/markdown"`. |
| `/.well-known/mcp/server-card.json` | Machine-readable MCP endpoint summary | A draft format that may change. Tools come from the `llms.txt` list. |
| IndexNow key file | Bing and Yandex submission | Google does not support IndexNow; it relies on the sitemap in Search Console. |

Decisions: no `hreflang`, because the Arabic and English pages are different documents rather than translations. Hashed assets are cached immutably, other static media for a day, and HTML always revalidates. No CSP yet, since the inline theme script and JSON-LD would need nonces or hashes.

Verify with `seo crawl --url <site> --refresh --json`; a clean run reports no high-severity issues.
