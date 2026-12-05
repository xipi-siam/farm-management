import { ClipboardList, ScanSearch, Sprout, Tractor } from "lucide-react";
import { useI18n } from "../i18n";
import { useReveal } from "../motion";
import Brand from "./Brand";
import LanguageToggle from "./LanguageToggle";
import ThemeToggle from "./ThemeToggle";

const POINTS = [
  { key: "fields", icon: Tractor },
  { key: "crop", icon: Sprout },
  { key: "disease", icon: ScanSearch },
  { key: "team", icon: ClipboardList },
];

// Shared frame for the login and register pages.
export default function AuthShell({ title, lead, children, footer }) {
  const { t } = useI18n();
  const form = useReveal();
  const pitch = useReveal({ y: 28, duration: 0.8 });
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-h-screen flex-col px-5 py-5 sm:px-10">
        <div className="flex items-center justify-between">
          <Brand />
          <div className="flex items-center gap-2 rounded-full bg-canvas p-1">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center">
          <div ref={form} className="mx-auto w-full max-w-sm py-10">
            <h1 className="text-3xl font-semibold tracking-tight text-ink">{title}</h1>
            <p className="mt-1.5 text-muted">{lead}</p>
            <div className="mt-7">{children}</div>
            <p className="mt-6 text-sm text-muted">{footer}</p>
          </div>
        </div>
      </div>

      <aside className="m-3 hidden rounded-[2rem] bg-canvas lg:flex lg:items-center">
        <div ref={pitch} className="mx-auto w-full max-w-md px-10">
          <p className="text-2xl font-semibold leading-snug tracking-tight text-ink">{t("auth.pitchTitle")}</p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {POINTS.map(({ key, icon: Icon }) => (
              <li key={key} className="flex items-center gap-3 py-3.5 text-body">
                <span className="grid size-9 shrink-0 place-items-center rounded-md border border-line bg-surface text-accent">
                  <Icon size={18} aria-hidden="true" />
                </span>
                {t(`auth.pitchPoints.${key}`)}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
