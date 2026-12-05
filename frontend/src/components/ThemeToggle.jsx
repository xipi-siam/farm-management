import { Moon, Sun } from "lucide-react";
import { useState } from "react";
import { useI18n } from "../i18n";

const OPTIONS = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
];

function applyTheme(theme) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.dataset.theme = theme;
  window.setTimeout(() => root.classList.remove("theme-switching"), 400);
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Not saved, the choice still applies for this visit
  }
}

// index.html sets data-theme before the app starts (saved choice, else the device setting).
export default function ThemeToggle() {
  const { t } = useI18n();
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "light");

  function choose(next) {
    if (next === theme) return;
    applyTheme(next);
    setTheme(next);
  }

  return (
    <div role="group" aria-label={t("nav.theme")} className="inline-flex rounded-full bg-surface p-1">
      {OPTIONS.map(({ value, icon: Icon }) => (
        <button
          key={value}
          type="button"
          title={t(`nav.${value}`)}
          aria-label={t(`nav.${value}`)}
          aria-pressed={theme === value}
          onClick={() => choose(value)}
          className={`grid size-8 place-items-center rounded-full ${
            theme === value ? "bg-solid text-on-solid" : "text-body hover:text-ink"
          }`}
        >
          <Icon size={16} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
