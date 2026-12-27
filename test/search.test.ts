import { describe, expect, it } from "vitest";
import type { Entry } from "../src/parse";
import { rank } from "../src/search";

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
