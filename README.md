# Ilham MCP

An independent, unofficial MCP server for exploring Arabic-first website designs curated by [Ilham](https://ilham.io/). Search the catalogue, read published typography and technology metadata, and send gallery screenshots to a vision-capable MCP client.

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

## Connect an agent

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

### Install the skill

Copy the entire [ilham-inspiration](skills/ilham-inspiration/) directory into the project skill directory for your client. Keep the directory name and its `SKILL.md` together.

| Client | Project skill directory |
| --- | --- |
| Codex | `.agents/skills/` |
| Claude Code | `.claude/skills/` |
| Cursor | `.cursor/skills/` |

Example agent request → “Use Ilham to find three Arabic SaaS references for an invoicing landing page. Inspect the screenshots, compare the Arabic type hierarchy and RTL reading order, and draft an original design direction.”

## Tool examples

The request arguments are shown below. Text tools return a JSON text block and the same object in `structuredContent`. The sample output is abbreviated and live results may change.

| Tool | Example arguments | Response |
| --- | --- | --- |
| `list_categories` | `{}` | `categories` with `slug`, Arabic `name`, and `url` |
| `search_inspiration` | `{"query":"نشرة","limit":1}` | `results` with website slugs, titles, categories, thumbnail URLs, and matched terms |
| `get_website` | `{"slug":"nashra"}` | `website` with description, source URL, fonts, technologies, palette, and screenshot indexes |
| `view_screenshot` | `{"slug":"nashra","index":0}` | Text attribution and one base64-encoded native MCP image block |
| `recommend_inspiration` | `{"description":"Arabic invoicing dashboard","category":"sas","limit":3}` | Ranked `results` with `matchedTerms` explaining each lexical match |
| `list_fonts` | `{"query":"plex","limit":3}` | Fonts with stable slugs, website counts, and Ilham font page URLs, sorted by relevance and use |
| `get_font` | `{"slug":"ibm-plex-sans-arabic"}` | Font page description and the websites that use it, with gallery links and thumbnails |
| `lookup_design_term` | `{"query":"bidi"}` | Bilingual design terms with category, Arabic and English definitions, RTL notes, and matched terms |
| `get_rtl_guidance` | `{"topic":"bidi"}` | Original RTL guidance topics with bilingual rules, or all topics when omitted |
| `compare_references` | `{"slugs":["nashra","bynh"],"includeImages":true}` | Site metadata, shared fonts, per-item issues, and optional native gallery previews |

Example `search_inspiration` result excerpt:

```json
{
  "results": [
    {
      "slug": "nashra",
      "name": "نشرة",
      "ilhamUrl": "https://ilham.io/websites/nashra/",
      "matchedTerms": ["نشره"]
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

## Architecture and limits

- [worker.ts](src/worker.ts) exposes a stateless Streamable HTTP MCP endpoint. It validates browser origins, accepts POST requests up to 16 KiB, and uses Cloudflare's per-IP rate limiting (60 requests per 60 seconds per Cloudflare location).
- [server.ts](src/server.ts) defines the Zod-validated tools. [search.ts](src/search.ts) ranks Arabic-normalized and English title, slug, and category matches. Recommendations use the same lexical ranker. Use a short query, or browse with an empty query and a category filter. Neither tool performs visual similarity search or scans every detail page.
- [shared/glossary.ts](shared/glossary.ts) and [shared/rtl.ts](shared/rtl.ts) contain original bilingual vocabulary and RTL guidance used by `lookup_design_term`, `get_rtl_guidance`, and the public reference pages, separate from Ilham's published catalogue metadata.
- [source.ts](src/source.ts) and [parse.ts](src/parse.ts) read the public rendered catalogue, detail, and font pages. The adapter checks robots, paces fetches per isolate, honors upstream backoff, applies timeouts and stream limits, and caches parsed metadata for 30 minutes per isolate. There's no persistent catalogue and no screenshot cache. Markup or catalogue pagination changes can reduce coverage and require adapter updates.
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

## Ilham MCP installation website

Run `pnpm web:dev` to open the Arabic installation guide locally on port 3000. The guide includes copyable setup for Codex, Claude Code, Cursor, and OpenCode, plus copyable prompts and reference links by Ilham category.

The Cloudflare Worker can serve the Vite build at `/` and handles MCP requests at `/mcp`. For Vercel, the checked-in configuration builds the guide with `pnpm web:build` and serves `dist/web`. Agents connect directly to the Cloudflare MCP endpoint listed in the guide.
