import { imageSize } from "image-size";
import robotsParser from "robots-parser";
import { cdn, origin, parseCatalogue, parseFont, parseFonts, parseWebsite, screenshotUrl, slugPattern, SourceError } from "./parse";

const agent = "ilham-mcp/0.1";
const metadataTtl = 30 * 60_000;
const imageLimit = 1024 * 1024;

export async function readBounded(response: Response, limit: number) {
  if (Number(response.headers.get("content-length")) > limit) {
    await response.body?.cancel();
    throw new SourceError("The upstream response exceeds the size limit.");
  }
  const reader = response.body?.getReader();
  if (!reader) throw new SourceError("Ilham returned an empty response.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new SourceError("The upstream response exceeds the size limit.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const result = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

function memo<T>(ttl: number, capacity: number) {
  const cache = new Map<string, { value: Promise<T>; expires: number }>();
  return (key: string, load: () => Promise<T>) => {
    const old = cache.get(key);
    if (old && old.expires > Date.now()) return old.value;
    cache.delete(key);
    if (cache.size >= capacity) {
      const oldest = cache.keys().next();
      if (!oldest.done) cache.delete(oldest.value);
    }
    const record = { value: load(), expires: Date.now() + ttl };
    cache.set(key, record);
    void record.value.catch(() => {
      // Briefly share failures to prevent a burst of repeated upstream requests.
      record.expires = Date.now() + 15_000;
    });
    return record.value;
  };
}

export function createSource(fetcher: typeof fetch = (input, init) => fetch(input, init), interval = 600) {
  const cachedRobots = memo<ReturnType<typeof robotsParser> | null>(metadataTtl, 2);
  const cachedIndex = memo<ReturnType<typeof parseCatalogue>>(metadataTtl, 1);
  const cachedWebsite = memo<ReturnType<typeof parseWebsite>>(metadataTtl, 128);
  const cachedFonts = memo<ReturnType<typeof parseFonts>>(metadataTtl, 1);
  const cachedFont = memo<ReturnType<typeof parseFont>>(metadataTtl, 128);
  // A few previews repeat across requests. At 1 MiB each, this stays well under the isolate's memory.
  const cachedImages = memo<Awaited<ReturnType<typeof readImage>>>(metadataTtl, 24);
  let nextFetch = 0;
  let blockedUntil = 0;
  let crawlDelay = interval;

  async function download(url: string) {
    if (Date.now() < blockedUntil) throw new SourceError(
      "Ilham has limited upstream requests. Try again later.",
      "UPSTREAM_BACKOFF", Math.max(1, Math.ceil((blockedUntil - Date.now()) / 1000)),
    );
    const start = Math.max(nextFetch, Date.now());
    if (start - Date.now() > 3500) throw new SourceError("The Ilham request queue is busy. Try again shortly.", "QUEUE_BUSY", Math.ceil((start - Date.now()) / 1000));
    nextFetch = start + crawlDelay;
    const wait = start - Date.now();
    if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
    if (Date.now() < blockedUntil) throw new SourceError(
      "Ilham has limited upstream requests. Try again later.",
      "UPSTREAM_BACKOFF", Math.max(1, Math.ceil((blockedUntil - Date.now()) / 1000)),
    );

    let response: Response;
    try {
      response = await fetcher(url, {
        redirect: "manual", headers: { "User-Agent": agent }, signal: AbortSignal.timeout(8000),
      });
    } catch {
      throw new SourceError("Ilham could not be reached. Try again later.", "UPSTREAM_UNREACHABLE", 15);
    }
    if (response.status === 429 || response.status === 503) {
      const retry = response.headers.get("retry-after");
      const seconds = retry !== null && /^\d+$/.test(retry) ? Number(retry) : NaN;
      const requested = Number.isNaN(seconds) ? Date.parse(retry ?? "") - Date.now() : seconds * 1000;
      const delay = Math.max(60_000, Number.isFinite(requested) ? requested : 0);
      blockedUntil = Math.max(blockedUntil, Date.now() + delay);
      await response.body?.cancel();
      throw new SourceError(
        `Ilham returned HTTP ${response.status}. Try again later.`,
        "UPSTREAM_BACKOFF", Math.max(1, Math.ceil((blockedUntil - Date.now()) / 1000)),
      );
    }
    return response;
  }

  async function robots(host: string): Promise<ReturnType<typeof robotsParser> | null> {
    return cachedRobots(host, async () => {
      const url = `${host}/robots.txt`;
      const response = await download(url);
      if (host === cdn && response.status === 308 && response.headers.get("location") === `${origin}/robots.txt`) {
        await response.body?.cancel();
        return robots(origin);
      }
      if (response.status === 404 || response.status === 410) {
        await response.body?.cancel();
        return null;
      }
      if (!response.ok) {
        await response.body?.cancel();
        throw new SourceError("Ilham's robots policy could not be verified.");
      }
      const rules = robotsParser(url, new TextDecoder().decode(await readBounded(response, 64 * 1024)));
      const delay = rules.getCrawlDelay(agent);
      if (delay && Number.isFinite(delay)) crawlDelay = Math.max(crawlDelay, delay * 1000);
      return rules;
    });
  }

  async function allowed(url: string) {
    const host = new URL(url).origin;
    const rules = await robots(host);
    // A redirected robots file continues to govern the original origin.
    const path = new URL(url).pathname;
    const robotsOrigin = rules?.isAllowed(`${host}${path}`, agent) === undefined ? origin : host;
    if (rules?.isAllowed(`${robotsOrigin}${path}`, agent) === false) {
      throw new SourceError("Ilham's robots policy disallows this resource.");
    }
  }

  async function checked(response: Response) {
    if (response.ok) return response;
    await response.body?.cancel();
    if (response.status === 404 || response.status === 410) throw new SourceError("Ilham has no page for this slug. Use a slug returned by search_inspiration or list_fonts.", "NOT_FOUND");
    throw new SourceError(`Ilham returned HTTP ${response.status}. Try again later if the issue is temporary.`);
  }

  async function html(path: string) {
    const url = origin + path;
    await allowed(url);
    const response = await checked(await download(url));
    return new TextDecoder().decode(await readBounded(response, 2 * 1024 * 1024));
  }

  async function website(slug: string) {
    if (!slugPattern.test(slug)) throw new SourceError("Use a valid Ilham website slug.");
    return cachedWebsite(slug, async () => parseWebsite(await html(`/websites/${slug}/`), slug));
  }

  async function fonts() {
    return cachedFonts("fonts", async () => parseFonts(await html("/fonts/")));
  }

  async function font(slug: string) {
    if (!slugPattern.test(slug)) throw new SourceError("Use a valid Ilham font slug.");
    return cachedFont(slug, async () => parseFont(await html(`/fonts/${slug}/`), slug));
  }

  async function screenshot(slug: string, index: number) {
    const entry = await website(slug);
    const shot = entry.screenshots.find(item => item.index === index);
    const url = screenshotUrl(shot?.url);
    if (!shot || !url) throw new SourceError("This entry has no supported screenshot at that index.", "SCREENSHOT_NOT_FOUND");
    return { shot, ...await image(url), pageUrl: entry.ilhamUrl };
  }

  // The catalogue already lists each entry's first image, so a preview skips the detail page.
  async function preview(thumbnailUrl: string | null) {
    const url = screenshotUrl(thumbnailUrl ?? undefined);
    if (!url) throw new SourceError("This entry has no supported screenshot.", "SCREENSHOT_NOT_FOUND");
    return { url, ...await image(url) };
  }

  function image(url: string) {
    return cachedImages(url, () => readImage(url));
  }

  async function readImage(url: string) {
    await allowed(url);
    let response = await download(url);
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      const target = url.replace(cdn, origin);
      if (url === target || location !== target) throw new SourceError("Ilham redirected to an unsupported screenshot URL.");
      await allowed(target);
      response = await download(target);
    }
    await checked(response);
    const mimeType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
    const expected = mimeType === "image/jpeg" ? "jpg" : mimeType === "image/png" ? "png" :
      mimeType === "image/webp" ? "webp" : null;
    if (!expected || !mimeType) {
      await response.body?.cancel();
      throw new SourceError("Ilham returned an unsupported screenshot format.");
    }
    const bytes = await readBounded(response, imageLimit);
    let size;
    try {
      size = imageSize(bytes);
    } catch {
      throw new SourceError("Ilham returned an unreadable screenshot.");
    }
    if (size.type !== expected || !size.width || !size.height || size.width > 6000 ||
        size.height > 6000 || size.width * size.height > 12_000_000) {
      throw new SourceError("The screenshot format or dimensions exceed the supported limits.");
    }
    return { bytes, mimeType, width: size.width, height: size.height };
  }

  return {
    catalogue: () => cachedIndex("home", async () => parseCatalogue(await html("/"))),
    website, screenshot, preview, fonts, font,
  };
}
