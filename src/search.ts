import type { GlossaryTerm } from "../shared/glossary";
import type { Category, Entry, Font } from "./parse";

export function normalize(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/\p{Mark}|ـ/gu, "")
    .replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Query aids for existing Ilham facets. They are used only for ranking.
const aliases: Record<string, string> = {
  tourism: "travel hospitality hotel vacation سياحة سفر فنادق",
  "real-estate": "property housing عقار اسكان",
  tech: "technology startup software تقنية تكنولوجيا",
  personal: "portfolio personal resume creator ملف شخصي معرض اعمال",
  "finance-business": "finance business banking fintech مالية بنوك محاسبة",
  coaching: "coaching mentorship training تدريب مدرب",
  sas: "saas app apps web application dashboard تطبيق برمجيات لوحة تحكم",
  agency: "agency studio consultant وكالة استوديو",
  retail: "retail shop ecommerce commerce store shopping تجارة متجر تسوق",
  food: "restaurant food cafe coffee roastery bakery مطعم طعام قهوة مقهى محمصة",
  culture: "culture art music museum gallery فن ثقافة متحف",
  education: "education course learning school university تعليم دراسة جامعة مدرسة",
  healthcare: "health healthcare medical hospital clinic dental صحة طب مستشفى عيادة أسنان",
};
// Editorial search terms verified from each reference's published screenshot.
const topics: ReadonlyMap<string, string> = new Map([
  ["daftra", "invoice invoices invoicing accounting erp فواتير فاتورة محاسبة"],
  ["fatora", "invoice invoices invoicing payments فواتير فاتورة دفع"],
  ["alcashier", "pos point of sale retail restaurant cashier نقاط بيع كاشير مطاعم"],
  ["nashra", "newsletter publishing creator نشرة نشر صناع المحتوى"],
  ["trytend", "customer support chatbot helpdesk دعم عملاء محادثة"],
  ["bynh", "compliance trust security امتثال ثقة أمن"],
  ["preznta", "presentation presentations slides عروض تقديمية شرائح"],
]);

// Words that phrase a request without describing its subject.
const stopWords = new Set(normalize(`
  a an and or for to with of in the i me my we our want need please make create design build
  website site page landing arabic rtl
  موقع تصميم عربي صفحة هبوط من في على لي لنا
  صمم سوي سو ابني اعمل أنشئ برمج أبي أبغى أريد نريد
`).split(" "));

// Arabic attaches "and", "for", "in" and "the" to the next word: لمطعم, للعقارات, والمتجر.
function wordForms(word: string) {
  const forms = new Set([word]);
  for (const base of word.startsWith("و") ? [word, word.slice(1)] : [word]) {
    forms.add(base);
    for (const prefix of ["ال", "لل", "بال", "ل", "ب"]) {
      if (base.startsWith(prefix)) forms.add(base.slice(prefix.length));
    }
  }
  return [...forms].filter(form => form === word || form.length >= 3);
}

function textWords(...values: string[]) {
  return new Set(values.flatMap(value => normalize(value).split(" "))
    .flatMap(word => [word, word.replace(/^و?(?:ال|لل)|^و/, "")]).filter(Boolean));
}

// Names also match on the start of a word, so "jalwa" finds "jalwaspaces". Short
// terms need the whole word, or "me" and "لي" would match inside unrelated names.
function matchesName(words: Set<string>, forms: string[]) {
  return forms.some(form => words.has(form) || (form.length >= 4 && [...words].some(word => word.startsWith(form))));
}

function requestTerms(phrase: string) {
  return [...new Set(phrase.split(" ").filter(word => word && !stopWords.has(word)))];
}

function categoryWords(category: Category | null) {
  return category ? textWords(category.name, category.slug, aliases[category.slug] ?? "") : new Set<string>();
}

export function matchCategories(categories: Category[], query: string) {
  const forms = requestTerms(normalize(query)).flatMap(wordForms);
  return categories.filter(category => {
    const words = categoryWords(category);
    return forms.some(form => words.has(form));
  });
}

export function rank(entries: Entry[], query: string, category: Category | undefined, limit: number) {
  const phrase = normalize(query);
  const terms = requestTerms(phrase);
  return entries.flatMap(entry => {
    if (category && category.slug !== entry.category?.slug) return [];
    const title = normalize(entry.name);
    const slug = normalize(entry.slug);
    const nameWords = textWords(title, slug);
    const facetWords = categoryWords(entry.category);
    const topicWords = textWords(topics.get(entry.slug) ?? "");
    const siteMatches = terms.filter(term => matchesName(nameWords, wordForms(term)) || wordForms(term).some(form => topicWords.has(form)));
    const categoryMatches = terms.filter(term => !siteMatches.includes(term) && wordForms(term).some(form => facetWords.has(form)));
    const exact = Boolean(phrase && (title === phrase || slug === phrase));
    const score = (exact ? 20 : 0) + siteMatches.length * 4 + categoryMatches.length;
    const matchScope = siteMatches.length ? "site" : categoryMatches.length ? "category" : "browse";
    return score || !phrase ? [{
      ...entry,
      matchedTerms: terms.filter(term => siteMatches.includes(term) || categoryMatches.includes(term)),
      matchScope,
      score,
    }] : [];
  }).sort((a, b) => Number(b.matchScope === "site") - Number(a.matchScope === "site") || b.score - a.score).slice(0, limit)
    .map(({ score: _score, ...entry }) => entry);
}

export function rankFonts(fonts: Font[], query: string, limit: number) {
  const phrase = normalize(query);
  const terms = [...new Set(phrase.split(" ").filter(Boolean))];
  const byUse = (a: Font, b: Font) => b.websiteCount - a.websiteCount || a.name.localeCompare(b.name);
  if (!terms.length) return [...fonts].sort(byUse).slice(0, limit);
  return fonts.flatMap(font => {
    const name = normalize(font.name);
    const slug = normalize(font.slug.replace(/-/g, " "));
    const matchedTerms = terms.filter(term => name.includes(term) || slug.includes(term));
    if (!matchedTerms.length) return [];
    const exact = name === phrase || slug === phrase;
    const score = (exact ? 20 : 0) + matchedTerms.length * 4;
    return [{ ...font, matchedTerms, score }];
  }).sort((a, b) => b.score - a.score || byUse(a, b)).slice(0, limit)
    .map(({ score: _score, ...font }) => font);
}

export function searchGlossary(terms: readonly GlossaryTerm[], query: string, limit: number): Array<GlossaryTerm & { matchedTerms?: string[] }> {
  const phrase = normalize(query);
  if (!phrase) return terms.slice(0, limit);
  const words = [...new Set(phrase.split(" ").filter(Boolean))].map(word => ({
    word,
    variants: word.startsWith("ال") && word.length > 3 ? [word, word.slice(2)] : [word],
  }));
  const matchesAny = (text: string, variants: string[]) => variants.some(variant => text.includes(variant));
  return terms.flatMap(term => {
    const labels = [term.ar, term.en, term.id, ...(term.aliases ?? [])];
    const labelText = normalize(labels.join(" "));
    const detailText = normalize([term.definitionAr, term.definitionEn, term.note?.ar, term.note?.en].join(" "));
    const labelMatches = words.filter(item => matchesAny(labelText, item.variants)).map(item => item.word);
    const detailMatches = words.filter(item => !labelMatches.includes(item.word) && matchesAny(detailText, item.variants)).map(item => item.word);
    const matchedTerms = [...labelMatches, ...detailMatches];
    if (!matchedTerms.length) return [];
    const exact = labels.some(value => normalize(value) === phrase);
    const score = (exact ? 20 : 0) + labelMatches.length * 5 + detailMatches.length;
    return [{ ...term, matchedTerms, score }];
  }).sort((a, b) => b.score - a.score || a.en.localeCompare(b.en)).slice(0, limit)
    .map(({ score: _score, ...term }) => term);
}
