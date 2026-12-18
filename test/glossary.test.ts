import { expect, it } from "vitest";
import { glossary, glossaryCategories } from "../shared/glossary";
import { searchGlossary } from "../src/search";

it("finds glossary terms in Arabic and English", () => {
  expect(glossaryCategories.map(category => category.id)).toEqual(["layout", "typography", "rtl", "interface"]);
  expect(glossary.every(term => term.ar && term.en && term.definitionAr && term.definitionEn)).toBe(true);
  const ids = glossary.map(term => term.id);
  expect(ids).toHaveLength(new Set(ids).size);
  expect(searchGlossary(glossary, "bidi", 5)[0]).toMatchObject({ id: "bidi-isolation", en: "Bidi isolation" });
  expect(searchGlossary(glossary, "visual hierarchy", 1)[0]).toMatchObject({
    id: "visual-hierarchy", matchedTerms: ["visual", "hierarchy"],
  });
  const Arabic = searchGlossary(glossary, "التباعد", 5);
  expect(Arabic.map(term => term.id)).toEqual(expect.arrayContaining(["letter-spacing", "line-height"]));
  expect(Arabic[0]?.matchedTerms).toContain("التباعد");
  expect(searchGlossary(glossary, "لا يوجد", 5).map(term => term.id)).toContain("empty-state");
  expect(searchGlossary(glossary, "zzzz", 5)).toEqual([]);
  expect(searchGlossary(glossary, "", 3)).toHaveLength(3);
});
