import { describe, expect, it } from "vitest";
import type { Entry } from "../src/parse";
import { matchCategories, rank, unmatchedTerms } from "../src/search";

const names: Record<string, string> = {
  personal: "موقع شخصي", food: "مطاعم وكافيهات", "real-estate": "عقارات", retail: "متاجر",
  education: "تعليم", healthcare: "صحة", "finance-business": "مال وأعمال", coaching: "تدريب",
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
    ["ابغى متجر عطور", "hboob"],
    ["صمّم موقع لمتجر عطور", "hboob"],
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
    ["ودي بموقع لمحل عبايات في الرياض", "hboob"],
    ["أبغى موقع لمتجري أبيع فيه عطور", "hboob"],
    ["ابغى متجر عطور يكون شكله حلو ومرتب مو زي المواقع الي يسويها الذكاء الاصطناعي، وريني أمثلة قبل ما تبدأ", "hboob"],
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
    expect(slugs("صفحة هبوط لدورة تدريبية").sort()).toEqual(["salehrealestate", "sample-school"]);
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
    expect(rank([entry("67autosa", "٦٧ للعناية بالسيارات", "retail")], "ورشة تصليح سيارات", undefined, 5)[0]?.matchedTerms).toEqual(["سيارات"]);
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
