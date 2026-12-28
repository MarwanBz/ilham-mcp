export const toolGroupIds = ["discovery", "references", "fonts", "guidance"] as const;
export type ToolGroupId = (typeof toolGroupIds)[number];

export interface ToolGroup {
  id: ToolGroupId;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
}

export interface ToolDoc {
  name: string;
  group: ToolGroupId;
  origin: "ilham" | "ilham-mcp";
  summaryAr: string;
  summaryEn: string;
  example: string;
}

export const toolGroups: ToolGroup[] = [
  {
    id: "discovery",
    titleAr: "ابحث عن مراجع مناسبة",
    titleEn: "Find references",
    summaryAr: "ابدأ بتصنيف أو بكلمات مجال محددة، ثم رشّح النتائج حسب موجز المشروع.",
  },
  {
    id: "references",
    titleAr: "افحص المراجع وقارنها",
    titleEn: "Inspect and compare",
    summaryAr: "اقرأ بيانات الموقع المنشورة، وقارن حتى ثلاثة مراجع، وافحص اللقطات بعينك.",
  },
  {
    id: "fonts",
    titleAr: "استكشف الخطوط العربية",
    titleEn: "Explore fonts",
    summaryAr: "اعرف الخطوط المستخدمة في المراجع، والمواقع التي تعتمد كل خط.",
  },
  {
    id: "guidance",
    titleAr: "استخدم المصطلحات وإرشادات RTL",
    titleEn: "Vocabulary and RTL",
    summaryAr: "أدوات محلية من إعداد Ilham MCP لكتابة ملخص تصميم واضح وبناء واجهة عربية سليمة.",
  },
];

export const toolDocs: ToolDoc[] = [
  {
    name: "list_categories",
    group: "discovery",
    origin: "ilham",
    summaryAr: "يعرض تصنيفات مواقع إلهام بأسمائها العربية ومعرّفاتها الثابتة وعدد المواقع في كل تصنيف.",
    summaryEn: "List Ilham's website categories with Arabic names, stable slugs, and website counts.",
    example: "{}",
  },
  {
    name: "search_inspiration",
    group: "discovery",
    origin: "ilham",
    summaryAr: "يبحث في عناوين المواقع وتصنيفاتها بكلمات عربية أو إنجليزية، ويصفّيها حسب غرض الموقع والطابع أو اللون مثل فخم أو هادئ، ويعرض سبب المطابقة لكل نتيجة. اترك الاستعلام فارغًا لتصفّح الدليل أو تصنيف محدد.",
    summaryEn: "Find references by Arabic or English keywords, purpose, style, or color; an empty query browses the catalogue or a category.",
    example: "{\"query\":\"نشرة\",\"limit\":1}",
  },
  {
    name: "recommend_inspiration",
    group: "discovery",
    origin: "ilham",
    summaryAr: "يرشّح مراجع مناسبة لموجز مشروعك اعتمادًا على الصناعة والجمهور والكلمات المفتاحية، مع توضيح المصطلحات المطابقة ولقطات لأول ثلاثة مراجع افتراضيًا.",
    summaryEn: "Shortlist references that match a project brief, with matched terms and, by default, screenshots of the top three.",
    example: "{\"description\":\"لوحة تحكم عربية للفواتير\",\"limit\":3}",
  },
  {
    name: "get_website",
    group: "references",
    origin: "ilham",
    summaryAr: "يقرأ لموقع واحد وصفه المنشور ورابطه الأصلي وخطوطه وتقنياته وألوانه وفهارس لقطاته.",
    summaryEn: "Read a reference's published description, source URL, fonts, technologies, palette, and screenshot indexes.",
    example: "{\"slug\":\"nashra\"}",
  },
  {
    name: "compare_references",
    group: "references",
    origin: "ilham",
    summaryAr: "يقارن موقعين أو ثلاثة دفعة واحدة، ويعرض الخطوط المشتركة والاختلافات، مع إمكانية إرفاق أول لقطة من كل مرجع ضمن حد للصور.",
    summaryEn: "Compare two or three references with shared fonts and optional bounded screenshots.",
    example: "{\"slugs\":[\"nashra\",\"bynh\"],\"includeImages\":true}",
  },
  {
    name: "view_screenshot",
    group: "references",
    origin: "ilham",
    summaryAr: "يعيد لقطة من معرض إلهام كصورة أصلية للوكيل لفحص التخطيط والخط والتسلسل البصري، مع رابط المعرض ونسبته.",
    summaryEn: "Return a published gallery screenshot as native MCP image content for visual inspection.",
    example: "{\"slug\":\"nashra\",\"index\":0}",
  },
  {
    name: "list_fonts",
    group: "fonts",
    origin: "ilham",
    summaryAr: "يبحث عن الخطوط العربية المستخدمة في مراجع إلهام مع عدد المواقع وصفحة الخط. اترك الاستعلام فارغًا لعرض الأكثر استخدامًا.",
    summaryEn: "Find Arabic fonts used by references; an empty query lists the most-used fonts.",
    example: "{\"query\":\"plex\",\"limit\":3}",
  },
  {
    name: "get_font",
    group: "fonts",
    origin: "ilham",
    summaryAr: "يقرأ صفحة الخط في إلهام والمواقع التي تستخدمه، مع روابط المعرض والصور المصغرة.",
    summaryEn: "Read a font's Ilham page description and the websites that use it.",
    example: "{\"slug\":\"ibm-plex-sans-arabic\"}",
  },
  {
    name: "lookup_design_term",
    group: "guidance",
    origin: "ilham-mcp",
    summaryAr: "قاموس ثنائي اللغة لمصطلحات التخطيط والخطوط واتجاه RTL والمكوّنات، مع تعريفات قصيرة وملاحظات استخدام. اترك الاستعلام فارغًا لتصفّح المصطلحات.",
    summaryEn: "Look up bilingual design terms with definitions and RTL usage notes.",
    example: "{\"query\":\"bidi\"}",
  },
  {
    name: "get_rtl_guidance",
    group: "guidance",
    origin: "ilham-mcp",
    summaryAr: "إرشادات عملية أصلية لبناء واجهات عربية: اتجاه المستند، التخطيط، الخطوط، النص المختلط، الأيقونات، النماذج، والاختبار.",
    summaryEn: "Get practical RTL guidance topics; omit topic to return all topics.",
    example: "{\"topic\":\"bidi\"}",
  },
];
