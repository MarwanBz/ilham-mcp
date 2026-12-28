import { describe, expect, it, vi } from "vitest";
import { cdn, origin, parseCatalogue, parseFont, parseFonts, parseWebsite, screenshotUrl } from "../src/parse";
import { rank, rankFonts } from "../src/search";
import { createSource, readBounded } from "../src/source";
import { detail, fontDetail, fontHome, home } from "./fixtures";

const shotUrl = `${cdn}/screenshots/sample.webp`;
const target = `${origin}/screenshots/sample.webp`;
const policy = "User-agent: *\nAllow: /";

// Keep a tiny generated WebP in the test. No third-party screenshot is bundled.
const webp = Uint8Array.from(atob("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEAAUAmJaQAA3AA/v89WAAAAA=="), c => c.charCodeAt(0));

function fakeFetch(assets: Record<string, () => Response> = {}) {
  const routes: Record<string, () => Response> = {
    [`${origin}/robots.txt`]: () => new Response(policy),
    [`${cdn}/robots.txt`]: () => Response.redirect(`${origin}/robots.txt`, 308),
    [`${origin}/`]: () => new Response(home),
    [`${origin}/websites/sample-invoice/`]: () => new Response(detail),
    [`${origin}/fonts/`]: () => new Response(fontHome),
    [`${origin}/fonts/sample-sans/`]: () => new Response(fontDetail),
    [shotUrl]: () => Response.redirect(target, 308),
    [target]: () => new Response(webp, { headers: { "Content-Type": "image/webp" } }),
    ...assets,
  };
  return vi.fn<typeof fetch>(async input => routes[String(input)]?.() ?? new Response(null, { status: 404 }));
}

describe("Ilham extraction and search", () => {
  it("extracts categories and matches Arabic diacritics and English category keywords", () => {
    const { entries, categories } = parseCatalogue(home);
    expect(categories.map(item => item.slug)).toEqual(["sas", "food", "healthcare"]);
    expect(rank(entries, "فاتورة", undefined, 1)[0]?.slug).toBe("sample-invoice");
    expect(rank(entries, "restaurant website", undefined, 1)[0]?.matchedTerms).toEqual(["restaurant"]);
    expect(rank(entries, "", categories[0], 10)).toHaveLength(1);
    expect(rank(entries, "unrelated", undefined, 10)).toEqual([]);
  });

  it("extracts only entry metadata and supported gallery images", () => {
    expect(parseWebsite(detail, "sample-invoice")).toMatchObject({
      name: "فَاتورة", description: "وصف من الدليل", category: { slug: "sas" },
      sourceUrl: "https://example.org/ar", fonts: ["Sample Sans"],
      technologies: ["Next.js"], colors: ["#abcdef"], screenshots: [{ index: 0, url: shotUrl }],
    });
    expect(parseWebsite(detail, "sample-invoice").screenshots).toHaveLength(1);
    expect(screenshotUrl("https://ilham.io.evil.example/screenshots/test.webp")).toBeNull();
    expect(screenshotUrl("https://ilham.io/screenshots/test.webp?remote=anything")).toBeNull();
    expect(() => parseCatalogue("<h1>Unavailable</h1>")).toThrow(/markup/);
  });
});

describe("bounded upstream access", () => {
  it("coalesces catalogue calls and returns image bytes via Ilham's known redirect", async () => {
    const fetcher = fakeFetch();
    const source = createSource(fetcher, 0);
    await Promise.all([source.catalogue(), source.catalogue()]);
    expect(fetcher.mock.calls.filter(([url]) => url === `${origin}/`)).toHaveLength(1);
    await expect(source.screenshot("sample-invoice", 0)).resolves.toMatchObject({
      mimeType: "image/webp", bytes: webp, pageUrl: `${origin}/websites/sample-invoice/`,
    });
    expect(fetcher.mock.calls.every(([, options]) => options?.redirect === "manual")).toBe(true);
  });

  it("loads and caches the font index and font pages", async () => {
    const fetcher = fakeFetch();
    const source = createSource(fetcher, 0);
    await Promise.all([source.fonts(), source.fonts()]);
    expect(fetcher.mock.calls.filter(([url]) => url === `${origin}/fonts/`)).toHaveLength(1);
    await expect(source.fonts()).resolves.toEqual([
      { slug: "sample-sans", name: "Sample Sans", websiteCount: 12, ilhamUrl: `${origin}/fonts/sample-sans/` },
      { slug: "arabic-serif", name: "Arabic Serif", websiteCount: 3, ilhamUrl: `${origin}/fonts/arabic-serif/` },
    ]);
    await expect(source.font("sample-sans")).resolves.toMatchObject({
      name: "Sample Sans", description: "مواقع تستخدم خط Sample Sans", websiteCount: 1,
      websites: [{ slug: "sample-invoice", name: "فَاتورة", categoryName: "تطبيقات ويب", ilhamUrl: `${origin}/websites/sample-invoice/` }],
    });
    await expect(source.font("../fonts")).rejects.toThrow(/slug/);
  });

  it("does not follow unexpected redirects or allow arbitrary slugs", async () => {
    const fetcher = fakeFetch({ [shotUrl]: () => Response.redirect("https://example.org/") });
    const source = createSource(fetcher, 0);
    await expect(source.website("../robots.txt")).rejects.toThrow(/slug/);
    expect(fetcher).not.toHaveBeenCalled();
    await expect(source.screenshot("sample-invoice", 0)).rejects.toThrow(/unsupported screenshot URL/);
    expect(fetcher.mock.calls.some(([url]) => String(url).includes("example.org"))).toBe(false);
  });

  it("honors robots and rate limit errors", async () => {
    const denied = fakeFetch({
      [`${origin}/robots.txt`]: () => new Response("User-agent: *\nDisallow: /websites/"),
    });
    await expect(createSource(denied, 0).website("sample-invoice")).rejects.toThrow(/disallows/);
    expect(denied).toHaveBeenCalledTimes(1);
    const limited = fakeFetch({ [`${origin}/`]: () => new Response(null, { status: 429, headers: { "Retry-After": "120" } }) });
    const source = createSource(limited, 0);
    await expect(source.catalogue()).rejects.toThrow(/429/);
    await expect(source.catalogue()).rejects.toMatchObject({ code: "UPSTREAM_BACKOFF", retryAfterSeconds: 120 });
    await expect(source.website("sample-invoice")).rejects.toThrow(/limited upstream/);
    expect(limited).toHaveBeenCalledTimes(2);
  });

  it("rejects oversized streams, invalid content and unsupported indexes", async () => {
    await expect(readBounded(new Response(new Uint8Array(20)), 10)).rejects.toThrow(/size limit/);
    const source = createSource(fakeFetch({
      [target]: () => new Response("invalid", { headers: { "Content-Type": "image/webp" } }),
    }), 0);
    await expect(source.screenshot("sample-invoice", 0)).rejects.toThrow(/unreadable/);
    await expect(source.screenshot("sample-invoice", 1)).rejects.toThrow(/no supported screenshot/);
  });
});

it("ranks verified bilingual topics above shared category aliases", () => {
  const { entries } = parseCatalogue(home);
  const generic = entries[0]!;
  const fatora = { ...generic, slug: "fatora", name: "فاتورة" };
  for (const query of ["Arabic invoicing dashboard", "محاسبة وفواتير", "فواتير dashboard"]) {
    const results = rank([generic, fatora], query, undefined, 2);
    expect(results[0]).toMatchObject({ slug: "fatora", matchedPurposes: expect.arrayContaining(["accounting"]) });
  }
  expect(rank([generic], "invoicing dashboard", undefined, 1)[0]).toMatchObject({
    matchedTerms: ["dashboard"], matchScope: "category",
  });
});

it("extracts font lists and ranks fonts by relevance and website count", () => {
  const fonts = parseFonts(fontHome);
  expect(fonts[0]).toEqual({ slug: "sample-sans", name: "Sample Sans", websiteCount: 12, ilhamUrl: `${origin}/fonts/sample-sans/` });
  expect(parseFont(fontDetail, "sample-sans")).toMatchObject({
    name: "Sample Sans", websiteCount: 1,
    websites: [{ slug: "sample-invoice", categoryName: "تطبيقات ويب" }],
  });
  expect(() => parseFonts("<main>Unavailable</main>")).toThrow(/markup/);
  expect(() => parseFont("<main></main>", "sample-sans")).toThrow(/markup/);
  expect(rankFonts(fonts, "", 2).map(font => font.slug)).toEqual(["sample-sans", "arabic-serif"]);
  expect(rankFonts(fonts, "arabic serif", 2)[0]?.slug).toBe("arabic-serif");
});

it("drops the build hash that some published font labels carry", () => {
  const page = (label: string) => parseWebsite(detail.replace("Sample Sans", label), "sample").fonts;
  expect(page("Alexandria 078f95")).toEqual(["Alexandria"]);
  expect(page("Alexandria")).toEqual(["Alexandria"]);
  expect(page("Aref Ruqaa B20e90")).toEqual(["Aref Ruqaa"]);
  expect(page("Huwiya Arabic 12837ad65c7d036c")).toEqual(["Huwiya Arabic"]);
  expect(page("Cairo Facade")).toEqual(["Cairo Facade"]);
});
