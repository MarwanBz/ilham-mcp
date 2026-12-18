import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "./ui/button";

type CopyButtonProps = {
  value: string;
  label?: string;
  language?: "ar" | "en";
  className?: string;
};

const messages = {
  ar: { copy: "نسخ", copied: "تم النسخ", error: "تعذّر النسخ. حدّد النص وانسخه يدويًا." },
  en: { copy: "Copy", copied: "Copied", error: "Could not copy. Select the text and copy it manually." },
};

export function CopyButton({ value, label, language = "ar", className }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const text = messages[language];
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }
  return <div className={className}>
    <Button type="button" size="sm" variant="outline" onClick={() => void copy()}>{status === "copied" ? <Check /> : <Copy />}{status === "copied" ? text.copied : label ?? text.copy}</Button>
    <span className={status === "error" ? "copy-error" : "sr-only"} role="status">{status === "error" ? text.error : status === "copied" ? text.copied : ""}</span>
  </div>;
}
