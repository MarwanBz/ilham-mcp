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
  { id: "codex", name: "Codex", guide: "نفّذ الأمر في الطرفية، ثم افتح جلسة جديدة في Codex.", code: `codex mcp add ilham --url ${endpoint}` },
  { id: "claude", name: "Claude Code", guide: "نفّذ الأمر في طرفية مشروعك. استخدم ‎/mcp‎ داخل Claude Code للتأكد من الاتصال.", code: `claude mcp add --transport http ilham ${endpoint}` },
  { id: "cursor", name: "Cursor", guide: "أضف إعداد الخادم إلى ملف ‎.cursor/mcp.json‎ في مشروعك. إذا كان الملف موجودًا، ادمج الإدخال مع بقية الخوادم.", code: JSON.stringify({ mcpServers: { ilham: { url: endpoint } } }, null, 2) },
  { id: "opencode", name: "OpenCode", guide: "أضف إعداد الخادم إلى ملف ‎opencode.json‎ في مشروعك، ثم أعد فتح OpenCode.", code: JSON.stringify({ mcp: { ilham: { type: "remote", url: endpoint, enabled: true, oauth: false } } }, null, 2) },
];

const prompt = "استخدم إلهام للعثور على ثلاثة مواقع عربية لتطبيقات ويب. افتح لقطة لكل موقع، وقارن ترتيب العنوان والزر الرئيسي ومعاينة المنتج. اقترح ترتيبًا لصفحتي واذكر المراجع التي استندت إليها.";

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
  return <>
    <a className="skip" href="#install">انتقل إلى التثبيت</a>
    <header className="site-header"><div className="shell header-inner">
      <a className="wordmark" href="/" aria-label="ملهم، الرئيسية">ملهم<span>.</span></a>
      <nav aria-label="التنقل الرئيسي"><a href="#install">التثبيت</a><a href="#example">مثال</a><a href="https://ilham.io/" target="_blank" rel="noreferrer">إلهام <ArrowUpLeft size={14} /></a><ThemeToggle /></nav>
    </div></header>
    <main className="shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="product-label" lang="en" dir="ltr">Ilham MCP</p>
          <h1 id="hero-title">مراجع تصميم عربية<br className="wide-break" /> داخل أداة البرمجة.</h1>
          <p className="intro">اربط إلهام بأداة البرمجة التي تستخدمها. اطلب منها البحث عن مواقع عربية، وفتح لقطاتها، والتعرّف على الخطوط المستخدمة فيها.</p>
          <Button asChild className="install-link"><a href="#install">ثبّت الخادم <ArrowDown size={17} /></a></Button>
        </div>
        <figure className="reference">
          <a className="reference-image" href="https://ilham.io/websites/nashra/" target="_blank" rel="noreferrer" aria-label="افتح مرجع نشرة على إلهام">
            <img src="https://ilham.io/screenshots/nashra.webp" alt="لقطة من موقع نشرة تعرض عنوانًا عربيًا ومعاينة لصفحة نشر" width="2048" height="2560" />
          </a>
          <figcaption><a href="https://ilham.io/websites/nashra/" target="_blank" rel="noreferrer">نشرة <ArrowUpLeft size={14} /></a><bdi>Thmanyah Sans</bdi></figcaption>
        </figure>
      </section>

      <section id="install" className="doc-section" aria-labelledby="install-title">
        <div className="section-heading"><h2 id="install-title">التثبيت</h2><p>اختر أداتك وأضف الخادم. لا تحتاج إلى حساب أو مفتاح API.</p></div>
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
        <div className="endpoint"><div><span>عنوان الخادم</span><code dir="ltr">{endpoint}</code></div><CopyButton value={endpoint} label="نسخ الرابط" /></div>
      </section>

      <section id="example" className="doc-section" aria-labelledby="example-title">
        <div className="section-heading"><h2 id="example-title">جرّبه بطلب واحد</h2><p>أرسل هذا الطلب في أداة البرمجة بعد إضافة الخادم.</p></div>
        <div className="prompt"><p>{prompt}</p><CopyButton value={prompt} label="نسخ الطلب" /></div>
      </section>

      <section id="tools" className="doc-section" aria-labelledby="tools-title">
        <div className="section-heading"><h2 id="tools-title">أدوات الخادم</h2><p>يستند البحث إلى المواقع المعروضة في إلهام.</p></div>
        <dl className="tool-list">
          <div><dt dir="ltr">list_categories</dt><dd>يعرض تصنيفات تصاميم المواقع.</dd></div>
          <div><dt dir="ltr">search_inspiration</dt><dd>يبحث بالاسم أو الكلمات المفتاحية، مع خيار تحديد التصنيف.</dd></div>
          <div><dt dir="ltr">recommend_inspiration</dt><dd>يقترح مراجع تطابق كلمات من وصف مشروعك.</dd></div>
          <div><dt dir="ltr">get_website</dt><dd>يعرض رابط الموقع والخطوط والتقنيات واللقطات المنشورة.</dd></div>
          <div><dt dir="ltr">view_screenshot</dt><dd>يرسل اللقطة كصورة إلى الأداة، ويمكن معاينتها إذا كانت الأداة تدعم عرض الصور.</dd></div>
        </dl>
      </section>
    </main>
    <footer className="shell site-footer"><a className="wordmark" href="/">ملهم<span>.</span></a><p>تكامل مستقل مع <a href="https://ilham.io/" target="_blank" rel="noreferrer">إلهام <ArrowUpLeft size={14} /></a></p></footer>
  </>;
}

createRoot(document.getElementById("root")!).render(<DirectionProvider dir="rtl"><App /></DirectionProvider>);
