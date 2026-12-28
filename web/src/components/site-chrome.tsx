import { ArrowUpLeft } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

type Language = "ar" | "en";

export function SiteHeader({ language = "ar", variant = "home" }: { language?: Language; variant?: "home" | "reference" }) {
  const arabic = language === "ar";
  const links = arabic
    ? variant === "reference"
      ? [{ href: "/tools", label: "الأدوات" }, { href: "/#install", label: "التثبيت" }]
      : [{ href: "#install", label: "التثبيت" }, { href: "#example", label: "مثال" }]
    : [{ href: "/", label: "Guide" }, { href: "/#install", label: "Install" }];

  return <header className="site-header"><div className="shell header-inner">
    <a className="wordmark" dir="rtl" href="/" aria-label={arabic ? "إلهام، الرئيسية" : "Ilham MCP home"}>إلهام<span>.</span></a>
    <nav aria-label={arabic ? "التنقل الرئيسي" : "Primary"}>
      {links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
      <a href="https://ilham.io/" target="_blank" rel="noreferrer">{arabic ? "إلهام" : "Ilham"} <ArrowUpLeft size={14} /></a>
      <ThemeToggle language={language} />
    </nav>
  </div></header>;
}

export function SiteFooter({ language = "ar" }: { language?: Language }) {
  const arabic = language === "ar";
  return <footer className="shell site-footer">
    <a className="wordmark" dir="rtl" href="/">إلهام<span>.</span></a>
    <p>
      {arabic
        ? <><a href="/glossary">المصطلحات</a><span aria-hidden="true">·</span><a href="/rtl-guide">دليل <bdi lang="en">RTL</bdi></a><span aria-hidden="true">·</span><a href="/tools">الأدوات</a><span aria-hidden="true">·</span><a href="/examples">أمثلة</a><span aria-hidden="true">·</span><a href="/about">عن المشروع</a><span aria-hidden="true">·</span><a href="/for-agents" lang="en" dir="ltr">For agents</a><span aria-hidden="true">·</span><span>التصاميم من <a href="https://ilham.io/" target="_blank" rel="noreferrer">إلهام <ArrowUpLeft size={14} /></a></span></>
        : <><a href="/glossary">Glossary</a><span aria-hidden="true">·</span><a href="/rtl-guide">RTL guide</a><span aria-hidden="true">·</span><a href="/tools">Tools</a><span aria-hidden="true">·</span><a href="/examples">Examples</a><span aria-hidden="true">·</span><a href="/about">About</a><span aria-hidden="true">·</span><a href="/">Arabic guide</a><span aria-hidden="true">·</span><span>Designs from <a href="https://ilham.io/" target="_blank" rel="noreferrer">Ilham <ArrowUpLeft size={14} /></a></span></>}
    </p>
  </footer>;
}
