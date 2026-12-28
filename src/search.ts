import type { GlossaryTerm } from "../shared/glossary";
import type { Category, Entry, Font } from "./parse";
import { isFeature, purposeIds, purposesOf, purposeWords, type PurposeId } from "./purposes";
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
  retail: "retail",
  food: "restaurant food cafe coffee roastery bakery مطعم مطاعم طعام قهوة مقهى مقاهي كافيه كوفي محمصة مخبز حلويات",
  culture: "culture art music museum gallery فن فني فنان معرض معارض ثقافة متحف",
  education: "education course courses learning school university تعليم دراسة جامعة مدرسة مدارس دورة دورات",
  healthcare: "health healthcare medical hospital clinic dental dentist صحة صحي طب طبي طبيب مستشفى عيادة أسنان",
};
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

export function hasPurposeWord(query: string) {
  return requestTerms(query).some(term => purposesFor(term).length);
}

export function hasStyleWord(query: string) {
  return requestTerms(query).some(term => stylesFor(term).length);
}

const purposeVocabulary = purposeIds.map(id => ({ id, words: stems(textWords(id, purposeWords[id])) }));

function purposesFor(term: string) {
  return purposeVocabulary.filter(({ words }) => hasSubject(words, term)).map(({ id }) => id);
}

type Choices = { category?: Category; styles: StyleId[]; purposes: PurposeId[] };

// Purposes, styles, and category are explicit choices. A purpose searches every category,
// because Ilham files each website under one. Styles then order those websites, and only
// filter when no purpose was chosen. Words in the query match on their own.
function isCandidate(entry: Entry, { category, styles, purposes }: Choices) {
  if (purposes.some(purpose => purposesOf(entry.slug).includes(purpose))) return true;
  if (category && category.slug !== entry.category?.slug) return false;
  if (purposes.length) return Boolean(category);
  // Four styles matched by any one of them would return half the catalogue.
  return styles.filter(style => stylesOf(entry.slug).includes(style)).length >= styles.length / 2;
}

export function rank(entries: Entry[], query: string, category: Category | undefined, limit: number, styles: StyleId[] = [], purposes: PurposeId[] = []) {
  styles = [...new Set(styles)];
  const phrase = normalize(query);
  const terms = requestTerms(query).map(term => ({ term, forms: wordForms(term), styles: stylesFor(term), purposes: purposesFor(term) }));
  const wantedStyles = [...new Set([...styles, ...terms.flatMap(term => term.styles)])];
  const wantedPurposes = [...new Set([...purposes, ...terms.flatMap(term => term.purposes)])];
  return entries.filter(entry => isCandidate(entry, { category, styles, purposes })).flatMap(entry => {
    const entryStyles = stylesOf(entry.slug);
    const entryPurposes = purposesOf(entry.slug);
    const matchedStyles = wantedStyles.filter(style => entryStyles.includes(style));
    const matchedPurposes = wantedPurposes.filter(purpose => entryPurposes.includes(purpose));
    const title = normalize(entry.name);
    const slug = normalize(entry.slug);
    const nameWords = textWords(title, slug);
    const facetWords = categoryWords(entry.category);
    const nameMatches = terms.filter(({ forms }) => matchesName(nameWords, forms));
    const categoryMatches = terms.filter(({ term }) => hasSubject(facetWords, term));
    const labelMatches = terms.filter(term => term.styles.some(style => entryStyles.includes(style)) || term.purposes.some(purpose => entryPurposes.includes(purpose)));
    const exact = Boolean(phrase && (title === phrase || slug === phrase));
    const chosen = purposes.filter(purpose => entryPurposes.includes(purpose) && !isFeature(purpose)).length;
    const kinds = matchedPurposes.filter(purpose => !isFeature(purpose)).length;
    const score = (exact ? 20 : 0) + (nameMatches.length + kinds) * 4 + matchedPurposes.length - kinds + categoryMatches.length;
    const matchScope = nameMatches.length ? "site" : kinds ? "purpose" : categoryMatches.length ? "category"
      : matchedPurposes.length ? "purpose" : matchedStyles.length ? "style" : "browse";
    const { length: styleCount } = matchedStyles;
    const specific = nameMatches.length || kinds ? 1 : 0;
    // A chosen category is a clear request, so its other websites follow the matches.
    if (!score && !styleCount && phrase && !category) return [];
    return [{
      entry: {
        ...entry,
        matchedTerms: terms.filter(term => [nameMatches, categoryMatches, labelMatches].some(matches => matches.includes(term))).map(({ term }) => term),
        purposes: entryPurposes, matchedPurposes, styles: entryStyles, matchedStyles, matchScope,
      },
      // Compared left to right. Chosen purposes come first, then the closest look.
      order: [Number(exact), Math.min(chosen, 1), Math.min(nameMatches.length, 1), styles.length ? styleCount : 0, specific, styles.length ? 0 : Math.min(score, 1), styleCount, score],
    }];
  }).sort((a, b) => {
    const index = a.order.findIndex((value, position) => value !== b.order[position]);
    return index < 0 ? 0 : b.order[index]! - a.order[index]!;
  }).slice(0, limit).map(({ entry }) => entry);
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
