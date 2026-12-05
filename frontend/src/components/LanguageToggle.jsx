import { useI18n } from "../i18n";

const OPTIONS = [
  { value: "en", label: "EN", name: "English" },
  { value: "bn", label: "বাং", name: "বাংলা" },
];

export default function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t("nav.language")} className="inline-flex rounded-full bg-surface p-1">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          lang={option.value}
          title={option.name}
          aria-pressed={lang === option.value}
          onClick={() => setLang(option.value)}
          className={`min-h-8 min-w-11 rounded-full px-2.5 text-sm font-medium ${
            lang === option.value ? "bg-solid text-on-solid" : "text-body hover:text-ink"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
