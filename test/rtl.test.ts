import { expect, it } from "vitest";
import { arabicDesignAdvice, rtlGuidance, rtlTopicIds } from "../shared/rtl";

it("provides complete bilingual RTL guidance topics", () => {
  expect(rtlGuidance.map(topic => topic.id)).toEqual(rtlTopicIds);
  expect(rtlGuidance.every(topic =>
    topic.titleAr && topic.titleEn && topic.summaryAr && topic.summaryEn && topic.rules.length >= 3
    && topic.rules.every(rule => rule.ar && rule.en))).toBe(true);
  expect(rtlGuidance.find(topic => topic.id === "bidi")?.rules.some(rule => rule.en.includes("bdi"))).toBe(true);
});

it("keeps the advice sent with every recommendation short", () => {
  expect(arabicDesignAdvice).toHaveLength(7);
  expect(arabicDesignAdvice.every(rule => rule.trim())).toBe(true);
  expect(arabicDesignAdvice.join(" ").length).toBeLessThan(1000);
});
