import { describe, expect, it, vi } from "vitest";
import { cdn, origin, parseCatalogue, parseWebsite, screenshotUrl } from "../src/parse";
import { rank } from "../src/search";
import { createSource, readBounded } from "../src/source";
import { detail, home } from "./fixtures";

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
    [shotUrl]: () => Response.redirect(target, 308),
    [target]: () => new Response(webp, { headers: { "Content-Type": "image/webp" } }),
    ...assets,
  };
  return vi.fn<typeof fetch>(async input => routes[String(input)]?.() ?? new Response(null, { status: 404 }));
}

describe("Ilham extraction and search", () => {
  it("extracts categories and matches Arabic diacritics and English category keywords", () => {
    const { entries, categories } = parseCatalogue(home);
    expect(categories.map(item => item.slug)).toEqual(["sas", "food"]);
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
    await expect(source.screenshot("sample-invoice", 0)).resolves.toMatchObject({ mimeType: "image/webp", bytes: webp });
    expect(fetcher.mock.calls.every(([, options]) => options?.redirect === "manual")).toBe(true);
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
    expect(results[0]).toMatchObject({ slug: "fatora", matchScope: "site" });
  }
  expect(rank([generic], "invoicing dashboard", undefined, 1)[0]).toMatchObject({
    matchedTerms: ["dashboard"], matchScope: "category",
  });
});
