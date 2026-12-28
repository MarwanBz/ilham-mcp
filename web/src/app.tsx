import { useState } from "react";
import { ArrowDown, ArrowUpLeft, Bot, Server, Terminal } from "lucide-react";
import { Tabs } from "radix-ui";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import { Button } from "./components/ui/button";
import { CopyButton } from "./components/copy-button";
import { SiteFooter, SiteHeader } from "./components/site-chrome";
import { TiltedCard } from "./components/tilted-card";
import { mcpEndpoint, skillsCommand } from "./config";
import "./style.css";

const clients: Array<{ id: string; name: string; guide: string; code: string; deeplink?: string }> = [
  { id: "codex", name: "Codex", guide: "انسخ الأمر في الطرفية، وبعدها افتح جلسة جديدة في Codex.", code: `codex mcp add ilham --url ${mcpEndpoint}` },
  { id: "claude", name: "Claude Code", guide: "شغّل الأمر من مجلد المشروع في الطرفية. بعدها اكتب ‎/mcp‎ في Claude Code وتأكد إن الخادم متصل.", code: `claude mcp add --transport http ilham ${mcpEndpoint}` },
  { id: "cursor", name: "Cursor", guide: "أضف هذا الإعداد إلى ‎.cursor/mcp.json‎ داخل مشروعك. إذا كان الملف فيه إعدادات ثانية، أضف Ilham معها.", code: JSON.stringify({ mcpServers: { ilham: { url: mcpEndpoint } } }, null, 2),
    deeplink: `cursor://anysphere.cursor-deeplink/mcp/install?name=ilham&config=${encodeURIComponent(btoa(JSON.stringify({ url: mcpEndpoint })))}` },
  { id: "opencode", name: "OpenCode", guide: "أضف الإعداد إلى ‎opencode.json‎ داخل مشروعك، ثم أعد تشغيل OpenCode.", code: JSON.stringify({ mcp: { ilham: { type: "remote", url: mcpEndpoint, enabled: true, oauth: false } } }, null, 2) },
  { id: "antigravity", name: "Antigravity", guide: "افتح Manage MCP Servers، ثم View raw config. أضف إعداد ilham داخل mcpServers واحفظ الملف.", code: JSON.stringify({ mcpServers: { ilham: { serverUrl: mcpEndpoint } } }, null, 2) },
];

const categories = [
  { slug: "real-estate", label: "عقارات", topic: "العقارات", project: "موقع عقاري عربي", topicEn: "real estate", projectEn: "an Arabic real estate website",
    references: [["dar-kuwait", "دار"], ["jalwaspaces", "مساحات جلوة"], ["hospitecharabia", "هوسبيتك العربية"]] },
  { slug: "retail", label: "متاجر", topic: "المتاجر", project: "متجر عربي", topicEn: "retail", projectEn: "an Arabic online store",
    references: [["hbob", "هبوب"], ["67autosa", "٦٧ للعناية بالسيارات"], ["desert-master", "ديزرت ماستر"]] },
  { slug: "agency", label: "وكالات", topic: "الوكالات", project: "موقع عربي لوكالة", topicEn: "agency", projectEn: "an Arabic agency website",
    references: [["arbaamia", "أربعمية"], ["contentpower", "قوة المحتوى للتسويق"], ["dbspluswll", "DBS+ — حلول الأعمال الرقمية"]] },
];

function Wiring({ branches, reverse = false }: { branches: number; reverse?: boolean }) {
  return <svg className="workflow-wiring" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
    <g transform={reverse ? "translate(0 80) scale(1 -1)" : undefined}>
      {Array.from({ length: branches }, (_, index) => {
        const x = (index + 0.5) * 1000 / branches;
        return <path key={index} d={`M ${x} 0 C ${x} 48 500 33 500 80`} />;
      })}
    </g>
  </svg>;
}

export function App() {
  const [category, setCategory] = useState(categories[0]);
  const [promptLang, setPromptLang] = useState<"ar" | "en">("ar");
  const [installLang, setInstallLang] = useState<"ar" | "en">("ar");
  const agentInstallPrompt = installLang === "ar"
    ? `أضف خادم MCP باسم ilham إلى إعدادات العميل اللي تستخدمه. الخادم يعمل عن بُعد عبر Streamable HTTP على العنوان ${mcpEndpoint} وما يحتاج تسجيل ولا مفتاح API. إذا كان فيه إعداد MCP موجود، أضف ilham معه بدون ما تحذف شي. بعد التثبيت، أعد تحميل الخوادم، ونفّذ أداة list_categories وارجع لي بأول قسم عشان أتأكد إن الاتصال شغال.`
    : `Add the Ilham MCP server to my setup. It is a free, hosted, no-auth Streamable HTTP endpoint at ${mcpEndpoint}, and it should be registered under the name "ilham" in whatever MCP config my client uses. If an MCP config already exists, merge ilham into it without removing anything. When you are done, reload the servers and call the list_categories tool, then report the first category back to me so I know it connected.`;
  const prompt = promptLang === "ar"
    ? `استخدم Ilham MCP server وابحث لي عن ثلاثة مواقع عربية في قسم ${category.topic}. افتح لقطة لكل موقع، وقل لي باختصار وش يميّز تصميمه من ناحية الخطوط وترتيب المحتوى واتجاه RTL. بعدها اقترح تصميمًا أصليًا ل${category.project}، مستفيدًا من أفكار عامة، وأرفق روابط المواقع اللي رجعت لها.`
    : `Use the Ilham MCP server to find three Arabic websites in the ${category.topicEn} category. Open a screenshot of each site and briefly explain what stands out in its design in terms of typography, content hierarchy, and RTL direction. Then propose an original design for ${category.projectEn}, drawing on general ideas, and include links to the sites you referenced.`;

  return <>
    <a className="skip" href="#install">انتقل إلى التثبيت</a>
    <SiteHeader />
    <main className="shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="product-label" lang="en" dir="ltr">Ilham MCP</p>
          <h1 id="hero-title">تغذية بصرية<br />لـ <bdi lang="en">Coding Agent</bdi></h1>
          <p className="intro">اربط <bdi lang="en">Ilham MCP</bdi> بأداة البرمجة، وخلّ وكيلك يشوف مواقع عربية حقيقية قبل ما يبدأ تصميم واجهتك.</p>
          <Button asChild className="install-link"><a href="#install">ثبّت <bdi lang="en">MCP server</bdi> <ArrowDown size={17} /></a></Button>
        </div>
        <figure className="reference">
          <TiltedCard className="reference-tilt">
            <a className="reference-image" href="https://ilham.io/websites/dar-kuwait/" target="_blank" rel="noreferrer" aria-label="افتح موقع دار على إلهام">
              <img src="https://ilham.io/screenshots/dar-kuwait.webp" alt="لقطة من موقع دار في قسم العقارات على إلهام" width="2048" height="2560" />
            </a>
          </TiltedCard>
          <figcaption><a href="https://ilham.io/websites/dar-kuwait/" target="_blank" rel="noreferrer">دار <ArrowUpLeft size={14} /></a><span>عقارات</span></figcaption>
        </figure>
      </section>

      <section id="how-it-works" className="doc-section how-it-works" aria-labelledby="workflow-title">
        <div className="section-heading">
          <h2 id="workflow-title">كيف يشتغل؟</h2>
          <p>اطلب من أداة البرمجة أمثلة لمشروعك، وخَلّها تشوف لقطات من تصاميم مواقع عربية.</p>
        </div>
        <div className="workflow-diagram">
          <a className="workflow-hub workflow-origin" href="https://ilham.io/" target="_blank" rel="noreferrer">موقع إلهام <bdi lang="en">ilham.io</bdi> <ArrowUpLeft size={15} aria-hidden="true" /></a>
          <Wiring branches={categories[0].references.length} reverse />
          <ul className="workflow-sources" aria-label="مراجع من إلهام">
            {categories[0].references.map(([slug, name]) => <li key={slug}><a href={`https://ilham.io/websites/${slug}/`} target="_blank" rel="noreferrer"><img src={`https://ilham.b-cdn.net/screenshots/${slug}.webp`} alt="" loading="lazy" width={2048} height={2560} /><span dir="auto">{name}</span></a></li>)}
          </ul>
          <Wiring branches={categories[0].references.length} />
          <div className="workflow-hub workflow-server" lang="en" dir="ltr"><Server size={17} aria-hidden="true" />Ilham MCP</div>
          <Wiring branches={clients.length} reverse />
          <ul className="workflow-clients" aria-label="أدوات البرمجة">
            {clients.map(client => <li key={client.id} lang="en"><img src={`/agents/${client.id}.svg`} alt="" width={78} height={78} /><span>{client.name}</span></li>)}
          </ul>
        </div>
      </section>

      <section id="install" className="doc-section" aria-labelledby="install-title">
        <div className="section-heading"><h2 id="install-title">التثبيت</h2><p>أسهل طريقة: الصق طلب التثبيت في وكيلك وهو يضبط الإعدادات بنفسه. أو اختر أداة البرمجة لخطواتها اليدوية. ما تحتاج حساب ولا مفتاح <bdi lang="en">API</bdi>.</p></div>
        <Tabs.Root defaultValue="agent" dir="rtl" className="install-panel">
          <Tabs.List className="client-tabs" aria-label="طريقة التثبيت وأدوات البرمجة">
            <Tabs.Trigger value="agent"><Bot size={17} aria-hidden="true" />اسأل وكيلك</Tabs.Trigger>
            {clients.map(client => <Tabs.Trigger key={client.id} value={client.id} lang="en"><img src={`/agents/${client.id}.svg`} alt="" width={17} height={17} aria-hidden="true" />{client.name}</Tabs.Trigger>)}
          </Tabs.List>
          <Tabs.Content value="agent" forceMount className="install-content">
            <p>الصق الطلب في الوكيل اللي قدامك، وهو يضيف <bdi lang="en">Ilham</bdi> إلى إعدادات <bdi lang="en">MCP</bdi> ويأكد لك الاتصال.</p>
            <div className="prompt-lang" role="group" aria-label="لغة طلب التثبيت">
              <Button type="button" variant={installLang === "ar" ? "default" : "outline"} size="sm" aria-pressed={installLang === "ar"} onClick={() => setInstallLang("ar")}>عربي</Button>
              <Button type="button" variant={installLang === "en" ? "default" : "outline"} size="sm" aria-pressed={installLang === "en"} onClick={() => setInstallLang("en")} lang="en">English</Button>
            </div>
            <div className="prompt"><p dir={installLang === "en" ? "ltr" : "rtl"} lang={installLang === "en" ? "en" : "ar"}>{agentInstallPrompt}</p><CopyButton key={installLang} value={agentInstallPrompt} label={installLang === "en" ? "Copy prompt" : "نسخ الطلب"} language={installLang} /></div>
          </Tabs.Content>
          {clients.map(client => <Tabs.Content key={client.id} value={client.id} forceMount className="install-content">
            <p>{client.guide}</p>
            <div className="code-block">
              <div className="code-toolbar"><Terminal size={17} aria-hidden="true" /><CopyButton value={client.code} /></div>
              <pre dir="ltr" tabIndex={0} aria-label={`إعداد ${client.name}`}><code>{client.code}</code></pre>
            </div>
            {client.deeplink && <p className="deeplink"><a href={client.deeplink}>أو ثبّته بضغطة واحدة من <bdi lang="en">Cursor</bdi> <ArrowUpLeft size={14} aria-hidden="true" /></a></p>}
          </Tabs.Content>)}
        </Tabs.Root>
        <div className="endpoint"><div><span>رابط <bdi lang="en">MCP server</bdi></span><code dir="ltr">{mcpEndpoint}</code></div><CopyButton value={mcpEndpoint} label="نسخ الرابط" /></div>
        <div className="endpoint"><div><span>مهارتان لوكيلك: وحدة تختار المراجع، والثانية تراجع صفحتك العربية وتصلح أخطاءها</span><code dir="ltr">{skillsCommand}</code></div><CopyButton value={skillsCommand} label="نسخ الأمر" /></div>
      </section>

      <section id="example" className="doc-section" aria-labelledby="example-title">
        <div className="section-heading">
          <h2 id="example-title">جرّبه في <bdi lang="en">Coding Agent</bdi></h2>
          <p>بعد التثبيت، اختر المجال وانسخ الطلب إلى <bdi lang="en">Coding Agent</bdi>.</p>
        </div>
        <div className="prompt-controls">
          <div className="category-options" role="group" aria-label="أقسام إلهام">
            {categories.map(item => <Button key={item.slug} type="button" variant={category.slug === item.slug ? "default" : "outline"} size="sm" aria-pressed={category.slug === item.slug} onClick={() => setCategory(item)}>{item.label}</Button>)}
          </div>
          <div className="prompt-lang" role="group" aria-label="لغة الطلب">
            <Button type="button" variant={promptLang === "ar" ? "default" : "outline"} size="sm" aria-pressed={promptLang === "ar"} onClick={() => setPromptLang("ar")}>عربي</Button>
            <Button type="button" variant={promptLang === "en" ? "default" : "outline"} size="sm" aria-pressed={promptLang === "en"} onClick={() => setPromptLang("en")} lang="en">English</Button>
          </div>
        </div>
        <div className="prompt"><p dir={promptLang === "en" ? "ltr" : "rtl"} lang={promptLang === "en" ? "en" : "ar"}>{prompt}</p><CopyButton key={`${category.slug}-${promptLang}`} value={prompt} label={promptLang === "en" ? "Copy prompt" : "نسخ الطلب"} language={promptLang} /></div>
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
    <SiteFooter />
  </>;
}
