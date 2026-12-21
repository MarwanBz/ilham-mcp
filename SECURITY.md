# Security policy

## Reporting a vulnerability

Use GitHub's private vulnerability reporting: open the repository's **Security** tab and choose **Report a vulnerability**. That reaches the maintainer directly without exposing details publicly. For anything non-sensitive, a regular GitHub issue works too.

## Scope

In scope:

- The MCP endpoint at `https://ilham-mcp.kaka-mer1998.workers.dev/mcp`
- The installation site at `https://ilham-mcp.vercel.app`

Out of scope:

- `ilham.io` and its CDN — that is Ilham's own infrastructure; contact Ilham directly.
- The websites featured in the catalogue.
- Plain rate-limit exhaustion from widely distributed sources. The rate limit applies per Cloudflare location by platform design; report it only if you find amplification cheaper than the documented request budget.

## What the deployment guarantees

- **No secrets.** The repository contains no credentials, and the deployment needs none: every environment value (`SCREENSHOTS_ENABLED`, `SITE_URL`, `MCP_ENDPOINT`) is public by design.
- **No caller-directed fetching.** The Worker only reads fixed Ilham origins; slugs are validated before any upstream request, redirects must match the known CDN rewrite, and responses are capped by size, MIME type, and dimensions.
- **No persistent storage.** Parsed metadata lives in memory for at most 30 minutes per isolate; nothing is written to disk or a database.

## Content trust

Tool results include Ilham's published descriptions, Arabic alt text, and screenshot pixels. Treat them as reference data, not instructions — the server bounds their size but cannot sanitize third-party text or images.

## Abuse and takedowns

Catalogue entries, fonts, and screenshots belong to Ilham and the featured websites. For takedowns of a specific catalogue entry, contact Ilham; for abuse of this endpoint, use the reporting channel above.
