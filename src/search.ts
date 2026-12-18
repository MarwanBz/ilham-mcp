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
  food: "restaurant food cafe coffee bakery مطعم طعام قهوة مقهى",
  culture: "culture art music museum gallery فن ثقافة متحف",
  education: "education course learning school university تعليم دراسة جامعة",
  healthcare: "health healthcare medical hospital clinic صحة طب مستشفى عيادة",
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

const stopWords = new Set("a an and or for to with of in the website site design build arabic rtl موقع تصميم عربي نريد من في على".split(" "));

export function rank(entries: Entry[], query: string, category: Category | undefined, limit: number) {
  const phrase = normalize(query);
  const terms = [...new Set(phrase.split(" ").filter(word => word && !stopWords.has(word)))];
  return entries.flatMap(entry => {
    if (category && category.slug !== entry.category?.slug) return [];
    const title = normalize(entry.name);
    const slug = normalize(entry.slug);
    const facet = normalize([entry.category?.name, entry.category?.slug, aliases[entry.category?.slug ?? ""]].join(" "));
    const facetWords = new Set(facet.split(" "));
    const topicWords = new Set(normalize(topics.get(entry.slug) ?? "").split(" "));
    const siteMatches = terms.filter(term => title.includes(term) || slug.includes(term) || topicWords.has(term) || (term.startsWith("و") && topicWords.has(term.slice(1))));
    const categoryMatches = terms.filter(term => !siteMatches.includes(term) && facetWords.has(term));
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
