import { load } from "cheerio/slim";
import { z } from "zod";

export const origin = "https://ilham.io";
export const cdn = "https://ilham.b-cdn.net";
export const slugPattern = /^[a-z0-9][a-z0-9-]{0,79}$/;

export interface Category {
  slug: string;
  name: string;
  url: string;
}

export interface Entry {
  slug: string;
  name: string;
  ilhamUrl: string;
  category: Category | null;
  thumbnailUrl: string | null;
}

export class SourceError extends Error {
  constructor(
    message: string,
    readonly code = "SOURCE_ERROR",
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
  }
}

export function publicUrl(value: string | undefined): URL | null {
  if (!value) return null;
  try {
    const url = new URL(value, origin);
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function screenshotUrl(value: string | undefined): string | null {
  const url = publicUrl(value);
  if (!url || ![origin, cdn].includes(url.origin) || url.search || url.hash ||
      !/^\/screenshots\/[a-z0-9][a-z0-9_-]*\.(?:webp|png|jpe?g)$/i.test(url.pathname)) return null;
  return url.href;
}

function routeSlug(href: string | undefined, section: "category" | "websites") {
  const url = publicUrl(href);
  if (url?.origin !== origin || url.search || url.hash) return null;
  const [, prefix, slug, trailing] = url.pathname.split("/");
  return prefix === section && slug && trailing === "" &&
    url.pathname === `/${section}/${slug}/` && slugPattern.test(slug) ? slug : null;
}

export function parseCatalogue(html: string) {
  const $ = load(html);
  const categories = new Map<string, Category>();
  $("main a[href]").each((_, element) => {
    const slug = routeSlug($(element).attr("href"), "category");
    const name = $(element).text().trim();
    if (slug && name && !categories.has(slug)) {
      categories.set(slug, { slug, name, url: `${origin}/category/${slug}/` });
    }
  });

  const byName = new Map(Array.from(categories.values(), category => [category.name, category]));
  const entries = new Map<string, Entry>();
  $("main a.card[href]").each((_, element) => {
    const card = $(element);
    const slug = routeSlug(card.attr("href"), "websites");
    const name = card.find("h2").first().text().trim();
    if (!slug || !name) return;
    entries.set(slug, {
      slug, name, ilhamUrl: `${origin}/websites/${slug}/`,
      category: byName.get(card.find(".t-chip-label").first().text().trim()) ?? null,
      thumbnailUrl: screenshotUrl(card.find("img").first().attr("src")),
    });
  });
  if (!entries.size || !categories.size) throw new SourceError("Ilham's catalogue markup changed or is unavailable.");
  return { categories: [...categories.values()], entries: [...entries.values()] };
}

const breadcrumbs = z.object({
  "@type": z.literal("BreadcrumbList"),
  itemListElement: z.array(z.object({ name: z.string(), item: z.string() })),
});

export function parseWebsite(html: string, slug: string) {
  const $ = load(html);
  const detail = $("main .entry-detail").first();
  const name = detail.find("h1").first().text().trim();
  if (!name) throw new SourceError("Ilham's detail markup changed or is unavailable.");

  let category: Category | null = null;
  for (const script of $('script[type="application/ld+json"]').toArray()) {
    let data: unknown;
    try {
      data = JSON.parse($(script).text());
    } catch {
      continue;
    }
    const parsed = breadcrumbs.safeParse(data);
    if (!parsed.success) continue;
    for (const item of parsed.data.itemListElement) {
      const categorySlug = routeSlug(item.item, "category");
      if (categorySlug) category = { slug: categorySlug, name: item.name, url: item.item };
    }
  }
  if (!category) {
    for (const anchor of detail.find(".entry-rail a[href]").toArray()) {
      const categorySlug = routeSlug($(anchor).attr("href"), "category");
      const label = $(anchor).text().trim();
      if (categorySlug && label) {
        category = { slug: categorySlug, name: label, url: `${origin}/category/${categorySlug}/` };
        break;
      }
    }
  }

  const rows = detail.find(".entry-meta .entry-info-item");
  const technology = rows.filter((_, el) => $(el).children().first().text().trim() === "تم البناء على")
    .first().children().slice(1).text().trim();
  const fonts = detail.find('.entry-meta a[href^="/fonts/"]').toArray()
    .map(el => $(el).text().trim()).filter(Boolean);
  const colors = detail.find(".palette-swatch[title]").toArray()
    .map(el => $(el).attr("title") ?? "").filter(color => /^#[\da-f]{6}$/i.test(color));
  const screenshots = detail.find(".gallery-grid .gallery-cell img").toArray().flatMap((el, index) => {
    const url = screenshotUrl($(el).attr("src"));
    return url ? [{ index, url, alt: $(el).attr("alt") ?? null }] : [];
  });
  const link = detail.find("a.entry-cta").attr("href");
  return {
    slug, name, ilhamUrl: `${origin}/websites/${slug}/`, category,
    description: $('meta[name="description"]').attr("content")?.trim() || null,
    sourceUrl: link && /^https:\/\//i.test(link) ? publicUrl(link)?.href ?? null : null,
    fonts: [...new Set(fonts)], technologies: technology ? [technology] : [],
    colors: [...new Set(colors)], screenshots,
  };
}
