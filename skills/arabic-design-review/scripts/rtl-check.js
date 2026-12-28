// Evaluate in the page. Reads the DOM and returns { errors, warnings } without changing anything.
(() => {
  const arabic = /[\u0620-\u064A\u066E-\u06D3]/;
  const found = { errors: new Map(), warnings: new Map() };
  const mostlyArabic = text => (text.match(new RegExp(arabic, "g")) ?? []).length > (text.match(/[a-z]/gi) ?? []).length;
  const blocks = new Set();
  const describe = element => {
    const id = element.id ? `#${element.id}` : "";
    const classes = [...element.classList].slice(0, 2).map(name => `.${name}`).join("");
    return `${element.tagName.toLowerCase()}${id}${classes}`;
  };
  const add = (level, rule, element, detail) => {
    const item = found[level].get(rule) ?? { rule, count: 0, examples: [] };
    item.count += 1;
    if (item.examples.length < 5) {
      item.examples.push({ element: describe(element), text: element.textContent.trim().replace(/\s+/g, " ").slice(0, 50), detail });
    }
    found[level].set(rule, item);
  };

  const root = document.documentElement;
  let checked = 0;
  for (const element of document.body.querySelectorAll("*")) {
    if (element.closest("svg, script, style, noscript, code, pre")) continue;
    const own = [...element.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.data).join(" ").trim();
    const box = element.getBoundingClientRect();
    // Skip hidden and screen-reader-only elements.
    if (!own || box.width < 2 || box.height < 2) continue;
    const style = getComputedStyle(element);
    if (style.visibility === "hidden") continue;
    // A leading plus sign moves to the wrong side unless the number is isolated. The number is
    // often alone in a link, so check it before skipping text without Arabic.
    if (style.direction === "rtl" && /\+[\d٠-٩۰-۹][\d٠-٩۰-۹\s()-]{6,}/.test(own)) add("warnings", "Phone number not isolated", element, "wrap it in <bdi dir=\"ltr\">");
    if (!arabic.test(own)) continue;
    checked += 1;
    const size = parseFloat(style.fontSize);
    const lines = Math.round(box.height / (parseFloat(style.lineHeight) || size * 1.2));
    const words = own.split(/\s+/).length;

    // Judge the whole block, because the Arabic may sit in an inline span. <bdi> picks its own
    // direction, and an English sentence that quotes Arabic is fine.
    let block = element;
    while (getComputedStyle(block).display === "inline" && block.parentElement) block = block.parentElement;
    if (!blocks.has(block) && !element.closest("bdi") && getComputedStyle(block).direction === "ltr" && mostlyArabic(block.innerText)) {
      blocks.add(block);
      const startsArabic = arabic.test(block.innerText.match(/\p{L}/u)?.[0] ?? "");
      add(startsArabic ? "errors" : "warnings", "Arabic text in an LTR block", block, "direction: ltr");
    }
    if (parseFloat(style.letterSpacing)) add("errors", "Letter spacing on Arabic", element, `letter-spacing: ${style.letterSpacing}`);
    if (style.fontStyle === "italic") add("warnings", "Italic Arabic", element, "font-style: italic");
    if (style.textAlign === "left" && style.direction === "rtl" && words > 3) add("warnings", "Arabic aligned to the left", element, "text-align: left");
    if (style.textAlign === "justify") add("warnings", "Justified Arabic", element, "text-align: justify");
    if (lines > 1 && words > 12 && style.lineHeight !== "normal" && parseFloat(style.lineHeight) / size < 1.5) {
      add("warnings", "Tight lines in Arabic body text", element, `line-height: ${(parseFloat(style.lineHeight) / size).toFixed(2)}`);
    }
    if (size < 12) add("warnings", "Very small Arabic text", element, `font-size: ${style.fontSize}`);
  }

  // A bilingual page may keep an LTR root and mark only its Arabic sections.
  if (mostlyArabic(document.body.innerText)) {
    if (root.dir !== "rtl" && document.body.dir !== "rtl") add("warnings", "Arabic page without dir=\"rtl\"", root, `dir="${root.dir}"`);
    if (!/^ar\b/i.test(root.lang)) add("warnings", "Page language is not Arabic", root, `lang="${root.lang}"`);
  }
  for (const input of document.querySelectorAll("input[type=email], input[type=tel], input[type=url]")) {
    if (getComputedStyle(input).direction === "rtl") add("warnings", "Email, phone, or URL field is RTL", input, "add dir=\"ltr\"");
  }
  if (root.scrollWidth > root.clientWidth + 1) {
    add("errors", "Page scrolls sideways", root, `${root.scrollWidth - root.clientWidth}px too wide at ${root.clientWidth}px`);
  }
  return { width: root.clientWidth, arabicElements: checked, errors: [...found.errors.values()], warnings: [...found.warnings.values()] };
})();
