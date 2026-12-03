# Ilham MCP

Ilham MCP helps coding agents discover Arabic and RTL design references from Ilham's public catalogue and use them to create original work. Read [README.md](README.md) for the current tool contracts and [RESEARCH.md](RESEARCH.md) for source findings and design comparisons.

## Study these references when changing discovery, recommendations, or the website

- **Inspo is the primary product reference.** Study the live [home page](https://inspomcp.dev/), [visual gallery](https://inspomcp.dev/screens), [examples](https://inspomcp.dev/examples), and [MCP setup page](https://inspomcp.dev/mcp). Look at how the site lets people browse real examples, shows what agents can retrieve, and gives developers a concrete path from discovery to setup. For an Ilham website task, use those journeys to guide an original Arabic-first experience. Explore how their [MCP implementation](https://github.com/Nutlope/inspo/blob/022f809/apps/mcp/README.md) supports scoped search, bounded image responses, side-by-side comparison, desktop and mobile views, and per-site design evidence.
- **Awwwards MCP** shows how to enrich a shortlist in one call, compare selected sites, and turn evidence into a cited design brief. Study its shortlist and detail tools when designing the equivalent workflow for Ilham. [Awwwards MCP tool reference](https://github.com/INSANE0777/Awwwards-mcp/tree/e31f43f)
- **Awwwards Skills** shows how an agent can turn a project brief into search criteria, visually inspect multiple references, and separate observed evidence from the proposed design. Apply that workflow to the Ilham skill, with attention to Arabic typography, reading order, and responsive RTL behavior. [Awwwards inspiration skill](https://github.com/INSANE0777/awwwards-skills/blob/d322737/skills/awwwards-inspiration/SKILL.md)
- **Firecrawl MCP** provides patterns for structured results, rate-limit recovery, and actionable errors. Use it as a reference when changing tool contracts or upstream failure handling. [Firecrawl MCP runtime and recovery](https://github.com/firecrawl/firecrawl-mcp-server/tree/85e50c3/src)

Before implementing a related feature, inspect the relevant live page or source. Record the pattern, the user problem it solves, and how Ilham will adapt it in [RESEARCH.md](RESEARCH.md) when the decision adds to the existing research. Verify licenses before reusing code or assets. Use original copy, layouts, branding, and imagery for Ilham.

## Opportunities to consider when relevant

1. Improve bilingual relevance. Prefer site-specific matches over category-wide terms and identify when results are broad category suggestions.
2. Compare up to three references with cited fonts, palettes, gallery indexes, and optional native previews under a shared image budget.
3. Have the agent skill turn inspected references into a cited RTL design brief. Distinguish Ilham's published metadata, observations from screenshots, and decisions proposed for the new project.
4. Use stable error codes and retry guidance when the upstream reports it. Keep gallery links accessible alongside native images.
5. Add viewport or component labels when verified. Gallery order alone does not establish device size or page section.

Keep Ilham's public catalogue as the source of truth for source metadata and permitted images. Preserve the fetch allowlist and image size limits when changing the Worker. Use the existing TypeScript, pnpm, and Wrangler setup, and verify code changes with `pnpm typecheck`, `pnpm test`, and `pnpm build`.
