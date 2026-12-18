import { toolDocs, toolGroups } from "../../../shared/tools";
import { Button } from "../components/ui/button";
import { SiteFooter, SiteHeader } from "../components/site-chrome";

const groups = toolGroups.map(group => ({
  ...group,
  tools: toolDocs.filter(tool => tool.group === group.id),
}));

export function ToolsPage() {
  return <>
    <a className="skip" href="#main">انتقل إلى المحتوى</a>
    <SiteHeader variant="reference" />
    <main id="main" className="shell reference-page">
      <section className="reference-hero" aria-labelledby="tools-title">
        <p className="product-label">مرجع الأدوات</p>
        <h1 id="tools-title">أدوات <bdi lang="en">Ilham MCP</bdi></h1>
        <p className="intro">عشر أدوات تربط وكيل البرمجة بمراجع المواقع العربية المنشورة في كتالوج إلهام، وتضيف الخطوط والمصطلحات وإرشادات <bdi lang="en">RTL</bdi>. كل أداة تقرأ البيانات عند الطلب، ولا تحتاج إلى حساب أو مفتاح <bdi lang="en">API</bdi>. استخدم الأسماء أدناه كما هي في نداءات <bdi lang="en">MCP</bdi>.</p>
        <div className="reference-actions">
          <Button asChild className="install-link"><a href="/#install">ثبّت <bdi lang="en">Ilham MCP</bdi></a></Button>
          <Button asChild variant="outline"><a href="/for-agents" lang="en" dir="ltr">For AI agents</a></Button>
        </div>
        <nav id="groups" className="reference-toc" aria-label="مجموعات الأدوات">
          {groups.map(group => <a key={group.id} href={`#${group.id}`}>{group.titleAr}<span>{group.tools.length}</span></a>)}
        </nav>
      </section>

      {groups.map(group => <section key={group.id} id={group.id} className="doc-section reference-section" aria-labelledby={`${group.id}-title`}>
        <div className="section-heading">
          <h2 id={`${group.id}-title`}>{group.titleAr}</h2>
          <p><span lang="en" dir="ltr">{group.titleEn}</span> · {group.summaryAr}</p>
        </div>
        <div className="tool-grid">
          {group.tools.map(tool => <article className="tool-card" key={tool.name}>
            <div className="tool-head">
              <h3 dir="ltr">{tool.name}</h3>
              <span className="tool-badge">{tool.origin === "ilham-mcp" ? "دليل أصلي" : "من إلهام"}</span>
            </div>
            <p>{tool.summaryAr}</p>
            <p className="tool-en" lang="en" dir="ltr">{tool.summaryEn}</p>
            <p className="tool-example"><span>مثال على الوسائط</span><code dir="ltr">{tool.example}</code></p>
          </article>)}
        </div>
      </section>)}

      <section className="doc-section reference-section" aria-labelledby="tools-notes-title">
        <div className="section-heading">
          <h2 id="tools-notes-title">ملاحظات سريعة</h2>
        </div>
        <ul className="agent-list">
          <li>البحث والتوصيات يعتمدان على المطابقة النصية مع تطبيع عربي وإنجليزي؛ لا يوجد بحث بالتشابه البصري أو فهرس متجهات.</li>
          <li>الأدوات التي تقرأ من إلهام قد تعيد خطأ منظمًا مع رمز وإرشاد لإعادة المحاولة عند تعذّر الوصول إلى المصدر أو تغيّر الصفحة.</li>
          <li>أداتا <code dir="ltr">lookup_design_term</code> و<code dir="ltr">get_rtl_guidance</code> من إعداد <bdi lang="en">Ilham MCP</bdi> وليستا من كتالوج إلهام؛ انسبهما إلى المشروع.</li>
          <li>قبل كتابة ملخص تصميم، اطلب من الوكيل فتح اللقطات وربط صفحة المعرض لكل مرجع يستخدمه.</li>
        </ul>
        <div className="reference-actions">
          <Button asChild><a href="/">دليل التثبيت بالعربية</a></Button>
          <Button asChild variant="outline"><a href="/examples">أمثلة عملية</a></Button>
          <Button asChild variant="outline"><a href="/glossary">المصطلحات</a></Button>
          <Button asChild variant="outline"><a href="/about">المنهجية والحدود</a></Button>
        </div>
      </section>
    </main>
    <SiteFooter />
  </>;
}
