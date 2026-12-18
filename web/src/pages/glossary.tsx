import { glossary, glossaryCategories } from "../../../shared/glossary";
import { Button } from "../components/ui/button";
import { SiteFooter, SiteHeader } from "../components/site-chrome";

const categories = glossaryCategories.map(category => ({
  ...category,
  terms: glossary.filter(term => term.category === category.id),
}));

export function GlossaryPage() {
  return <>
    <a className="skip" href="#main">انتقل إلى المحتوى</a>
    <SiteHeader variant="reference" />
    <main id="main" className="shell reference-page">
      <section className="reference-hero" aria-labelledby="glossary-title">
        <p className="product-label">مرجع <bdi lang="en">Ilham MCP</bdi></p>
        <h1 id="glossary-title">مصطلحات تصميم الويب و<bdi lang="en">RTL</bdi></h1>
        <p className="intro">قاموس عربي وإنجليزي مختصر لمصطلحات التخطيط والخطوط واتجاه <bdi lang="en">RTL</bdi> والمكوّنات. استخدمه لكتابة ملخص تصميم واضح، أو لمقارنة المراجع بدقة، أو لفهم ما يعيده وكيلك البرمجي. هذا المرجع من إعداد <bdi lang="en">Ilham MCP</bdi> وهو منفصل عن بيانات كتالوج إلهام.</p>
        <div className="reference-actions">
          <Button asChild className="install-link"><a href="/#install">ثبّت <bdi lang="en">Ilham MCP</bdi></a></Button>
          <Button asChild variant="outline"><a href="/rtl-guide">دليل <bdi lang="en">RTL</bdi> العملي</a></Button>
        </div>
        <nav id="categories" className="reference-toc" aria-label="أقسام القاموس">
          {categories.map(category => <a key={category.id} href={`#${category.id}`}>{category.ar}<span>{category.terms.length}</span></a>)}
        </nav>
      </section>

      {categories.map(category => <section key={category.id} id={category.id} className="doc-section reference-section" aria-labelledby={`${category.id}-title`}>
        <div className="section-heading">
          <h2 id={`${category.id}-title`}>{category.ar}</h2>
          <p><span lang="en" dir="ltr">{category.en}</span> · عدد المصطلحات: {category.terms.length}</p>
        </div>
        <div className="glossary-grid">
          {category.terms.map(term => <article className="glossary-card" key={term.id}>
            <div className="glossary-title">
              <h3>{term.ar}</h3>
              <span lang="en" dir="ltr">{term.en}</span>
            </div>
            <p>{term.definitionAr}</p>
            <p lang="en" dir="ltr">{term.definitionEn}</p>
            {term.note && <p className="glossary-note"><strong>ملاحظة <bdi lang="en">RTL</bdi>:</strong> {term.note.ar}</p>}
          </article>)}
        </div>
      </section>)}

      <section className="doc-section reference-section" aria-labelledby="glossary-tool-title">
        <div className="section-heading">
          <h2 id="glossary-tool-title">استخدم القاموس داخل وكيلك</h2>
          <p>بعد تثبيت الخادم يستطيع الوكيل استدعاء أداة <code dir="ltr">lookup_design_term</code> للبحث بالعربية أو الإنجليزية، مع فلترة حسب القسم.</p>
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
