# Contributing to Ilham MCP

Thanks for your interest in improving Ilham MCP. This guide covers local setup, the checks every change must pass, the project's ground rules, and the conventions for commits and pull requests.

## Setup

Use Node.js 24 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

`pnpm dev` serves the Worker locally at `http://localhost:8787/mcp` and `pnpm web:dev` serves the Arabic installation guide on port 3000.

## Before you open a pull request

Run all three checks locally; there is no CI gate:

```sh
pnpm typecheck   # tsc --noEmit
pnpm test        # deterministic parser, ranking, network-boundary, and MCP HTTP tests
pnpm build       # web build plus a Wrangler dry-run bundle
```

If your change touches the catalogue adapter or you suspect upstream drift, run the optional live check against public Ilham pages:

```sh
ILHAM_LIVE=1 pnpm exec vitest run --root . test/live.test.ts
```

Keep new behavior covered by tests in the same style as the existing suites under [test/](test/).

## Ground rules

These invariants protect Ilham and the people who use this server. A change that weakens them will be declined regardless of other merits.

- **Ilham's public catalogue is the source of truth.** No mirrors, no persistent catalogue, no screenshot cache. Metadata is parsed on demand and cached in memory for 30 minutes per isolate.
- **The fetch allowlist stays closed.** The adapter reads only public rendered pages on Ilham's origins and published gallery paths on fixed screenshot origins. It never fetches a submitted URL or a featured website, never uses private endpoints or hydration payloads, checks robots before requests, paces fetches per isolate, and honors upstream backoff and `Retry-After`.
- **Image limits stay fixed.** Inline screenshots are JPEG, PNG, or WebP up to 1 MiB, 6,000 pixels per side, and 12 megapixels, with a 2 MiB raw budget per response for comparison and search previews. Operators must be able to disable screenshot delivery with `SCREENSHOTS_ENABLED = "false"`.
- **Guidance content is original.** [shared/glossary.ts](shared/glossary.ts) and [shared/rtl.ts](shared/rtl.ts) are this project's own bilingual vocabulary and RTL guidance. Don't copy text from Ilham, featured websites, or other projects. Reference designs are for study; create original work and credit the Ilham pages you studied.
- **Honest tool output.** Distinguish Ilham's published metadata from this project's original guidance (`origin: "Ilham MCP"`) and from an agent's own observations. Missing metadata appears as empty arrays or nulls, never as invented values.

## Common contributions

### Add or change a tool

1. Define the tool in [src/server.ts](src/server.ts) with a Zod-validated input schema, a precise description, and `readOnlyHint: true`.
2. Update the Tools table in [README.md](README.md) in the same pull request. The README is the tool contract; a tool that isn't documented there doesn't exist. Document parameters, defaults, limits, and failure codes exactly as implemented.
3. Extend [test/](test/) to cover the new behavior, including failure paths.
4. If the change adds a documented design pattern, record it in [RESEARCH.md](RESEARCH.md) with the source you studied and how Ilham adapts it.

### Respond to upstream markup changes

Ilham's pages can change without notice; parser drift reduces coverage. Reproduce with the live test above, adjust [parse.ts](parse.ts) or [source.ts](source.ts), keep the fetch rules intact, and add a fixture from the observed public markup so the case stays covered offline. If a page disappears from Ilham's catalogue, coverage shrinks by design — don't hardcode the missing entries.

### Add editorial vocabulary or RTL guidance

Terms in [shared/glossary.ts](shared/glossary.ts), topics in [shared/rtl.ts](shared/rtl.ts), and search topics in [src/search.ts](src/search.ts) are verified before inclusion. Verify a term against the reference's published screenshot (cite the Ilham URL in the pull request), add both the Arabic and English forms, and keep definitions short and bilingual. Don't add terms you haven't observed in use.

### Work on the installation website

The guide under [web/](web/) is Arabic-first: use `lang="ar"`, RTL direction, CSS logical properties, and bidi isolation for mixed Arabic and Latin strings. Keep public pages prerendered and the discovery files (`sitemap.xml`, `robots.txt`, `llms.txt`) consistent with the page list in [scripts/prerender.mjs](scripts/prerender.mjs).

## Reporting issues

Open an issue with:

- The tool name and exact arguments.
- The full error payload, including the `code` and `retryAfterSeconds` when present.
- Whether `ILHAM_LIVE=1` reproduces the failure (upstream change) or not (local bug).

## Commits and pull requests

Follow Conventional Commits with a scope, matching the existing history: `feat(mcp):`, `fix(web):`, `feat(seo):`, `fix(vercel):`, `docs:`. Keep pull requests focused on one change, and update README.md, RESEARCH.md, or the website in the same pull request when the behavior they describe changes.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE) alongside the rest of the project. Ilham's catalogue, screenshots, fonts, trademarks, and featured websites remain subject to their respective owners' rights.
