import { describe, expect, it } from "vitest";
import type { Entry } from "../src/parse";
import { matchCategories, rank, unmatchedTerms } from "../src/search";
import { purposeIds, purposeSlugs, purposesOf, type PurposeId } from "../src/purposes";
import { labelledSlugs, styleIds, stylesOf } from "../src/styles";

const names: Record<string, string> = {
  personal: "موقع شخصي", food: "مطاعم وكافيهات", "real-estate": "عقارات", retail: "متاجر",
  education: "تعليم", culture: "ثقافة", healthcare: "صحة", "finance-business": "مال وأعمال", coaching: "تدريب",
};
function entry(slug: string, name: string, category?: string): Entry {
  return {
    slug, name, ilhamUrl: `https://ilham.io/websites/${slug}/`, thumbnailUrl: `https://ilham.b-cdn.net/screenshots/${slug}.webp`,
    category: category ? { slug: category, name: names[category]!, url: `https://ilham.io/category/${category}/` } : null,
  };
}

// Real catalogue names that used to win because they contain a piece of a request word.
const entries = [
  entry("whodesign-ma", "المصممين المغاربة", "personal"),
  entry("bravome", "منصة برافو مي التعليمية | الوجهة الاولى للطالب الجامعي"),
  entry("tabby", "تابي", "finance-business"),
  entry("deerapp", "Deer (دير) | Arabic-first AI workspace for teams"),
  entry("salehrealestate", "صالح الغامدي", "coaching"),
  entry("thamra", "ثمرة", "food"),
  entry("jalwaspaces", "مساحات جلوة", "real-estate"),
  entry("hboob", "هبوب", "retail"),
  entry("zid", "زد"),
  entry("sample-school", "أكاديمية", "education"),
  entry("sample-clinic", "عناية", "healthcare"),
];
const slugs = (query: string) => rank(entries, query, undefined, 10).map(item => item.slug);

describe("natural-language requests", () => {
  it.each([
    ["صمّم موقع لمحمصة قهوة", "thamra"],
    ["صمّم لي موقع لمطعم", "thamra"],
    ["سوّي لي موقع لشركة عقارات", "jalwaspaces"],
    ["أبي موقع للعقارات", "jalwaspaces"],
    ["ابغى متجر عطور", "zid"],
    ["صمّم موقع لمتجر عطور", "zid"],
    ["موقع لمدرسة", "sample-school"],
    ["صمّم موقع لعيادة أسنان", "sample-clinic"],
    ["Make me a landing page for a restaurant", "thamra"],
    ["I want a website for a school", "sample-school"],
    ["Design a website for a dental clinic", "sample-clinic"],
  ])("%s", (query, expected) => {
    expect(slugs(query)).toEqual([expected]);
  });

  // Requests that failed when people-style prompts were tried against the server.
  it.each([
    ["ودي بموقع لمحل عبايات في الرياض", "zid"],
    ["أبغى موقع لمتجري أبيع فيه عطور", "zid"],
    ["ابغى متجر عطور يكون شكله حلو ومرتب مو زي المواقع الي يسويها الذكاء الاصطناعي، وريني أمثلة قبل ما تبدأ", "zid"],
    ["موقع شركة تطوير عقاري في الرياض، فخم وهادي", "jalwaspaces"],
    ["أرغب في تصميم موقع إلكتروني لشركة عقارية", "jalwaspaces"],
    ["بدي صفحة لكافيه صغير", "thamra"],
    ["صمّم لي موقع لكوفي شوب مختص في جدة، أبي أشوف مراجع عربية أول", "thamra"],
    ["بورتفوليو", "whodesign-ma"],
    ["مدونة شخصية", "whodesign-ma"],
    ["مدارس", "sample-school"],
    ["عيادات", "sample-clinic"],
  ])("%s", (query, expected) => {
    expect(slugs(query)[0]).toBe(expected);
  });

  it("links courses to both training and education", () => {
    expect(slugs("صفحة هبوط لدورة تدريبية").sort()).toEqual(["bravome", "salehrealestate", "sample-school"]);
  });

  it.each([
    ["مش عايز موقع زي الوكالات عايز مطعم", ["thamra"]],
    ["ما أبغى متجر، أبغى موقع شخصي", ["whodesign-ma"]],
    ["لا أريد فندق بل مطعم", ["thamra"]],
    ["I want not a hotel but a restaurant", ["thamra"]],
    ["لا أريد عقارات وأريد مطعم", ["thamra"]],
    ["I do not want a shop, I want a restaurant", ["thamra"]],
    ["موقع عقارات بدون مطاعم", ["jalwaspaces"]],
    ["منصة ومركز للبيع", []],
    ["مشاريع سكنية وشقق للبيع", ["jalwaspaces"]],
  ])("%s", (query, expected) => {
    expect(slugs(query)).toEqual(expected);
  });

  it("finds a word behind an attached preposition in a site name", () => {
    expect(rank([entry("67autosa", "٦٧ للعناية بالسيارات", "retail")], "ورشة تصليح سيارات", undefined, 5)[0]?.matchedTerms).toEqual(["ورشه", "سيارات"]);
  });

  it("returns a whole category with the best matches first", () => {
    const retail = entries.find(item => item.slug === "hboob")!.category!;
    const shops = [entry("cars", "سيارات", "retail"), entry("hboob", "هبوب", "retail")];
    expect(rank(shops, "هبوب عطور", retail, 5).map(item => [item.slug, item.matchScope]))
      .toEqual([["hboob", "site"], ["cars", "browse"]]);
  });

  it("keeps a one-word search for a common word", () => {
    expect(rank([entry("ali", "علي أحمد", "personal")], "علي", undefined, 5)).toHaveLength(1);
  });

  it("reports subject words that nothing matched", () => {
    const query = "صمّم متجر عطور";
    expect(unmatchedTerms(rank(entries, query, undefined, 10), query)).toEqual(["عطور"]);
  });

  it("leaves filler and place names out of the unmatched words", () => {
    const query = "ابغى متجر عطور في الرياض يكون شكله حلو ومرتب مو زي المواقع الي يسويها الذكاء الاصطناعي، وريني أمثلة قبل ما تبدأ";
    expect(unmatchedTerms(rank(entries, query, undefined, 10), query)).toEqual(["عطور"]);
    expect(unmatchedTerms([], "محتاجين موقع لمكتب محاماة، يكون نظيف ويعطي ثقة للعملاء، لو سمحت")).toEqual(["محاماه", "نظيف", "ثقه"]);
    expect(unmatchedTerms([], "Could you please help me build something nice for my law firm")).toEqual(["law"]);
  });

  it("recognizes a category in a full sentence", () => {
    const categories = entries.flatMap(item => item.category ?? []);
    expect(matchCategories(categories, "موقع لعيادة تجميل وأسنان، يكون نظيف ويعطي ثقة").map(item => item.slug)).toEqual(["healthcare"]);
  });

  it("does not match a piece of a word", () => {
    expect(slugs("صمم")).not.toContain("tabby");
    expect(slugs("مي")).toEqual(["bravome"]);
    expect(slugs("estate")).toEqual(["jalwaspaces"]);
  });

  it("still finds sites by name, slug, and the start of a longer word", () => {
    expect(slugs("تابي")).toEqual(["tabby"]);
    expect(slugs("مصمم")).toEqual(["whodesign-ma"]);
    expect(slugs("jalwa")).toEqual(["jalwaspaces"]);
    expect(slugs("whodesign-ma")).toEqual(["whodesign-ma"]);
    expect(slugs("جلوة")).toEqual(["jalwaspaces"]);
  });

  it("ignores an attached prefix in the site name too", () => {
    const agency = entry("contentpower", "قوة المحتوى للتسويق");
    expect(rank([...entries, agency], "وكالة تسويق في جدة", undefined, 5)[0]).toMatchObject({ slug: "contentpower", matchedTerms: ["تسويق"] });
  });
});

describe("style search", () => {
  const styled = [
    entry("daftra", "دفترة", "finance-business"),
    entry("jalwaspaces", "مساحات جلوة", "real-estate"),
    entry("mashhad", "مشهد", "real-estate"),
    entry("hend-beauty", "هند", "coaching"),
    entry("new-site", "موقع جديد", "real-estate"),
  ];
  const find = (query: string, styles: typeof styleIds[number][] = []) => rank(styled, query, undefined, 10, styles);

  it("uses only known styles, once per website", () => {
    for (const slug of labelledSlugs) {
      const styles = stylesOf(slug);
      expect(styles.filter(style => !styleIds.includes(style)), slug).toEqual([]);
      expect(new Set(styles).size, slug).toBe(styles.length);
      expect(styles.includes("dark") && styles.includes("light"), slug).toBe(false);
    }
  });

  it.each(["موقع فخم", "أبي شي أفخم شوي", "موقع بفخامة", "luxury website"])("understands %s", query => {
    expect(find(query).map(item => item.slug).sort()).toEqual(["hend-beauty", "jalwaspaces", "mashhad"]);
    expect(find(query)[0]).toMatchObject({ matchScope: "style" });
  });

  it("puts the right subject in the right style first", () => {
    const results = find("شركة عقارية فخمة وألوانها داكنة");
    expect(results.map(item => item.slug)).toEqual(["mashhad", "jalwaspaces", "new-site", "hend-beauty"]);
    expect(unmatchedTerms(results, "شركة عقارية فخمة وألوانها داكنة")).toEqual([]);
  });

  it("keeps only websites with a requested style, closest first", () => {
    expect(find("عقارات", ["luxury", "dark"]).map(item => [item.slug, item.matchedStyles]))
      .toEqual([["jalwaspaces", ["luxury", "dark"]], ["mashhad", ["luxury"]], ["hend-beauty", ["luxury"]]]);
    expect(find("", ["playful"])).toEqual([]);
  });

  it("puts a full style match above a loose category word", () => {
    const shops = [entry("desert-master", "ديزرت", "retail"), entry("hend-beauty", "هند", "coaching")];
    expect(rank(shops, "متجر عطور", undefined, 5, ["luxury", "black", "gold"])[0]?.slug).toBe("hend-beauty");
  });

  it.each([
    ["مشتل نباتات وورد", []],
    ["مربط خيل عربية اصيلة", []],
    ["موقع وردي ناعم", ["pink", "calm"]],
    ["ألوان وردية", ["pink"]],
  ])("reads only real style words in %s", (query, expected) => {
    const site = [entry("hayaa-zaydan", "حياة", "coaching"), entry("diriyah", "الدرعية", "coaching")];
    expect(rank(site, query, site[0]!.category!, 5)[0]?.matchedStyles.sort()).toEqual([...expected].sort());
  });

  it("needs at least half of several styles", () => {
    const sites = [entry("nashra", "نشرة"), entry("hend-beauty", "هند"), entry("raseel", "رسيل")];
    expect(rank(sites, "", undefined, 5, ["luxury", "minimal", "calm", "gold"]).map(item => item.slug)).toEqual(["raseel", "nashra", "hend-beauty"]);
    expect(rank(sites, "", undefined, 5, ["gold", "gold", "minimal"]).map(item => item.slug)).toContain("nashra");
    expect(rank(sites, "", undefined, 5, ["luxury", "purple", "red", "gold"]).map(item => item.slug)).toEqual(["hend-beauty", "raseel"]);
  });

  it("ignores a style the user rejects", () => {
    expect(find("موقع عقارات مو فخم").map(item => item.matchedStyles)).toEqual([[], [], []]);
  });
});

describe("purpose search", () => {
  const sites = [
    entry("oloacademy", "أكاديمية علو", "education"), entry("tarteel", "ترتيل"), entry("elminshawy", "المنشاوي", "culture"),
    entry("madarplatform", "مدار"), entry("hbob", "هبوب", "retail"), entry("67autosa", "٦٧", "retail"),
    entry("tuwaiq-edu", "طويق", "coaching"), entry("raseel", "رسيل"), entry("resal", "رسال"), entry("zid", "زد"),
    entry("dima-najjar", "ديمة", "coaching"), entry("new-site", "جديد", "education"),
  ];
  const find = (query: string, purposes: PurposeId[] = [], category?: string, styles: typeof styleIds[number][] = []) =>
    rank(sites, query, sites.find(item => item.category?.slug === category)?.category ?? undefined, 10, styles, purposes).map(item => item.slug);

  it("uses only known purposes, once per website", () => {
    for (const slug of purposeSlugs) {
      const purposes = purposesOf(slug);
      expect(purposes.filter(purpose => !purposeIds.includes(purpose)), slug).toEqual([]);
      expect(new Set(purposes).size, slug).toBe(purposes.length);
    }
  });

  it.each([
    ["تطبيق تحفيظ قرآن للأطفال", ["tarteel", "elminshawy"]],
    ["شركة نقل عفش وتخزين", ["madarplatform", "hbob"]],
    ["دورات برمجة", ["oloacademy", "tuwaiq-edu"]],
    ["ورشة تصليح سيارات", ["67autosa"]],
    ["متجر عطور", ["zid"]],
  ])("finds %s in any category", (query, expected) => {
    expect(find(query).slice(0, expected.length).sort()).toEqual([...expected].sort());
  });

  it.each([
    ["point of sale", "alcashier"], ["نشرة بريدية لصناع المحتوى", "nashra"], ["دعم العملاء", "trytend"],
    ["فواتير", "daftra"], ["عروض تقديمية", "preznta"], ["امتثال", "bynh"],
  ])("still finds the earlier topic %s", (query, slug) => {
    expect(rank([...sites, entry(slug, slug)], query, undefined, 1)[0]?.slug).toBe(slug);
  });

  it("does not let a chosen category hide a matching purpose", () => {
    expect(find("تحفيظ", ["islamic"], "education")).toEqual(["tarteel", "elminshawy", "oloacademy", "new-site"]);
  });

  it("orders websites with the same purpose by style", () => {
    expect(find("متجر عطور", ["gifts", "beauty"], undefined, ["luxury", "gold"])).toEqual(["raseel", "resal"]);
  });

  it("treats a shared feature as weaker than a purpose", () => {
    expect(find("", ["booking", "gifts"])).toEqual(["raseel", "resal", "dima-najjar"]);
  });
});
