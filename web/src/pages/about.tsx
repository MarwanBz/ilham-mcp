import { Button } from "../components/ui/button";
import { SiteFooter, SiteHeader } from "../components/site-chrome";

export function AboutPage() {
  return <>
    <a className="skip" href="#main">انتقل إلى المحتوى</a>
    <SiteHeader variant="reference" />
    <main id="main" className="shell reference-page">
      <section className="reference-hero" aria-labelledby="about-title">
        <p className="product-label">عن المشروع</p>
        <h1 id="about-title">مراجع عربية لوكلاء البرمجة، بحدود واضحة</h1>
        <p className="intro"><bdi lang="en">Ilham MCP</bdi> خادم <bdi lang="en">Model Context Protocol</bdi> مجاني ومستقل وغير رسمي. يربط وكلاء البرمجة بمراجع مواقع عربية منشورة في كتالوج إلهام، ويضيف أدوات أصلية للمصطلحات وإرشادات <bdi lang="en">RTL</bdi> والخطوط العربية. هذه الصفحة تشرح مصادر البيانات، وطريقة اختيار النتائج، وما لا تستطيع الأدوات إثباته.</p>
        <div className="reference-actions">
          <Button asChild className="install-link"><a href="/#install">ثبّت <bdi lang="en">Ilham MCP</bdi></a></Button>
          <Button asChild variant="outline"><a href="/rtl-guide">دليل <bdi lang="en">RTL</bdi> العملي</a></Button>
        </div>
      </section>

      <section className="doc-section reference-section" aria-labelledby="sources-title">
        <div className="section-heading">
          <h2 id="sources-title">من أين تأتي البيانات؟</h2>
          <p>نفصل بوضوح بين ما ينشره إلهام، وما نكتبه نحن، وما يستنتجه الوكيل من اللقطات.</p>
        </div>
        <div className="about-grid">
          <article>
            <h3>بيانات إلهام المنشورة</h3>
            <p>التصنيفات والمواقع والأوصاف والروابط الأصلية والخطوط والتقنيات والألوان وفهارس اللقطات تُقرأ من صفحات إلهام العامة عند الطلب وتُخزَّن مؤقتًا لفترة قصيرة. ملكية الكتالوج واللقطات والمواقع تعود لإلهام وأصحابها.</p>
          </article>
          <article>
            <h3>أدلة <bdi lang="en">Ilham MCP</bdi> الأصلية</h3>
            <p>قاموس المصطلحات وإرشادات <bdi lang="en">RTL</bdi> من كتابة هذا المشروع، وليست جزءًا من بيانات كتالوج إلهام. نذكر ذلك في نتائج الأدوات وفي صفحات الوكلاء حتى يستطيع الوكيل نسبتها بشكل صحيح.</p>
          </article>
          <article>
            <h3>ملاحظات الوكيل من اللقطات</h3>
            <p>عندما يفحص الوكيل لقطة، تكون ملاحظاته عن التخطيط والخطوط والتسلسل البصري مسؤوليته. اللقطة الثابتة لا تثبت السلوك المتجاوب أو التنقل بلوحة المفاتيح أو الأداء أو إمكانية الوصول.</p>
          </article>
        </div>
      </section>

      <section className="doc-section reference-section" aria-labelledby="selection-title">
        <div className="section-heading">
          <h2 id="selection-title">كيف نختار النتائج؟</h2>
        </div>
        <div className="reference-copy">
          <p>يعتمد البحث والتوصيات على مطابقة نصية مع تطبيع عربي وإنجليزي للكلمات. لا توجد قاعدة بيانات متجهات أو بحث بالتشابه البصري أو فهرس دائم. نعرض <code dir="ltr">matchedTerms</code> مع كل نتيجة لتوضيح سبب ظهورها، ونفرّق بين المطابقة على مستوى الموقع والمطابقة على مستوى التصنيف فقط.</p>
          <p>لأن فهرس البحث هو الصفحة الرئيسية العامة لإلهام، فقد يظهر التصنيف فقط عندما لا يحتوي العنوان على عبارة الاستعلام. لهذا نوصي الوكلاء ببدء الطلب بكلمات مجال محددة، أو بتصفّح تصنيف كامل عند الحاجة. الخطوط تُقرأ من صفحات الخطوط العامة في إلهام، وتُعاد صفحات المواقع فقط عند طلب تفاصيل موقع محدد.</p>
        </div>
      </section>

      <section className="doc-section reference-section" aria-labelledby="limits-title">
        <div className="section-heading">
          <h2 id="limits-title">الحدود والاستشهاد</h2>
        </div>
        <ul className="agent-list">
          <li>البيانات المنقولة من إلهام تُخزَّن مؤقتًا وقد تتأخر عن التحديثات الفورية للموقع، كما أن أسماء الخطوط والتقنيات تعكس ما ينشره إلهام وقت الجلب.</li>
          <li>عند الاستشهاد بمرجع، اربط بصفحة معرض إلهام الخاصة به، ووضّح ما جاء من بيانات إلهام المنشورة وما جاء من ملاحظاتك وما كان اقتراحًا أصليًا.</li>
          <li>عند استخدام أدوات المصطلحات أو إرشادات <bdi lang="en">RTL</bdi>، انسبها إلى <bdi lang="en">Ilham MCP</bdi> وليست إلى كتالوج إلهام، ويمكنك الربط بصفحة <a href="/glossary">المصطلحات</a> أو <a href="/rtl-guide">دليل RTL</a>.</li>
          <li>نقطة النهاية العامة محدودة المعدل، واللقطات محدودة الحجم، وقد تعيد الخادمات أخطاء منظمة مع رمز وحالة وإرشاد لإعادة المحاولة عند تعذّر الوصول إلى المصدر.</li>
          <li>لا يحتاج الخادم إلى حساب أو مفتاح <bdi lang="en">API</bdi>، ولا نحتفظ بملف تعريف للمستخدم أو سجل بحث دائم.</li>
        </ul>
      </section>

      <section className="doc-section reference-section" aria-labelledby="independence-title">
        <div className="section-heading">
          <h2 id="independence-title">الاستقلالية والملكية</h2>
        </div>
        <div className="reference-copy">
          <p><bdi lang="en">Ilham MCP</bdi> مشروع غير تابع لإلهام ولا معتمد منه. نستخدم الصفحات العامة المتاحة للزوار ونلتزم بسياسة <code dir="ltr">robots.txt</code>، ولا ننسخ تصاميم المواقع أو نقدّمها كقوالب جاهزة. الهدف أن يرى الوكيل أمثلة حقيقية، ثم يساعدك في بناء تصميم أصلي يناسب جمهورك ومحتواك.</p>
          <p>كود المشروع مرخّص بترخيص <bdi lang="en">MIT</bdi>، بينما تبقى بيانات إلهام ولقطاته ومواقع أصحابها ملكًا لأصحابها. راجع صفحة <a href="/for-agents" lang="en" dir="ltr">For AI agents</a> للاطلاع على إرشادات الاستخدام والنسب الكاملة.</p>
        </div>
      </section>

      <section className="doc-section reference-section" aria-labelledby="about-links-title">
        <div className="section-heading">
          <h2 id="about-links-title">ابدأ من هنا</h2>
          <p>ثبّت الخادم، أو اقرأ دليل الوكلاء والملفات القابلة للقراءة آليًا.</p>
        </div>
        <div className="reference-actions">
          <Button asChild><a href="/">دليل التثبيت بالعربية</a></Button>
          <Button asChild variant="outline"><a href="/for-agents" lang="en" dir="ltr">For AI agents</a></Button>
          <Button asChild variant="outline"><a href="/llms.txt" lang="en" dir="ltr">llms.txt</a></Button>
        </div>
      </section>
    </main>
    <SiteFooter />
  </>;
}
