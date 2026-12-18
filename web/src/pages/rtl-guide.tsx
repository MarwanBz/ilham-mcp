import { rtlGuidance } from "../../../shared/rtl";
import { Button } from "../components/ui/button";
import { SiteFooter, SiteHeader } from "../components/site-chrome";

export function RtlGuidePage() {
  return <>
    <a className="skip" href="#main">انتقل إلى المحتوى</a>
    <SiteHeader variant="reference" />
    <main id="main" className="shell reference-page">
      <section className="reference-hero" aria-labelledby="rtl-title">
        <p className="product-label">مرجع <bdi lang="en">Ilham MCP</bdi></p>
        <h1 id="rtl-title">دليل <bdi lang="en">RTL</bdi> لواجهات الويب العربية</h1>
        <p className="intro">قائمة عملية لبناء واجهات عربية من اليمين إلى اليسار: الاتجاه والتخطيط، الخط العربي، النص المختلط، الأيقونات، النماذج، والاختبار. هذا الدليل من إعداد <bdi lang="en">Ilham MCP</bdi> وهو منفصل عن بيانات كتالوج إلهام.</p>
        <div className="reference-actions">
          <Button asChild className="install-link"><a href="/#install">ثبّت <bdi lang="en">Ilham MCP</bdi></a></Button>
          <Button asChild variant="outline"><a href="/glossary">مصطلحات التصميم</a></Button>
        </div>
        <nav id="topics" className="reference-toc" aria-label="مواضيع الدليل">
          {rtlGuidance.map(topic => <a key={topic.id} href={`#${topic.id}`}>{topic.titleAr}<span>{topic.rules.length}</span></a>)}
        </nav>
      </section>

      {rtlGuidance.map(topic => <section key={topic.id} id={topic.id} className="doc-section reference-section" aria-labelledby={`${topic.id}-title`}>
        <div className="section-heading">
          <h2 id={`${topic.id}-title`}>{topic.titleAr}</h2>
          <p><span lang="en" dir="ltr">{topic.titleEn}</span> · {topic.summaryAr}</p>
        </div>
        <ul className="rtl-rules">
          {topic.rules.map((rule, index) => <li key={index}>
            <p>{rule.ar}</p>
            <p lang="en" dir="ltr">{rule.en}</p>
          </li>)}
        </ul>
      </section>)}

      <section className="doc-section reference-section" aria-labelledby="rtl-tool-title">
        <div className="section-heading">
          <h2 id="rtl-tool-title">استخدم الدليل داخل وكيلك</h2>
          <p>يستطيع الوكيل استدعاء أداة <code dir="ltr">get_rtl_guidance</code> لاسترجاع كل المواضيع أو موضوع محدد قبل تنفيذ واجهة عربية.</p>
        </div>
        <div className="reference-actions">
          <Button asChild><a href="/">دليل التثبيت بالعربية</a></Button>
          <Button asChild variant="outline"><a href="/for-agents" lang="en" dir="ltr">For AI agents</a></Button>
        </div>
      </section>
    </main>
    <SiteFooter />
  </>;
}
