---
name: arabic-design-review
description: Review a website or component for Arabic and RTL mistakes, then fix them. Use when asked to check, audit, or polish an Arabic, bilingual, or RTL interface, or before shipping one.
---

# Arabic design review

Find what an Arabic reader would notice, show the evidence, and fix it. Works on a URL, a local app, or source code. It does not need any MCP server.

## 1. Look before judging

Open the page at 390 px and 1440 px wide and take screenshots. Read the Arabic as a user would, from the right. If you cannot render the page, say that the review covers code only.

## 2. Measure

Run [scripts/rtl-check.js](scripts/rtl-check.js) in the page with your browser tool, at both widths. It only reads the page and returns JSON:

- `errors`: almost always wrong, such as Arabic text in an LTR block or letter spacing on Arabic.
- `warnings`: often wrong. Confirm each one in the screenshot before reporting it.

An empty list means these checks passed, not that the page is good.

## 3. Check what a script cannot see

- **Reading order.** The logo, first navigation item, and first step start on the right. The primary action sits where the eye lands.
- **Icons.** Back, next, and send arrows are mirrored. Logos, clocks, and play buttons are not.
- **Mixed text.** Phone numbers, prices, emails, and brand names read in the right order. `+966` keeps its plus sign on the left.
- **Numbers.** One numeral style (0–9 or ٠–٩), one currency format, and tables whose digits line up.
- **Charts and sliders.** Direction is deliberate, and labels, legends, and controls agree with it.
- **Type.** The Arabic is a real Arabic typeface with the weights used, not a fallback or a synthetic bold. Dots and diacritics are not clipped. Headings are not justified or italic.
- **Copy.** It reads as if written in Arabic: no literal translation, mixed dialects, or untranslated buttons and errors.
- **States.** Check menus, dialogs, form errors, and empty states too, since they are often left in LTR.

In source code, search for physical properties that should be logical: `left`, `right`, `margin-left`, `padding-right`, `text-align: left`, `translateX`, and Tailwind classes such as `ml-`, `pr-`, `left-`, and `text-left`. Some are correct, for example in a map or a code block.

## 4. Report

Lead with one sentence on whether an Arabic reader would trust the page. Then list problems, worst first:

| Where | What the reader sees | Fix |
| --- | --- | --- |

Give the exact element and the exact change. Separate **measured**, **seen in a screenshot**, and **my opinion**. Mention what already works. Do not invent problems to fill the table, and do not give a score.

## 5. Fix and verify

If the user asked for fixes, change the smallest thing that solves the cause: set `dir` and `lang` once, on the root of an Arabic page or on the Arabic section of a bilingual one, before patching elements, and prefer logical properties over RTL overrides. Follow the project's design system. Then repeat steps 1 and 2 and show before and after.

If the `ilham` MCP server is connected, `get_rtl_guidance` explains each rule, and `recommend_inspiration` finds real Arabic websites to compare with.
