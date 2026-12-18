import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "./ui/button";

export function ThemeToggle({ language = "ar" }: { language?: "ar" | "en" }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const label = language === "en"
    ? theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    : theme === "dark" ? "فعّل المظهر الفاتح" : "فعّل المظهر الداكن";

  useEffect(() => {
    if (document.documentElement.dataset.theme === "light") setTheme("light");
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#111111" : "#ffffff");
    setTheme(next);
    try {
      localStorage.setItem("ilham-theme", next);
    } catch {
      // The current page can still switch themes when storage is unavailable.
    }
  }

  return <Button type="button" size="icon" variant="outline" className="theme-toggle" aria-label={label} title={label} onClick={toggleTheme}>
    <Sun className="sun-icon" aria-hidden="true" />
    <Moon className="moon-icon" aria-hidden="true" />
  </Button>;
}
