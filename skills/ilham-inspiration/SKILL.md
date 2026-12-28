---
name: ilham-inspiration
description: Use Ilham MCP to research Arabic-first and RTL web design, compare real screenshots and typography, and turn observations into an original website design.
---

# Ilham inspiration

Use the tools from the `ilham` MCP server. See the project's README for client setup.

1. Identify the audience, primary task, content language, RTL and bilingual requirements, brand constraints, and target devices. Use the brief and existing project context.
2. Call `recommend_inspiration` with a concrete brief and `purposes` for the kind of business. If that business is missing, choose purposes with a similar user task and tell the user they are substitutes. When the user describes a look, mood, or color, pass it as `styles`. Purpose and style labels are Ilham MCP's own, so confirm them in the screenshots. Use `list_categories` to discover facets and `search_inspiration` for narrower Arabic or English keywords. Pass an empty query and a category slug to browse if lexical matches are sparse. When typography is central, use `list_fonts` and `get_font` to find fonts and the references that use them.
3. Choose at least three suitable distinct references when available. Include two close references and, when relevant, one from an adjacent category with a similar user task. Call `compare_references` with `includeImages: true` for two or three shortlisted sites. Use `get_website` and `view_screenshot` for additional images or when comparison is unavailable. Inspect the images themselves. If a screenshot cannot be rendered, use its published gallery link when the client can view it, or try another reference. Record any shortfall in visual evidence.
4. For each source, note its Ilham URL and screenshot index. Describe the layout, reading order, visual hierarchy, Arabic typography, spacing, primary action and visible RTL cues. Distinguish fonts and technologies published by Ilham from visual observations. A still image cannot establish responsive or keyboard behavior. Use `lookup_design_term` when a precise Arabic or English design term would make the brief clearer.
5. Write the brief below. Compare repeated patterns and useful outliers. Translate observations into decisions for this audience. Define original page structure, copy, visual assets, palette and typography. Cite the references that informed each important decision. Avoid copying a site's composition, proprietary assets, copy, or brand.
6. Implement and verify the original design if that is part of the task. Use `lang="ar"`, RTL direction where appropriate, CSS logical properties, and bidi isolation for mixed-language strings as needed. Call `get_rtl_guidance` when you need a practical RTL checklist. Review narrow and wide layouts, keyboard navigation, focus, contrast and Arabic text shaping using realistic content.


## Cited RTL design brief

- **Goal and constraints.** State the audience, main task, Arabic and bilingual needs, and the must-have criteria.
- **Reference evidence.** For each site, include its Ilham link, the screenshot index you inspected, the criterion it informs, and one concrete observation. Treat category-only recommendations as leads. Identify missing screenshots and unverified criteria explicitly.
- **Original direction.** Explain the layout, typography, visual hierarchy, and primary action you propose. Cite the observation behind each important decision and explain how you adapted it to this project.
- **Verification.** Identify what still needs a prototype or browser check, such as mixed Arabic and Latin text, mobile reading order, or keyboard navigation.
