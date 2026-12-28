export const rtlTopicIds = ["document", "layout", "typography", "bidi", "icons", "forms", "testing"] as const;

export type RtlTopicId = (typeof rtlTopicIds)[number];

export interface RtlRule {
  ar: string;
  en: string;
}

export interface RtlTopic {
  id: RtlTopicId;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  rules: readonly RtlRule[];
}

export const rtlGuidance: readonly RtlTopic[] = [
  {
    id: "document",
    titleAr: "المستند والاتجاه",
    titleEn: "Document and direction",
    summaryAr: "ابدأ بضبط لغة المستند واتجاهه قبل تنسيق أي عنصر.",
    summaryEn: "Set the document language and direction before styling any element.",
    rules: [
      {
        ar: "اضبط lang=\"ar\" وdir=\"rtl\" على عنصر html أو على الجذر المناسب، ولا تعتمد على التنسيق وحده.",
        en: "Set lang=\"ar\" and dir=\"rtl\" on the html element or the appropriate root instead of relying on styling alone.",
      },
      {
        ar: "استخدم الخصائص المنطقية مثل margin-inline-start وpadding-inline-end وinset-inline-start بدل left وright.",
        en: "Use logical properties such as margin-inline-start, padding-inline-end, and inset-inline-start instead of left and right.",
      },
      {
        ar: "اجعل المحاذاة text-align: start، ووزّع العناصر بـ flex وgrid بخصائص منطقية بدل القيم الفيزيائية.",
        en: "Use text-align: start and distribute elements with logical flex and grid properties instead of physical values.",
      },
      {
        ar: "في الصفحات ثنائية اللغة بدّل dir وlang معًا عند تغيير اللغة، ولا تخلط اتجاه النص باتجاه التخطيط.",
        en: "In bilingual pages, switch dir and lang together when the language changes, and keep text direction aligned with layout direction.",
      },
    ],
  },
  {
    id: "layout",
    titleAr: "التخطيط وترتيب القراءة",
    titleEn: "Layout and reading order",
    summaryAr: "اتجاه القراءة من اليمين إلى اليسار يغيّر بداية الصفحة ومسار العناصر.",
    summaryEn: "Right-to-left reading changes where the page starts and how elements progress.",
    rules: [
      {
        ar: "راجع ترتيب الترويسة والتنقل والأزرار بحيث يبدأ المسار من اليمين ويتقدم نحو اليسار.",
        en: "Review the header, navigation, and buttons so the flow starts on the right and progresses leftward.",
      },
      {
        ar: "حافظ على ترتيب DOM منطقيًا في الشبكات والقوائم والبطاقات؛ اتجاه CSS يعكس العرض دون الحاجة إلى عكس ترتيب DOM.",
        en: "Keep DOM order logical in grids, lists, and cards; CSS direction mirrors the presentation without reversing DOM order.",
      },
      {
        ar: "أعد ترتيب مؤشرات التقدم والخطوات والجداول والكاروسيل بحيث تبدأ من اليمين وتتقدم نحو اليسار.",
        en: "Reorder progress indicators, steps, tables, and carousels so they start on the right and advance leftward.",
      },
      {
        ar: "راجع العناصر المثبتة أو المزاحة يدويًا بقيم left أو transform لأنها لا تنعكس تلقائيًا مع dir.",
        en: "Check elements pinned or offset manually with left values or transforms, because they do not mirror automatically with dir.",
      },
    ],
  },
  {
    id: "typography",
    titleAr: "الخط العربي والقراءة",
    titleEn: "Arabic typography and readability",
    summaryAr: "العربية خط متصل وتحتاج مساحة رأسية واختبارًا خاصًا للتشكيل واللاتينية.",
    summaryEn: "Arabic is a connected script and needs vertical room and specific checks for diacritics and Latin text.",
    rules: [
      {
        ar: "اختر خطًا عربيًا يغطي الأوزان والأرقام واللاتينية المستخدمة، وضع بدائل واضحة في font-family.",
        en: "Choose an Arabic typeface that covers the needed weights, numerals, and Latin characters, and define clear fallbacks in font-family.",
      },
      {
        ar: "ارفع ارتفاع السطر للنصوص العربية، غالبًا حول 1.6 إلى 1.8، وراجع التشكيل والنقاط والنزول.",
        en: "Increase line height for Arabic body text, often around 1.6 to 1.8, and check diacritics, dots, and descenders.",
      },
      {
        ar: "لا تستخدم letter-spacing السالب أو الواسع مع العربية لأنه يفصل الحروف المتصلة ويكسر شكل الكلمة.",
        en: "Do not use negative or wide letter-spacing with Arabic, because it separates connected letters and breaks word shaping.",
      },
      {
        ar: "وازن حجم الخط العربي بصريًا مع اللاتيني، وتجنّب text-transform: uppercase مع النصوص العربية.",
        en: "Balance Arabic font size visually against Latin text, and avoid text-transform: uppercase on Arabic copy.",
      },
    ],
  },
  {
    id: "bidi",
    titleAr: "النص المختلط والعزل",
    titleEn: "Mixed text and bidi isolation",
    summaryAr: "الأسماء اللاتينية والأرقام والروابط قد تقلب ترتيب العلامات داخل الجملة العربية.",
    summaryEn: "Latin names, numbers, and links can flip punctuation order inside an Arabic sentence.",
    rules: [
      {
        ar: "لف أسماء العلامات والروابط والبريد والشيفرات داخل النص العربي بعنصر bdi أو dir=\"ltr\" مع unicode-bidi: isolate.",
        en: "Wrap brand names, links, email addresses, and code inside Arabic text with bdi or dir=\"ltr\" plus unicode-bidi: isolate.",
      },
      {
        ar: "راجع موضع النقطتين والفواصل والأقواس والشرطات عند الحدود بين العربية واللاتينية.",
        en: "Check the placement of colons, commas, parentheses, and dashes at boundaries between Arabic and Latin text.",
      },
      {
        ar: "اختر تنسيق الأرقام والتواريخ والعملة حسب السوق ووحّده في كل الواجهة، سواء أكان 0–9 أم ٠–٩.",
        en: "Choose numeral, date, and currency formatting for the market and keep it consistent across the interface, whether 0–9 or ٠–٩.",
      },
      {
        ar: "اجعل الاتجاه الافتراضي للحقول المختلطة حسب المحتوى، وخصص dir=\"ltr\" للبريد والهاتف والروابط فقط.",
        en: "Set the default direction of mixed inputs from their content, and use dir=\"ltr\" only for email, phone, and links.",
      },
    ],
  },
  {
    id: "icons",
    titleAr: "الأيقونات والوسائط",
    titleEn: "Icons and media",
    summaryAr: "بعض الرموز الاتجاهية يجب عكسها، وبعضها يجب ألا يُعكس أبدًا.",
    summaryEn: "Some directional symbols should mirror, while others must never be mirrored.",
    rules: [
      {
        ar: "اعكس الأسهم والشرطات والرموز الاتجاهية مثل رجوع والتالي والإرسال والقائمة في واجهات RTL.",
        en: "Mirror directional arrows and symbols such as back, next, send, and menu in RTL interfaces.",
      },
      {
        ar: "لا تعكس الشعارات والأيقونات غير الاتجاهية مثل الساعة والكاميرا وأزرار تشغيل الوسائط.",
        en: "Do not mirror logos or non-directional icons such as clocks, cameras, and media playback controls.",
      },
      {
        ar: "راجع اتجاه التدرجات والظلال والصور التوضيحية التي تحتوي أسهمًا أو لقطات نصية.",
        en: "Review the direction of gradients, shadows, and illustrations that contain arrows or text screenshots.",
      },
    ],
  },
  {
    id: "forms",
    titleAr: "النماذج والتنقل",
    titleEn: "Forms and navigation",
    summaryAr: "الحقول والأخطاء والتنقل تحتاج بداية من اليمين واتجاهًا مناسبًا للمحتوى.",
    summaryEn: "Inputs, errors, and navigation need to start from the right while respecting each field's content direction.",
    rules: [
      {
        ar: "حاذِ التسميات والحقول من البداية (start)، واجعل نص الحقل الافتراضي يتبع الاتجاه المناسب لنوعه.",
        en: "Align labels and fields to the start, and set the default text direction according to each field's type.",
      },
      {
        ar: "ضع حقول البريد والهاتف والروابط في dir=\"ltr\" مع محاذاة مناسبة، من دون قلب تسميتها العربية.",
        en: "Set email, phone, and URL inputs to dir=\"ltr\" with suitable alignment while keeping their Arabic labels unflipped.",
      },
      {
        ar: "اجعل مسار لوحة المفاتيح (Tab) مطابقًا للترتيب البصري من اليمين إلى اليسار، ولا تعتمد على tabindex موجب.",
        en: "Keep keyboard Tab order aligned with the visual right-to-left order, and avoid positive tabindex values.",
      },
      {
        ar: "يجب أن تحترم أيقونات البحث والمسح والإرسال داخل الحقول بداية الحقل ونهايته منطقيًا.",
        en: "Search, clear, and submit icons inside fields should respect the logical start and end of the field.",
      },
    ],
  },
  {
    id: "testing",
    titleAr: "الاختبار والتحقق",
    titleEn: "Testing and verification",
    summaryAr: "اختبر العربية بمحتوى واقعي لا بترجمة آلية قصيرة.",
    summaryEn: "Test Arabic with realistic content rather than short machine-translated strings.",
    rules: [
      {
        ar: "اختبر بمحتوى عربي طويل وواقعي يتضمن تشكيلًا وأرقامًا وأسماء لاتينية وروابط.",
        en: "Test with long, realistic Arabic content that includes diacritics, numbers, Latin names, and links.",
      },
      {
        ar: "راجع العرض على عرض ضيق وواسع وعلى تكبير 200% دون تمرير أفقي.",
        en: "Review narrow and wide viewports and 200% zoom without horizontal scrolling.",
      },
      {
        ar: "تنقل بلوحة المفاتيح وتأكد من ظهور حلقة التركيز وترتيب العناصر وفهم قارئ الشاشة للغة.",
        en: "Navigate with the keyboard and verify visible focus rings, element order, and screen-reader language handling.",
      },
      {
        ar: "تحقق من تحميل الخطوط وعدم ظهور وميض مزعج أو قصّ للنصوص العربية، ومن تباين الألوان في الوضعين الفاتح والداكن.",
        en: "Verify font loading without disruptive flashes or clipped Arabic text, and check color contrast in light and dark themes.",
      },
    ],
  },
];

// Sent with every recommendation, because many clients never show server instructions to the
// model. Limited to what agents most often get wrong when they build an Arabic page.
export const arabicDesignAdvice = [
  "Set lang=\"ar\" and dir=\"rtl\" on the root, and use logical CSS (margin-inline-start, text-align: start) instead of left and right.",
  "Never add letter-spacing to Arabic, positive or negative. It breaks the joined letters.",
  "Give Arabic body text a line height of about 1.6 to 1.8, and more room than Latin in headings.",
  "Load a real Arabic typeface with the weights you use. Do not use italics or uppercase styling for Arabic.",
  "Wrap phone numbers, prices, emails, and Latin names in <bdi>, with dir=\"ltr\" for phone numbers and emails.",
  "Mirror back, next, and send arrows, but not logos, clocks, or media controls.",
  "Write the copy in Arabic from the start instead of translating it, and test with long, real text at 390 px wide.",
] as const;
