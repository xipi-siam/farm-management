import { useI18n } from "../i18n";

// The mark is a plot of four fields seen from above, one of them planted.
export default function Brand({ className = "" }) {
  const { t } = useI18n();
  return (
    <span className={`inline-flex items-center gap-2 font-semibold text-ink ${className}`}>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1" y="1" width="10" height="10" rx="2.5" className="fill-accent" />
        <rect x="13" y="1" width="10" height="10" rx="2.5" className="fill-line-strong" />
        <rect x="1" y="13" width="10" height="10" rx="2.5" className="fill-line-strong" />
        <rect x="13" y="13" width="10" height="10" rx="2.5" className="fill-accent/45" />
      </svg>
      {t("app.name")}
    </span>
  );
}
