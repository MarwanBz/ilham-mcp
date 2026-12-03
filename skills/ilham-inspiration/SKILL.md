---
name: ilham-inspiration
description: Use Ilham MCP to research Arabic-first and RTL web design, compare real screenshots and typography, and turn observations into an original website design.
---

# Ilham inspiration

Use the tools from the `ilham` MCP server. See the project's README for client setup.

1. Identify the audience, primary task, content language, RTL and bilingual requirements, brand constraints, and target devices. Use the brief and existing project context.
2. Call `recommend_inspiration` with a concrete brief. Use `list_categories` to discover facets and `search_inspiration` for narrower Arabic or English keywords. Pass an empty query and a category slug to browse if lexical matches are sparse.
3. Choose at least three suitable distinct references when available. Include two close references and, when relevant, one from an adjacent category with a similar user task. Call `get_website` and then `view_screenshot` for each. Inspect the image itself. If a screenshot cannot be rendered, use its published gallery link when the client can view it, or try another reference. Record any shortfall in visual evidence.
4. For each source, note its Ilham URL and screenshot index. Describe the layout, reading order, visual hierarchy, Arabic typography, spacing, primary action and visible RTL cues. Distinguish fonts and technologies published by Ilham from visual observations. A still image cannot establish responsive or keyboard behavior.
5. Compare repeated patterns and useful outliers. Translate observations into decisions for this audience. Define original page structure, copy, visual assets, palette and typography. Cite the references that informed each important decision. Avoid copying a site's composition, proprietary assets, copy, or brand.
6. Implement and verify the original design if that is part of the task. Use `lang="ar"`, RTL direction where appropriate, CSS logical properties, and bidi isolation for mixed-language strings as needed. Review narrow and wide layouts, keyboard navigation, focus, contrast and Arabic text shaping using realistic content.
