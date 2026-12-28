# Ilham MCP

An independent, unofficial MCP server for exploring Arabic-first website designs curated by [Ilham](https://ilham.io/). Ten read-only tools cover catalogue search, published typography and technology metadata, original bilingual design vocabulary, practical RTL guidance, side-by-side comparison, and inline visual evidence for a vision-capable MCP client.

## Connect an agent

### Let your agent set it up

Paste this prompt into the agent you already have open — it registers the server in your client's MCP config itself:

```text
Add the Ilham MCP server to my setup. It is a free, hosted, no-auth Streamable HTTP endpoint at https://ilham-mcp.kaka-mer1998.workers.dev/mcp, and it should be registered under the name "ilham" in whatever MCP config my client uses. If an MCP config already exists, merge ilham into it without removing anything. When you are done, reload the servers and call the list_categories tool, then report the first category back to me so I know it connected.
```

The per-client commands below are the manual equivalent.

Use the local URL for a client on the same machine, or replace it with your Worker endpoint.

**Codex**

```sh
codex mcp add ilham --url http://localhost:8787/mcp
```

**Claude Code**

```sh
claude mcp add --transport http ilham http://localhost:8787/mcp
```

**Cursor**

Add the server to `.cursor/mcp.json` in your project or `~/.cursor/mcp.json` for all projects. Merge it into any existing configuration.

```json
{
  "mcpServers": {
    "ilham": { "url": "http://localhost:8787/mcp" }
  }
}
```

### Install the skills

```sh
npx skills add MarwanBz/ilham-mcp
```

The [skills CLI](https://github.com/vercel-labs/skills) copies them to the right folder for Codex, Claude Code, Cursor, and other clients.

| Skill | What it does |
| --- | --- |
| [ilham-inspiration](skills/ilham-inspiration/) | Finds and compares Arabic references, then drafts an original direction. Needs the MCP server. |
| [arabic-design-review](skills/arabic-design-review/) | Checks a finished page for Arabic and RTL mistakes, then fixes them. Works without the MCP server. |

To install by hand, copy a skill's whole directory into `.agents/skills/` (Codex), `.claude/skills/` (Claude Code), or `.cursor/skills/` (Cursor).

Example agent request → “Use Ilham to find three Arabic SaaS references for an invoicing landing page. Inspect the screenshots, compare the Arabic type hierarchy and RTL reading order, and draft an original design direction.”

## Tools

All tools are read-only. Text tools return a JSON text block and the same object in `structuredContent`. Failures return `{ "error": { "code", "message", "retryAfterSeconds" } }` with `isError: true` and stable codes: `INVALID_SLUG`, `UNKNOWN_CATEGORY`, `NOT_FOUND`, `SCREENSHOT_NOT_FOUND`, `QUEUE_BUSY`, `UPSTREAM_BACKOFF`, `UPSTREAM_UNREACHABLE`, and the generic `SOURCE_ERROR` when Ilham's markup changes. Retryable errors carry `retryAfterSeconds`, which honors Ilham's `Retry-After` header with a 60-second floor. Every `slug` also accepts the matching Ilham gallery or font URL, and a `limit` above the maximum returns the maximum.

| Tool | What it does |
| --- | --- |
| `list_categories` | Every Ilham website category with its stable slug, Arabic name, page URL, and `websiteCount`, plus `totalWebsites`. A category can have zero websites. Call it first to discover browse facets; `category` arguments on other tools accept the slug or the Arabic name. |
<<<<<<< HEAD
| `search_inspiration` | Find websites by title, slug, category keyword, or purpose; an empty `query` browses the whole catalogue. `category` filters to one slug or Arabic name (unknown values fail with `UNKNOWN_CATEGORY`); `limit` is 1–20, default 8. The response carries `total` matches, `unmatchedTerms` for subject words that no result matched, and a `note` when results are few, broad, or missing because a category is empty. Matching is lexical, so agents should pass `purposes`: up to four values for what the website does, such as `gifts`, `podcast`, `logistics`, or `booking`. A purpose searches every category, because Ilham files each website under one, and `styles` then put the closest look first. When a `category` is passed instead, every site in it counts toward `total`, with word matches first and unmatched sites marked `matchScope: "browse"`. `results` holds at most `limit` of them. `styles` takes up to four values such as `luxury`, `calm`, `dark`, or `green`, and returns only websites with at least half of them, closest first. Style words in the query, such as «فخم», work too. Each result lists its `purposes`, `matchedPurposes`, `styles`, and `matchedStyles`. These labels are Ilham MCP's own reading of each first screenshot in December 2026, not Ilham data. `includeImages: true` attaches previews of the top three results, as in `recommend_inspiration`. Each result is a full entry with `matchedTerms` and `matchScope` — `site` for title or slug hits, `purpose` for what the website does, `category` for broader category-only suggestions, `style` for a look without a subject match, `browse` for empty queries — and site-level matches always sort ahead of category-level ones, so you can tell a targeted hit from a broad suggestion. |
| `recommend_inspiration` | One-call shortlist from a project brief, using the same ranker as `search_inspiration`, so concrete industry and audience keywords work best. `description` takes 1–1200 characters; `purposes`, `styles`, `category`, and `limit` behave as in search. `total` and `note` work as in search, and `arabicDesignAdvice` lists seven short rules for building an Arabic page. The first screenshot of the top three results is attached as native images, with `previews` mapping each slug to its `imagePosition` and `issues` listing any that failed; pass `includeImages: false` for text only. Results are leads to inspect, not a verified fit. |
=======
| `search_inspiration` | Find websites by title, slug, category keyword, or purpose; an empty `query` browses the whole catalogue. `category` filters to one slug or Arabic name (unknown values fail with `UNKNOWN_CATEGORY`); `limit` is 1–20, default 8. The response carries `total` matches, `unmatchedTerms` for subject words that no result matched, and a `note` when results are few, broad, or missing because a category is empty. Matching is lexical, so agents should pass `purposes`: up to four values for what the website does, such as `gifts`, `podcast`, `logistics`, or `booking`. A purpose searches every category, because Ilham files each website under one, and `styles` then only affect the order: after name matches, websites with the closest look come first. To browse a `category`, every site in that category then counts toward `total`, with word matches first and unmatched sites marked `matchScope: "browse"`. `results` holds at most `limit` of them. `styles` takes up to four values such as `luxury`, `calm`, `dark`, or `green`, and without `purposes` it returns only websites with at least half of them, closest first. Style words in the query, such as «فخم», work too. Each result lists its `purposes`, `matchedPurposes`, `styles`, and `matchedStyles`. These labels are Ilham MCP's own reading of each first screenshot in December 2026, not Ilham data. `includeImages: true` attaches previews of the top three results, as in `recommend_inspiration`. Each result is a full entry with `matchedTerms` and `matchScope` — `site` for title or slug hits, `purpose` for what the website does, `category` for broader category-only suggestions, `style` for a look without a subject match, `browse` for empty queries — and site-level matches always sort ahead of category-level ones, so you can tell a targeted hit from a broad suggestion. |
| `recommend_inspiration` | One-call shortlist from a project brief, using the same ranker as `search_inspiration`, so concrete industry and audience keywords work best. `description` takes 1–1200 characters; `purposes`, `styles`, `category`, and `limit` behave as in search. `total` and `note` work as in search. The first screenshot of the top three results is attached as native images, with `previews` mapping each slug to its `imagePosition` and `issues` listing any that failed; pass `includeImages: false` for text only. Results are leads to inspect, not a verified fit. |
>>>>>>> feat/purpose-search
| `get_website` | Published metadata for one entry: description, the original `sourceUrl`, fonts, technologies, palette, and ordered screenshots with `index`, `url`, and Arabic `alt` text. Missing metadata appears as empty arrays or nulls. |
| `list_fonts` | Arabic fonts across the catalogue with `websiteCount` and Ilham font page URLs, most-used first when `query` is empty. Keyword matches rank exact name or slug hits first, then by use. `query` takes up to 120 characters; `limit` is 1–50, default 20. |
| `get_font` | One font's Ilham page description plus every website that uses it, with gallery links and thumbnails. Build a type shortlist here, then verify licensing, language coverage, and rendering with your own content separately. |
| `lookup_design_term` | Original Ilham MCP bilingual design vocabulary: Arabic and English terms with category, definitions, RTL usage notes, and aliases. `query` matches labels and definitions, or an empty query browses; `category` filters by `layout`, `typography`, `rtl`, or `interface`; `limit` is 1–50, default 10. Responses carry `origin: "Ilham MCP"` — this guidance is original to this project, separate from Ilham's published catalogue metadata. |
| `get_rtl_guidance` | Practical RTL guidance topics with bilingual rules: `document`, `layout`, `typography`, `bidi`, `icons`, `forms`, and `testing`. Omit `topic` to return everything. Also original Ilham MCP guidance with `origin: "Ilham MCP"`. |
| `compare_references` | Compare two or three distinct slugs in input order: each site's metadata, `sharedFonts` (the font labels published for every compared site), `previews` mapping each slug to its inline image position and gallery URL, and per-slug `issues` with a `stage` (`detail` or `image`) plus the error code, so a partial comparison still returns everything that succeeded. `includeImages: true` inlines the first gallery screenshot per reference within a 2 MiB raw image budget. The call is marked `isError` only when fewer than two sites resolved. |
| `view_screenshot` | One published gallery screenshot as a native MCP image block, preceded by attribution text with the Arabic alt text, pixel dimensions, the Ilham gallery page URL, and the published image URL. `index` is the zero-based gallery position from `get_website` (0–100, default 0). Returns JPEG, PNG, or WebP up to 1 MiB, 6,000 pixels per side, and 12 megapixels; base64 adds roughly one-third to the response size. Disabled when the operator sets `SCREENSHOTS_ENABLED = "false"`. Rendering the image requires a client whose model supports the format. |

### Which tool when

| You want | Use |
| --- | --- |
| Browse what the catalogue covers | `list_categories`, then `search_inspiration` with an empty query and a category |
| References for a project brief | `recommend_inspiration` |
| Search by a name or keyword | `search_inspiration` |
| One site's fonts, technology, palette, and screenshots | `get_website` |
| An Arabic type shortlist | `list_fonts`, then `get_font` |
| A precise Arabic or English design term | `lookup_design_term` |
| RTL implementation checks | `get_rtl_guidance` |
| Side-by-side evidence for two or three sites | `compare_references` with `includeImages: true` |
| Visual inspection of one screenshot | `view_screenshot` |

### Worked examples

The sample output is abbreviated and live results may change.

Example `search_inspiration` result excerpt:

```json
{
  "results": [
    {
      "slug": "nashra",
      "name": "نشرة",
      "ilhamUrl": "https://ilham.io/websites/nashra/",
      "matchedTerms": ["نشره"],
      "matchScope": "site"
    }
  ]
}
```

Example `get_website` result excerpt:

```json
{
  "website": {
    "slug": "nashra",
    "sourceUrl": "https://nashra.ai/ar",
    "fonts": ["Thmanyah Sans", "Inter Variable"],
    "technologies": ["Next.js"],
    "screenshots": [
      {
        "index": 0,
        "url": "https://ilham.b-cdn.net/screenshots/nashra.webp",
        "alt": "لقطة 1 من تصميم موقع نشرة"
      }
    ]
  }
}
```

For `view_screenshot`, look for an item with `type: "image"`, for example `mimeType: "image/webp"` and a base64 `data` field. Visual access depends on the client's supported image formats and model. The accompanying text contains the Ilham gallery URL and published screenshot URL.

## Run or deploy

Use Node.js 24 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
pnpm dev
```

The local Streamable HTTP endpoint is `http://localhost:8787/mcp`. To use it remotely, sign in to Cloudflare with `pnpm exec wrangler login`, then run `pnpm deploy`. Append `/mcp` to the deployed Worker URL that Wrangler prints. Set `SITE_URL` to the canonical public origin when building; it defaults to `https://ilham-mcp.vercel.app` and drives canonical links, `robots.txt`, `sitemap.xml`, and `llms.txt`. Set `MCP_ENDPOINT` if the server lives on another origin; it defaults to `https://ilham-mcp.kaka-mer1998.workers.dev/mcp`. The default Worker is public and has a Cloudflare rate-limit binding. Use `SCREENSHOTS_ENABLED = "false"` in the Wrangler variables to disable inline screenshots for a deployment.

## Architecture and limits

- [worker.ts](src/worker.ts) exposes a stateless Streamable HTTP MCP endpoint. It validates browser origins, accepts POST requests up to 16 KiB, and uses Cloudflare's per-IP rate limiting (a budget of 120 per 60 seconds per Cloudflare location; `view_screenshot` spends 5, a search, recommendation, or comparison with images spends 3, and other calls spend 1).
- [server.ts](src/server.ts) defines the Zod-validated tools. [search.ts](src/search.ts) ranks Arabic-normalized and English title, slug, and category matches. Recommendations use the same lexical ranker. Use a short query, or browse with an empty query and a category filter. Neither tool performs visual similarity search or scans every detail page.
- [shared/glossary.ts](shared/glossary.ts) and [shared/rtl.ts](shared/rtl.ts) contain original bilingual vocabulary and RTL guidance used by `lookup_design_term`, `get_rtl_guidance`, and the public reference pages, separate from Ilham's published catalogue metadata.
- [source.ts](src/source.ts) and [parse.ts](src/parse.ts) read the public rendered catalogue, detail, and font pages. The adapter checks robots, paces fetches per isolate, honors upstream backoff, applies timeouts and stream limits, and caches parsed metadata for 30 minutes per isolate. Images are read on demand and never cached. There's no persistent catalogue or image store. Markup or catalogue pagination changes can reduce coverage and require adapter updates.
- The adapter never fetches a submitted URL or the featured website itself. Screenshot delivery is restricted to published gallery paths on fixed Ilham origins. It checks the MIME type and image headers and returns JPEG, PNG, or WebP up to 1 MiB, 6,000 pixels per side, and 12 megapixels. Base64 adds roughly one-third to the response size.
- Missing metadata appears as empty arrays or nulls. Descriptions are Ilham's published page descriptions. A font or technology label reflects Ilham's listing at fetch time. A static crop can't establish responsive behavior, animation, or accessibility.

See [RESEARCH.md](RESEARCH.md) for the source investigation, reference projects, and a worked workflow using Ilham data.

## Verification

`pnpm test` runs deterministic parser, ranking, network-boundary and MCP HTTP tests. For an optional live check against public Ilham pages:

```sh
ILHAM_LIVE=1 pnpm exec vitest run --root . test/live.test.ts
```

In the Codex workspace, direct public HTTP and the Node live MCP test worked with `NODE_USE_ENV_PROXY=1`. Local Wrangler served the MCP handshake and tool list, but its workerd runtime could not reach Ilham through the workspace network. The dry-run bundle passed, and the tools also passed in workerd with a Miniflare outbound adapter using the same workspace proxy. A deployed Cloudflare endpoint and visual rendering in individual agent clients still need verification.

## License and attribution

The original project code and documentation are [MIT licensed](LICENSE). Ilham's catalogue, screenshots, fonts, trademarks, and featured websites remain subject to their respective owners' rights. Use the references for research and create original work. Review applicable site terms and permissions before operating a public instance.

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for setup, ground rules, and conventions.

## Ilham MCP installation website

Run `pnpm web:dev` to open the Arabic installation guide locally on port 3000. The guide includes copyable setup for Codex, Claude Code, Cursor, and OpenCode, plus copyable prompts and reference links by Ilham category.

The Cloudflare Worker can serve the Vite build at `/` and handles MCP requests at `/mcp`. For Vercel, the checked-in configuration builds the guide with `pnpm web:build` and serves `dist/web`. Agents connect directly to the Cloudflare MCP endpoint listed in the guide.
