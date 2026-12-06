import { useState } from "react";
import { createRoot } from "react-dom/client";
import { DirectionProvider } from "@radix-ui/react-direction";
import { ArrowDown, ArrowUpLeft, Check, Copy, Terminal } from "lucide-react";
import { Tabs } from "radix-ui";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import { Button } from "./components/ui/button";
import { ThemeToggle } from "./components/theme-toggle";
import "./style.css";

const endpoint = "https://ilham-mcp.kaka-mer1998.workers.dev/mcp";
const clients = [
  { id: "codex", name: "Codex", guide: "انسخ الأمر في الطرفية، وبعدها افتح جلسة جديدة في Codex.", code: `codex mcp add ilham --url ${endpoint}` },
  { id: "claude", name: "Claude Code", guide: "شغّل الأمر من مجلد المشروع في الطرفية. بعدها اكتب ‎/mcp‎ في Claude Code وتأكد إن الخادم متصل.", code: `claude mcp add --transport http ilham ${endpoint}` },
  { id: "cursor", name: "Cursor", guide: "أضف هذا الإعداد إلى ‎.cursor/mcp.json‎ داخل مشروعك. إذا كان الملف فيه إعدادات ثانية، أضف Ilham معها.", code: JSON.stringify({ mcpServers: { ilham: { url: endpoint } } }, null, 2) },
  { id: "opencode", name: "OpenCode", guide: "أضف الإعداد إلى ‎opencode.json‎ داخل مشروعك، ثم أعد تشغيل OpenCode.", code: JSON.stringify({ mcp: { ilham: { type: "remote", url: endpoint, enabled: true, oauth: false } } }, null, 2) },
];

const categories = [
  { slug: "real-estate", label: "عقارات", topic: "العقارات", project: "موقع عقاري عربي",
    references: [["dar-kuwait", "دار"], ["jalwaspaces", "مساحات جلوة"], ["hospitecharabia", "هوسبيتك العربية"]] },
  { slug: "retail", label: "متاجر", topic: "المتاجر", project: "متجر عربي",
    references: [["hbob", "هبوب"], ["67autosa", "٦٧ للعناية بالسيارات"], ["desert-master", "ديزرت ماستر"]] },
  { slug: "agency", label: "وكالات", topic: "الوكالات", project: "موقع عربي لوكالة",
    references: [["arbaamia", "أربعمية"], ["contentpower", "قوة المحتوى للتسويق"], ["dbspluswll", "DBS+ — حلول الأعمال الرقمية"]] },
];

function CopyButton({ value, label = "نسخ", className }: { value: string; label?: string; className?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }
  return <div className={className}>
    <Button type="button" size="sm" variant="outline" onClick={() => void copy()}>{status === "copied" ? <Check /> : <Copy />}{status === "copied" ? "تم النسخ" : label}</Button>
    <span className={status === "error" ? "copy-error" : "sr-only"} role="status">{status === "error" ? "تعذّر النسخ. حدّد النص وانسخه يدويًا." : status === "copied" ? "تم النسخ" : ""}</span>
  </div>;
}

function App() {
  const [category, setCategory] = useState(categories[0]);
  const prompt = `استخدم Ilham MCP server وابحث لي عن ثلاثة مواقع عربية في قسم ${category.topic}. افتح لقطة لكل موقع، وقل لي باختصار وش يميّز تصميمه من ناحية الخطوط وترتيب المحتوى واتجاه RTL. بعدها اقترح تصميمًا أصليًا ل${category.project}، مستفيدًا من أفكار عامة، وأرفق روابط المواقع اللي رجعت لها.`;

  return <>
    <a className="skip" href="#install">انتقل إلى التثبيت</a>
    <header className="site-header"><div className="shell header-inner">
      <a className="wordmark" href="/" aria-label="إلهام، الرئيسية">إلهام<span>.</span></a>
      <nav aria-label="التنقل الرئيسي"><a href="#install">التثبيت</a><a href="#example">مثال</a><a href="https://ilham.io/" target="_blank" rel="noreferrer">إلهام <ArrowUpLeft size={14} /></a><ThemeToggle /></nav>
    </div></header>
    <main className="shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="product-label" lang="en" dir="ltr">Ilham MCP</p>
          <h1 id="hero-title">تغذية بصرية<br />لـ <bdi lang="en">Coding Agent</bdi></h1>
          <p className="intro">اربط <bdi lang="en">Ilham MCP</bdi> بأداة البرمجة، وخلّ وكيلك يشوف مواقع عربية حقيقية قبل ما يبدأ تصميم واجهتك.</p>
          <Button asChild className="install-link"><a href="#install">ثبّت <bdi lang="en">MCP server</bdi> <ArrowDown size={17} /></a></Button>
        </div>
        <figure className="reference">
          <a className="reference-image" href="https://ilham.io/websites/dar-kuwait/" target="_blank" rel="noreferrer" aria-label="افتح موقع دار على إلهام">
            <img src="https://ilham.io/screenshots/dar-kuwait.webp" alt="لقطة من موقع دار في قسم العقارات على إلهام" width="2048" height="2560" />
          </a>
          <figcaption><a href="https://ilham.io/websites/dar-kuwait/" target="_blank" rel="noreferrer">دار <ArrowUpLeft size={14} /></a><span>عقارات</span></figcaption>
        </figure>
      </section>

      <section id="install" className="doc-section" aria-labelledby="install-title">
        <div className="section-heading"><h2 id="install-title">التثبيت</h2><p>اختر أداة البرمجة اللي تستخدمها. ما تحتاج حساب ولا مفتاح <bdi lang="en">API</bdi>.</p></div>
        <Tabs.Root defaultValue="codex" dir="rtl" className="install-panel">
          <Tabs.List className="client-tabs" aria-label="أدوات البرمجة">
            {clients.map(client => <Tabs.Trigger key={client.id} value={client.id} lang="en">{client.name}</Tabs.Trigger>)}
          </Tabs.List>
          {clients.map(client => <Tabs.Content key={client.id} value={client.id} className="install-content">
            <p>{client.guide}</p>
            <div className="code-block">
              <div className="code-toolbar"><Terminal size={17} aria-hidden="true" /><CopyButton value={client.code} /></div>
              <pre dir="ltr" tabIndex={0} aria-label={`إعداد ${client.name}`}><code>{client.code}</code></pre>
            </div>
          </Tabs.Content>)}
        </Tabs.Root>
        <div className="endpoint"><div><span>رابط <bdi lang="en">MCP server</bdi></span><code dir="ltr">{endpoint}</code></div><CopyButton value={endpoint} label="نسخ الرابط" /></div>
      </section>

      <section id="example" className="doc-section" aria-labelledby="example-title">
        <div className="section-heading">
          <h2 id="example-title">جرّبه في <bdi lang="en">Coding Agent</bdi></h2>
          <p>بعد التثبيت، اختر المجال وانسخ الطلب إلى <bdi lang="en">Coding Agent</bdi>.</p>
        </div>
        <div className="category-options" role="group" aria-label="أقسام إلهام">
          {categories.map(item => <Button key={item.slug} type="button" variant={category.slug === item.slug ? "default" : "outline"} size="sm" aria-pressed={category.slug === item.slug} onClick={() => setCategory(item)}>{item.label}</Button>)}
        </div>
        <div className="prompt"><p>{prompt}</p><CopyButton key={category.slug} value={prompt} label="نسخ الطلب" /></div>
      </section>

      <section className="doc-section" aria-labelledby="references-title">
        <div className="section-heading">
          <h2 id="references-title">مواقع من إلهام</h2>
          <p>هذي أمثلة من قسم {category.topic}. افتح أي موقع وشوف تصميمه بنفسك.</p>
        </div>
        <ul className="reference-links">
          {category.references.map(([slug, name]) => <li key={slug}><a href={`https://ilham.io/websites/${slug}/`} target="_blank" rel="noreferrer"><bdi>{name}</bdi><ArrowUpLeft size={16} aria-hidden="true" /></a></li>)}
        </ul>
        <a className="category-link" href={`https://ilham.io/category/${category.slug}/`} target="_blank" rel="noreferrer">تصفّح القسم على إلهام <ArrowUpLeft size={15} /></a>
      </section>
    </main>
    <footer className="shell site-footer"><a className="wordmark" href="/">إلهام<span>.</span></a><p>التصاميم من <a href="https://ilham.io/" target="_blank" rel="noreferrer">إلهام <ArrowUpLeft size={14} /></a></p></footer>
  </>;
}

createRoot(document.getElementById("root")!).render(<DirectionProvider dir="rtl"><App /></DirectionProvider>);
