import type { Category, Entry } from "./parse";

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
    const matchedTerms = terms.filter(term =>
      title.includes(term) || slug.includes(term) || facetWords.has(term));
    const score = (phrase && (title === phrase || slug === phrase) ? 20 : 0) +
      matchedTerms.reduce((sum, term) => sum + (title.includes(term) || slug.includes(term) ? 4 : 1), 0);
    return score || !phrase ? [{ ...entry, matchedTerms, score }] : [];
  }).sort((a, b) => b.score - a.score).slice(0, limit)
    .map(({ score: _score, ...entry }) => entry);
}
