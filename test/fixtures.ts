// Minimal synthetic HTML modeled on the observed public markup.
export const home = `<main>
<a href="/category/sas/">تطبيقات ويب</a>
<a href="/category/food/">مطاعم وكافيهات</a>
<a href="/category/healthcare/">صحة</a>
<a class="card" href="/websites/sample-invoice/">
  <img src="https://ilham.b-cdn.net/screenshots/sample.webp"><h2>فَاتورة</h2>
  <span class="t-chip-label">تطبيقات ويب</span>
</a>
<a class="card" href="/websites/sample-cafe/">
  <h2>مقهى</h2><span class="t-chip-label">مطاعم وكافيهات</span>
</a>
</main>`;

export const detail = `<meta name="description" content="وصف من الدليل">
<main><script type="application/ld+json">{"@type":"BreadcrumbList","itemListElement":[
  {"name":"تطبيقات ويب","item":"https://ilham.io/category/sas/"}
]}</script><div class="entry-detail">
<div class="entry-rail"><h1>فَاتورة</h1><a class="entry-cta" href="https://example.org/ar">الموقع</a></div>
<div class="entry-meta">
<div class="entry-info-item"><span>تم البناء على</span><span>Next.js</span></div>
<div class="entry-info-item"><a href="/fonts/sample/">Sample Sans</a></div>
<span class="palette-swatch" title="#abcdef"></span>
</div>
<div class="gallery-grid">
<div class="gallery-cell"><img src="https://ilham.b-cdn.net/screenshots/sample.webp" alt="صورة"></div>
<div class="gallery-cell"><img src="https://example.org/screenshots/untrusted.webp"></div>
</div></div><img src="https://ilham.io/screenshots/related.webp">
</main>`;

export const fontHome = `<main>
<a class="pill" href="/fonts/sample-sans/">Sample Sans<span class="pill-count"> · 12</span></a>
<a class="pill" href="/fonts/arabic-serif/">Arabic Serif<span class="pill-count"> · 3</span></a>
</main>`;

export const fontDetail = `<meta name="description" content="مواقع تستخدم خط Sample Sans">
<main><header class="collection-head"><h1>مواقع عربية تستخدم خط Sample Sans</h1></header>
<div class="websites">
<a class="card" href="/websites/sample-invoice/">
  <img src="https://ilham.b-cdn.net/screenshots/sample.webp"><h2>فَاتورة</h2>
  <span class="t-chip-label">تطبيقات ويب</span>
</a>
</div></main>`;
