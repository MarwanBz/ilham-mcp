import type { GlossaryTerm } from "../shared/glossary";
import type { Category, Entry, Font } from "./parse";
import { styleIds, stylesOf, styleWords, type StyleId } from "./styles";

export function normalize(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/\p{Mark}|ـ/gu, "")
    .replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Query aids for existing Ilham facets. They are used only for ranking.
const aliases: Record<string, string> = {
  tourism: "travel hospitality hotel vacation سياحة سفر فندق فنادق رحلة رحلات تخييم",
  "real-estate": "property housing عقار اسكان سكني شقة شقق فلل",
  tech: "technology startup software ai تقنية تكنولوجيا ذكاء اصطناعي",
  personal: "portfolio personal resume creator ملف شخصي معرض اعمال بورتفوليو مدونة",
  "finance-business": "finance business banking fintech مالية بنوك محاسبة استثمار تداول أسهم",
  coaching: "coaching mentorship training courses تدريب مدرب دورة دورات",
  sas: "saas app apps web application dashboard تطبيق برمجيات لوحة تحكم",
  agency: "agency studio consultant وكالة وكالات استوديو",
  retail: "retail shop ecommerce commerce store shopping تجارة متجر متاجر محل تسوق",
  food: "restaurant food cafe coffee roastery bakery مطعم مطاعم طعام قهوة مقهى مقاهي كافيه كوفي محمصة مخبز حلويات",
  culture: "culture art music museum gallery فن فني فنان معرض معارض ثقافة متحف",
  education: "education course courses learning school university تعليم دراسة جامعة مدرسة مدارس دورة دورات",
  healthcare: "health healthcare medical hospital clinic dental dentist صحة صحي طب طبي طبيب مستشفى عيادة أسنان",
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
  show see like examples references website websites site page landing arabic rtl
  موقع مواقع إلكتروني تصميم عربي عربية صفحة هبوط مراجع أمثلة من في على مع عن قبل بعد أول
  منصة مركز بيع حضور دراسات خدمات شكله حلو حلوة مرتب زي ما تبدأ يعطي شوب
  نرغب إنشاء بدنا بل لكن but
  لون لونه ألوان ألوانه ألوانها شكل ستايل أسلوب طابع color colors style look feel mood
  لي لنا له فيه يكون اللي الي بس شي شوي عندي عميل شركة شركات
  صمم سوي سو ابني اعمل أنشئ برمج أبي أبغى ابغا أريد نريد أرغب ودي بدي عايز أشوف وريني عطني طلع
`).split(" "));

// Words worth trying against site names, but not worth reporting when nothing matches them.
const fillerWords = new Set(normalize(`
  could can would should you your help something nice good great best new modern this that it is are be have has
  very just also firm company business owner client customers users people using use called name
  لو سمحت ممكن تكفى رجاء شكرا هلا مرحبا السلام عليكم يا اخي انا احنا نحن انت هو هي هم هذا هذه هذي ذا كذا
  ان انه انها كان كانت يكون تكون يصير راح سوف قد كل كله جدا مره كثير اكثر زياده غير بدون حق حقي حقنا تبع
  و او ثم حتى لما عشان علشان لان اذا بعدين الان اليوم وين كيف وش ايش شنو ايه هل فيها فيهم به بها منه منها
  محتاج محتاجين نحتاج احتاج ابدا يعطي تعطي يعطيني عطنا سوا يسوي نسوي اعطني اقترح اختار شف شوف نشوف اشوف قارن
  شي شيء حاجه اشياء مثل زي مشابه مشابهه كويس حلوين جميل جميله ممتاز افضل احسن احلى مميز جديد خاص خاصه صغير كبير مختص
  مكتب محل مشروع مشروعي مشروعنا نشاط نشاطي شغلي عملاء عميل زبائن زبون ناس اسم اسمه يعرض نعرض يبيع نبيع ابيع
  الرياض جده الدمام الخبر مكه المدينه السعوديه دبي ابوظبي الامارات الكويت قطر الدوحه البحرين عمان القاهره مصر عمّان الاردن بيروت لبنان المغرب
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
    .flatMap(word => [word, word.replace(/^و?(?:بال|ال|لل)|^و/, "")]).filter(Boolean));
}

// Names also match on the start of a word, so "jalwa" finds "jalwaspaces". Short
// terms need the whole word, or "me" and "لي" would match inside unrelated names.
function matchesName(words: Set<string>, forms: string[]) {
  return forms.some(form => words.has(form) || (form.length >= 4 && [...words].some(word => word.startsWith(form))));
}

// "Not like the sites AI makes" names what the user does not want. Skip to the end of
// the clause, the next "I want", or a contrast such as "but".
const wants = "(?:[أا]بي|[أا]بغ[ىاي]|[أا]ريد|ودي|بدي|عايز|want|need)";
const contrast = `(?:و?${wants}|بل|و?لكن|but)`;
const negated = new RegExp(`(?<=^|\\s)(?:(?:ما|لا|مو|مش|موب|don't|do not)\\s+${wants}|مو|مش|موب|ليس|بدون|not|without)\\s(?:(?!\\s${contrast}\\s)[^،,.؛;!؟?\\n])*`, "giu");

function requestTerms(query: string) {
  const phrase = normalize(query);
  if (!phrase.includes(" ")) return phrase ? [phrase] : [];
  const words = normalize(query.replace(negated, " ")).split(" ");
  return [...new Set(words.filter(word => word && !wordForms(word).some(form => stopWords.has(form))))];
}

// عقاري, عقارية and عقارات share a stem. Only fixed vocabulary is stemmed; names stay exact.
function stem(word: string) {
  const base = word.replace(/(?:ات|يه|ي|ه)$/, "");
  return base.length >= 3 ? base : word;
}

function stems(words: Iterable<string>) {
  return new Set([...words].flatMap(word => [word, stem(word)]));
}

function hasSubject(words: Set<string>, term: string) {
  return [...stems(wordForms(term))].some(form => words.has(form));
}

function categoryWords(category: Category | null) {
  return category ? stems(textWords(category.name, category.slug, aliases[category.slug] ?? "")) : new Set<string>();
}

export function matchCategories(categories: Category[], query: string) {
  const terms = requestTerms(query);
  return categories.filter(category => {
    const words = categoryWords(category);
    return terms.some(term => hasSubject(words, term));
  });
}

export function unmatchedTerms(matches: Array<{ matchedTerms: string[] }>, query: string) {
  const matched = new Set(matches.flatMap(item => item.matchedTerms));
  return requestTerms(query).filter(term => !matched.has(term) && !wordForms(term).some(form => fillerWords.has(form)));
}

const styleVocabulary = styleIds.map(id => ({ id, words: textWords(id, styleWords[id] ?? "") }));

function stylesFor(term: string) {
  // Only the feminine ending is optional: وردي is pink, but ورد is flowers.
  const forms = wordForms(term).flatMap(form => [form, form.replace(/ه$/, "")]);
  return styleVocabulary.filter(({ words }) => forms.some(form => words.has(form))).map(({ id }) => id);
}

export function mentionsFonts(query: string) {
  return requestTerms(query).some(term => /^(?:[وبل]*(?:ال)?(?:خط|خطوط)|fonts?|typefaces?|typography)$/.test(term));
}

export function hasStyleWord(query: string) {
  return requestTerms(query).some(term => stylesFor(term).length);
}

// `styles` is an explicit choice, so it filters. Style words in the query only affect order,
// unless they are all the request has.
export function rank(entries: Entry[], query: string, category: Category | undefined, limit: number, styles: StyleId[] = []) {
  styles = [...new Set(styles)];
  const phrase = normalize(query);
  const terms = requestTerms(query);
  const termStyles = new Map(terms.map(term => [term, stylesFor(term)]));
  const wanted = [...new Set([...styles, ...[...termStyles.values()].flat()])];
  return entries.flatMap(entry => {
    if (category && category.slug !== entry.category?.slug) return [];
    const entryStyles = stylesOf(entry.slug);
    // Four styles matched by any one of them would return half the catalogue.
    if (styles.length && styles.filter(style => entryStyles.includes(style)).length < styles.length / 2) return [];
    const matchedStyles = wanted.filter(style => entryStyles.includes(style));
    const title = normalize(entry.name);
    const slug = normalize(entry.slug);
    const nameWords = textWords(title, slug);
    const facetWords = categoryWords(entry.category);
    const topicWords = stems(textWords(topics.get(entry.slug) ?? ""));
    const siteMatches = terms.filter(term => matchesName(nameWords, wordForms(term)) || hasSubject(topicWords, term));
    const categoryMatches = terms.filter(term => !siteMatches.includes(term) && hasSubject(facetWords, term));
    const styleMatches = terms.filter(term => termStyles.get(term)!.some(style => entryStyles.includes(style)));
    const exact = Boolean(phrase && (title === phrase || slug === phrase));
    const score = (exact ? 20 : 0) + siteMatches.length * 4 + categoryMatches.length;
    const matchScope = siteMatches.length ? "site" : categoryMatches.length ? "category" : matchedStyles.length ? "style" : "browse";
    // A chosen category is a clear request, so its other websites follow the matches.
    return score || matchedStyles.length || !phrase || category ? [{
      ...entry,
      matchedTerms: terms.filter(term => siteMatches.includes(term) || categoryMatches.includes(term) || styleMatches.includes(term)),
      styles: entryStyles,
      matchedStyles,
      matchScope,
      score,
    }] : [];
  }).sort((a, b) => Number(b.matchScope === "site") - Number(a.matchScope === "site") || (styles.length ? 0 : Number(b.score > 0) - Number(a.score > 0))
    || b.matchedStyles.length - a.matchedStyles.length || b.score - a.score).slice(0, limit)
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
