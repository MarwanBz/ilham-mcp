import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { DirectionProvider } from "@radix-ui/react-direction";
import { ArrowDown, ArrowLeft, ArrowUpLeft, Check, ChevronLeft, ChevronRight, Columns3, Copy, ImageOff, Link2, Plus, Search, X } from "lucide-react";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import { Button } from "./components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./components/ui/dialog";
import { callTool, previewUrl, type Category, type Reference, type Website } from "./catalogue";
import "./style.css";

const initialSlugs = [...new Set((new URLSearchParams(location.search).get("compare") ?? "")
  .split(",").filter(slug => /^[a-z0-9][a-z0-9-]{0,79}$/.test(slug)))].slice(0, 3);
const preferredCategories = ["sas", "agency", "retail", "tech", "culture", "personal"];

function ImageFrame({ url, alt, eager = false }: { url?: string | null; alt: string; eager?: boolean }) {
  const src = previewUrl(url);
  const [failed, setFailed] = useState<string>();
  return src && failed !== src
    ? <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} onError={() => setFailed(src)} />
    : <div className="image-fallback"><ImageOff size={22} /><span>اللقطة غير متاحة</span></div>;
}

function ReferencePanel({ slug, selected, toggle, onNotes, notes }: {
  slug: string; selected?: boolean; toggle?: () => void; notes?: string; onNotes?: (value: string, index: number | undefined) => void;
}) {
  const [site, setSite] = useState<Website>();
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    callTool<{ website: Website }>("get_website", { slug }, request.signal)
      .then(({ website }) => setSite(website))
      .catch(() => { if (!request.signal.aborted) setError("تعذّر تحميل هذا المرجع."); });
    return () => request.abort();
  }, [slug, retry]);

  if (error) return <section className="reference-panel placeholder"><p>{error}</p><Button variant="outline" onClick={() => { setError(""); setRetry(retry + 1); }}>حاول مرة أخرى</Button></section>;
  if (!site) return <div className="reference-panel placeholder" role="status">جارٍ تحميل المرجع…</div>;
  const shot = site.screenshots[index];
  return <section className="reference-panel">
    <div className="panel-heading">
      <div><span className="category-label">{site.category?.name}</span><h3>{site.name}</h3></div>
      {toggle && <Button variant="outline" onClick={toggle} aria-pressed={selected}>{selected ? <Check /> : <Plus />}{selected ? "ضمن المقارنة" : "أضف للمقارنة"}</Button>}
    </div>
    <div className="panel-image"><ImageFrame url={shot?.url} alt={shot?.alt ?? site.name} eager /></div>
    {shot && <div className="shot-controls">
      <Button variant="outline" size="icon" aria-label="اللقطة السابقة" disabled={index === 0} onClick={() => setIndex(index - 1)}><ChevronRight /></Button>
      <span>لقطة {index + 1} من {site.screenshots.length}</span>
      <Button variant="outline" size="icon" aria-label="اللقطة التالية" disabled={index === site.screenshots.length - 1} onClick={() => setIndex(index + 1)}><ChevronLeft /></Button>
      <a className="full-shot" href={previewUrl(shot.url)} target="_blank" rel="noreferrer">الحجم الكامل <ArrowUpLeft size={15} /></a>
    </div>}
    {site.fonts.length > 0 && <div className="facts"><span>الخطوط</span><bdi>{site.fonts.join(" · ")}</bdi></div>}
    {site.colors.length > 0 && <div className="facts"><span>الألوان</span><div className="palette">{site.colors.map(color => <span key={color} title={color} style={{ backgroundColor: color }} />)}</div></div>}
    <div className="facts"><a href={site.ilhamUrl} target="_blank" rel="noreferrer">المرجع على إلهام <ArrowUpLeft size={14} /></a>{site.sourceUrl && <a href={site.sourceUrl} target="_blank" rel="noreferrer">الموقع <ArrowUpLeft size={14} /></a>}</div>
    {onNotes && <label className="note-label">ملاحظاتك على اللقطة<textarea value={notes} onChange={event => onNotes(event.target.value, shot?.index)} placeholder="ما الذي يستحق التجربة في مشروعك؟" /></label>}
  </section>;
}

function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [results, setResults] = useState<Reference[]>([]);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState(initialSlugs);
  const [comparison, setComparison] = useState(initialSlugs.length >= 2);
  const [active, setActive] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, { text: string; index?: number }>>({});
  const [goal, setGoal] = useState("");
  const [notice, setNotice] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [categoryError, setCategoryError] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    callTool<{ categories: Category[] }>("list_categories", {}, request.signal)
      .then(data => { setCategories(data.categories); setCategoryError(false); })
      .catch(() => { if (!request.signal.aborted) setCategoryError(true); });
    return () => request.abort();
  }, [retry]);

  useEffect(() => {
    const request = new AbortController();
    callTool<{ results: Reference[] }>("search_inspiration", { query, category: category || undefined, limit: 20 }, request.signal)
      .then(data => setResults(data.results))
      .catch(() => { if (!request.signal.aborted) { setResults([]); setError("تعذّر تحميل التصاميم. حاول مرة أخرى."); } })
      .finally(() => { if (!request.signal.aborted) setLoading(false); });
    return () => request.abort();
  }, [query, category, retry]);

  useEffect(() => {
    const url = new URL(location.href);
    if (selected.length) url.searchParams.set("compare", selected.join(","));
    else url.searchParams.delete("compare");
    history.replaceState(null, "", url);
  }, [selected]);

  const visibleCategories = showAll ? categories : preferredCategories.flatMap(slug => categories.filter(item => item.slug === slug));
  const shownCategories = !showAll && category && !visibleCategories.some(item => item.slug === category)
    ? [...visibleCategories, ...categories.filter(item => item.slug === category)] : visibleCategories;

  function toggle(slug: string) {
    setNotice("");
    if (!selected.includes(slug) && selected.length === 3) {
      setNotice("يمكنك مقارنة ثلاثة تصاميم. أزل أحدها لتضيف غيره.");
      return;
    }
    setSelected(current => current.includes(slug) ? current.filter(value => value !== slug) : [...current, slug]);
  }

  function loadAgain() { setLoading(true); setError(""); setRetry(retry + 1); }
  function filter(slug: string) {
    if (slug !== category) { setLoading(true); setError(""); setCategory(slug); }
  }

  const brief = [
    "# موجز تصميم عربي",
    goal.trim() && `المشروع: ${goal.trim()}`,
    "راجع هذه المراجع باستخدام Ilham MCP:",
    ...selected.map(slug => `- https://ilham.io/websites/${slug}/${notes[slug]?.text.trim() ? ` — ${notes[slug].index === undefined ? "" : `لقطة ${notes[slug].index + 1}: `}${notes[slug].text.trim()}` : ""}`),
    "افتح لقطات المراجع وقارن ترتيب القراءة، الخط العربي، والتسلسل البصري. اقترح اتجاهًا أصليًا مناسبًا للجمهور، واذكر المرجع واللقطة وراء كل قرار مهم. وضّح ما يحتاج اختبارًا على الجوال.",
  ].filter(Boolean).join("\n\n");

  async function copy(value: string, success: string) {
    try { await navigator.clipboard.writeText(value); setNotice(success); }
    catch { setNotice("تعذّر النسخ. يمكنك تحديد النص ونسخه يدويًا."); }
  }

  return <>
    <a className="skip" href="#gallery">تخطّ إلى التصاميم</a>
    <header className="site-header"><div className="shell header-inner">
      <a className="wordmark" href="/" aria-label="ملهم، الرئيسية">ملهم<span>.</span></a>
      <nav aria-label="التنقل الرئيسي"><a href="#gallery">التصاميم</a><a href="https://ilham.io/" target="_blank" rel="noreferrer">إلهام <ArrowUpLeft size={14} /></a></nav>
      <Button className="header-compare" variant="outline" onClick={() => setComparison(true)}><Columns3 /> المقارنة <span dir="ltr">{selected.length}/3</span></Button>
    </div></header>

    <main className="shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="hero-kicker"><span /> تصاميم مواقع عربية</div>
          <h1 id="hero-title">أفكار من<br /><em>مواقع حقيقية.</em></h1>
          <p>تصفّح تصاميم عربية من إلهام، قارن بينها، وجهّز موجزًا لمشروعك.</p>
          <Button asChild className="hero-action"><a href="#gallery">استكشف التصاميم <ArrowDown /></a></Button>
        </div>
        <div className="hero-board" aria-hidden="true">
          <div className="board-ruler"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
          <div className="hero-shot hero-shot-back"><ImageFrame url={results.find(site => site.slug === "bynh")?.thumbnailUrl ?? "https://ilham.io/screenshots/bynh.webp"} alt="" eager /></div>
          <div className="hero-shot hero-shot-front"><ImageFrame url={results.find(site => site.slug === "nashra")?.thumbnailUrl ?? "https://ilham.io/screenshots/nashra.webp"} alt="" eager /></div>
          <span className="board-cross board-cross-top">+</span><span className="board-cross board-cross-bottom">+</span>
        </div>
      </section>

      <section id="gallery" className="gallery" aria-labelledby="gallery-title">
        <div className="gallery-heading"><div><h2 id="gallery-title">التصاميم</h2><p>اختر حتى ثلاثة مراجع للمقارنة.</p></div>
          <form className="search-form" role="search" onSubmit={event => {
            event.preventDefault();
            if (input.trim() !== query) { setLoading(true); setError(""); setQuery(input.trim()); }
          }}>
            <Search size={20} aria-hidden="true" /><input aria-label="ابحث عن تصميم" placeholder="ابحث عن تصميم…" value={input} maxLength={250} onChange={event => setInput(event.target.value)} />
            {input && <button type="button" className="clear-search" aria-label="مسح البحث" onClick={() => { setInput(""); if (query) { setLoading(true); setError(""); setQuery(""); } }}><X size={16} /></button>}
            <Button type="submit" size="sm">بحث</Button>
          </form>
        </div>
        <div className="filters" aria-label="تصنيفات التصاميم">
          <button className="filter" aria-pressed={!category} onClick={() => filter("")}>الكل</button>
          {shownCategories.map(item => <button key={item.slug} className="filter" aria-pressed={category === item.slug} onClick={() => filter(item.slug)}>{item.name}</button>)}
          {categories.length > preferredCategories.length && <button className="filter more-filter" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>{showAll ? "عرض أقل" : "باقي التصنيفات"}</button>}
          {categoryError && <button className="filter" onClick={loadAgain}>إعادة تحميل التصنيفات</button>}
        </div>
        {loading ? <div className="cards" role="status" aria-label="جارٍ تحميل التصاميم">{[0, 1, 2].map(key => <div className="skeleton" key={key} />)}</div>
          : error ? <div className="empty-state" role="alert">{error}<Button variant="outline" onClick={loadAgain}>حاول مرة أخرى</Button></div>
          : !results.length ? <div className="empty-state">لا توجد نتائج. جرّب كلمة أخرى أو غيّر التصنيف.</div>
          : <div className="cards">{results.map((site, index) => <article key={site.slug} className="card">
            <button className="card-image" type="button" onClick={() => setActive(site.slug)} aria-label={`عرض تصميم ${site.name}`}>
              <ImageFrame url={site.thumbnailUrl} alt={`تصميم موقع ${site.name}`} eager={index < 3} />
              <span className="image-arrow"><ArrowUpLeft size={20} /></span>
            </button>
            <div className="card-details"><div className="card-text"><button type="button" onClick={() => setActive(site.slug)} title={site.name}>{site.name}</button><span>{site.category?.name}</span></div>
              <Button variant="outline" size="icon" className="select-reference" onClick={() => toggle(site.slug)} aria-pressed={selected.includes(site.slug)} aria-label={selected.includes(site.slug) ? `أزل ${site.name} من المقارنة` : `أضف ${site.name} للمقارنة`}>{selected.includes(site.slug) ? <Check /> : <Plus />}</Button>
            </div>
          </article>)}</div>}
      </section>
    </main>
    <footer className="site-footer shell"><a className="wordmark" href="/">ملهم<span>.</span></a><a href="https://ilham.io/" target="_blank" rel="noreferrer">التصاميم من إلهام <ArrowUpLeft size={15} /></a></footer>

    {selected.length > 0 && <aside className="selection-bar" aria-label="المراجع المختارة"><span><Columns3 size={19} /> {selected.length} من 3 مراجع</span><Button variant="ghost" onClick={() => { setSelected([]); setNotice(""); }}>مسح</Button><Button onClick={() => setComparison(true)}>قارن التصاميم <ArrowLeft /></Button></aside>}
    {notice && !comparison && !active && <div className="notice" role="status">{notice}</div>}

    <Dialog open={active !== null} onOpenChange={open => { if (!open) { setActive(null); setNotice(""); } }}>
      <DialogContent dir="rtl" className="site-dialog detail-dialog" aria-describedby={undefined}>
        <DialogTitle className="sr-only">تفاصيل التصميم</DialogTitle>
        {active && <ReferencePanel key={active} slug={active} selected={selected.includes(active)} toggle={() => toggle(active)} />}
        {notice && <p role="status" className="inline-notice">{notice}</p>}
      </DialogContent>
    </Dialog>

    <Dialog open={comparison} onOpenChange={open => { setComparison(open); setNotice(""); }}>
      <DialogContent dir="rtl" className="site-dialog comparison-dialog">
        <DialogTitle>مقارنة التصاميم</DialogTitle>
        <DialogDescription>شاهد اللقطات معًا، وسجّل ما يناسب مشروعك.</DialogDescription>
        {selected.length < 2 ? <div className="empty-state"><p>اختر مرجعين على الأقل من معرض التصاميم.</p><Button onClick={() => setComparison(false)}>العودة للتصاميم</Button></div> : <>
          <div className="comparison-grid" data-count={selected.length}>{selected.map(slug => <ReferencePanel key={slug} slug={slug} notes={notes[slug]?.text ?? ""} onNotes={(text, index) => setNotes(previous => ({ ...previous, [slug]: { text, index } }))} />)}</div>
          <label className="note-label">فكرة مشروعك<textarea value={goal} onChange={event => setGoal(event.target.value)} placeholder="مثلًا: صفحة عربية لخدمة فواتير سحابية" /></label>
          <label className="note-label">الموجز الجاهز للنسخ<textarea readOnly dir="auto" value={brief} rows={5} /></label>
          <div className="compare-actions"><Button onClick={() => void copy(brief, "تم نسخ موجز التصميم.")}><Copy /> انسخ الموجز</Button><Button variant="outline" onClick={() => void copy(location.href, "تم نسخ رابط المقارنة.")}><Link2 /> انسخ رابط المقارنة</Button>{notice && <span role="status">{notice}</span>}</div>
        </>}
      </DialogContent>
    </Dialog>
  </>;
}

createRoot(document.getElementById("root")!).render(<DirectionProvider dir="rtl"><App /></DirectionProvider>);
