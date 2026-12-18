import { ArrowUpLeft } from "lucide-react";
import { Button } from "../components/ui/button";
import { CopyButton } from "../components/copy-button";
import { SiteFooter, SiteHeader } from "../components/site-chrome";

const examples = [
  {
    id: "real-estate",
    label: "مثال 1 · قطاع العقارات",
    title: "موقع عقاري عربي",
    titleEn: "Real estate",
    prompt: "استخدم Ilham MCP لإيجاد ثلاث مراجع لموقع عقاري عربي يبيع شققًا سكنية في الرياض. قارن بينها من حيث التخطيط وخطوط العنوان العربي وترتيب القراءة واتجاه RTL وموضع الإجراء الرئيسي. افتح اللقطات، ثم اكتب اتجاه تصميم أصليًا لصفحة هبوط لمشروع سكني جديد، واذكر لكل قرار الملاحظة التي استند إليها والمرجع الذي ألهمها.",
    references: [
      { slug: "dar-kuwait", name: "دار" },
      { slug: "jalwaspaces", name: "مساحات جلوة" },
      { slug: "hospitecharabia", name: "هوسبيتك العربية" },
    ],
    questions: [
      "كيف يبني التصميم الثقة في مشروع سكني قبل ذكر السعر؟",
      "هل تظهر المساحات والمواقع والأرقام بوضوح داخل النص العربي؟",
      "كيف تتعامل الصفحة مع الصور الكبيرة دون إخفاء الإجراء الرئيسي؟",
    ],
  },
  {
    id: "retail",
    label: "مثال 2 · التجارة الإلكترونية",
    title: "متجر إلكتروني عربي",
    titleEn: "Retail",
    prompt: "ابحث في Ilham MCP عن مراجع لمتجر إلكتروني عربي يبيع منتجات عناية بالسيارات. اختر ثلاثة مراجع مختلفة الطابع، وافحص صفحات المنتج والسلة إن توفرت في اللقطات. لخّص أنماط التنقل والعرض والخط العربي، ثم اقترح اتجاهًا أصليًا لمتجر جديد يراعي سرعة الوصول إلى المنتج والدفع.",
    references: [
      { slug: "hbob", name: "هبوب" },
      { slug: "67autosa", name: "٦٧ للعناية بالسيارات" },
      { slug: "desert-master", name: "ديزرت ماستر" },
    ],
    questions: [
      "هل تظهر الصور والأسعار بسرعة على شاشة صغيرة؟",
      "كيف تُعرض الفلترة والمقاسات والأرقام في واجهة RTL؟",
      "أين تظهر حالة السلة والانتقال إلى الدفع؟",
    ],
  },
  {
    id: "agency",
    label: "مثال 3 · الوكالات والخدمات",
    title: "موقع وكالة عربية",
    titleEn: "Agency",
    prompt: "استخدم Ilham MCP لترشيح ثلاثة مواقع لوكالات عربية. قارن طريقة عرض الخدمات والأعمال، والتسلسل البصري، والتعامل مع النصوص العربية والإنجليزية المختلطة. اكتب ملخصًا لما تكرر وما تميّز، ثم اقترح هيكلًا أصليًا لموقع وكالة تسويق رقمي ناشئة مع الحفاظ على هوية مختلفة.",
    references: [
      { slug: "arbaamia", name: "أربعمية" },
      { slug: "contentpower", name: "قوة المحتوى للتسويق" },
      { slug: "dbspluswll", name: "DBS+ — حلول الأعمال الرقمية" },
    ],
    questions: [
      "كيف تستخدم الصور والأعمال لإبراز الخدمات دون تشتيت؟",
      "كيف تتعايش النصوص اللاتينية مع العربية في العناوين والأزرار؟",
      "كيف تُنظَّم الخدمات والأعمال في الجزء الأول من الصفحة؟",
    ],
  },
];

export function ExamplesPage() {
  return <>
    <a className="skip" href="#main">انتقل إلى المحتوى</a>
    <SiteHeader variant="reference" />
    <main id="main" className="shell reference-page">
      <section className="reference-hero" aria-labelledby="examples-title">
        <p className="product-label">أمثلة عملية</p>
        <h1 id="examples-title">أمثلة لاستخدام <bdi lang="en">Ilham MCP</bdi> مع وكيلك</h1>
        <p className="intro">ثلاثة سيناريوهات عربية تبدأ من موجز واقعي: موقع عقاري، متجر إلكتروني، وموقع وكالة. بعد تثبيت الخادم انسخ الموجز إلى وكيلك البرمجي، ثم اطلب منه فحص اللقطات ومقارنة المراجع وكتابة اتجاه تصميم أصلي. الأمثلة نقطة انطلاق وليست قالبًا تلتزم به.</p>
        <div className="reference-actions">
          <Button asChild className="install-link"><a href="/#install">ثبّت <bdi lang="en">Ilham MCP</bdi></a></Button>
          <Button asChild variant="outline"><a href="/tools">مرجع الأدوات</a></Button>
        </div>
        <nav id="examples-nav" className="reference-toc" aria-label="أمثلة عملية">
          {examples.map(example => <a key={example.id} href={`#${example.id}`}>{example.title}</a>)}
        </nav>
      </section>

      {examples.map(example => <section key={example.id} id={example.id} className="doc-section reference-section" aria-labelledby={`${example.id}-title`}>
        <div className="section-heading">
          <p className="example-label">{example.label}</p>
          <h2 id={`${example.id}-title`}>{example.title}</h2>
          <p><span lang="en" dir="ltr">{example.titleEn}</span> · ابدأ بـ <code dir="ltr">recommend_inspiration</code> ثم افتح اللقطات وقارن.</p>
        </div>
        <div className="example-grid">
          <div className="example-prompt">
            <div className="example-prompt-head">
              <span className="example-label">الموجز المقترح</span>
              <CopyButton value={example.prompt} label="نسخ الموجز" />
            </div>
            <p>{example.prompt}</p>
          </div>
          <div className="example-notes">
            <h3>مراجع للبدء من كتالوج إلهام</h3>
            <ul className="example-refs">
              {example.references.map(reference => <li key={reference.slug}>
                <a href={`https://ilham.io/websites/${reference.slug}/`} target="_blank" rel="noreferrer"><bdi>{reference.name}</bdi> <ArrowUpLeft size={14} aria-hidden="true" /></a>
              </li>)}
            </ul>
            <h3>أسئلة وجّهها إلى الوكيل</h3>
            <ul>
              {example.questions.map(question => <li key={question}>{question}</li>)}
            </ul>
          </div>
        </div>
      </section>)}

      <section className="doc-section reference-section" aria-labelledby="examples-rules-title">
        <div className="section-heading">
          <h2 id="examples-rules-title">قواعد للمخرجات</h2>
        </div>
        <ul className="agent-list">
          <li>اطلب من الوكيل ذكر رابط معرض إلهام وفهرس اللقطة لكل ملاحظة بصرية، وربط المرجع الذي استند إليه في كل قرار تصميم.</li>
          <li>ميّز بين بيانات إلهام المنشورة مثل الخطوط والتقنيات والألوان، وبين ملاحظات الوكيل من اللقطة، وبين اقتراحاته الأصلية للمشروع.</li>
          <li>لا تنسخ تخطيط موقع أو نصوصه أو أصوله؛ استخدم المراجع لفهم الأنماط والاتجاهات ثم صمّم لهوية مشروعك ومحتواه.</li>
          <li>تحقّق من النص المختلط واتجاه <bdi lang="en">RTL</bdi> على شاشة ضيقة وبواسطة لوحة المفاتيح؛ اللقطة الثابتة وحدها لا تثبت السلوك المتجاوب أو إمكانية الوصول.</li>
        </ul>
        <div className="reference-actions">
          <Button asChild><a href="/glossary">مصطلحات التصميم</a></Button>
          <Button asChild variant="outline"><a href="/rtl-guide">دليل <bdi lang="en">RTL</bdi> العملي</a></Button>
          <Button asChild variant="outline"><a href="/about">المنهجية والحدود</a></Button>
        </div>
      </section>
    </main>
    <SiteFooter />
  </>;
}
