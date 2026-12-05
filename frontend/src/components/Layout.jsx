import { LogOut } from "lucide-react";
import { useRef } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useI18n } from "../i18n";
import { useSlidingPill } from "../motion";
import { NAV } from "../roles";
import Brand from "./Brand";
import LanguageToggle from "./LanguageToggle";
import ThemeToggle from "./ThemeToggle";

const ROUND_BUTTON = "grid size-10 shrink-0 place-items-center rounded-full";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const links = NAV[user.role];

  // The dark highlight slides between links instead of jumping
  const topList = useRef(null);
  const topPill = useRef(null);
  const railList = useRef(null);
  const railPill = useRef(null);
  const pillKey = `${pathname}|${lang}|${user.role}`;
  useSlidingPill(topList, topPill, pillKey);
  useSlidingPill(railList, railPill, pillKey);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const initial = user.name.trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-screen md:p-3">
      <div className="min-h-screen bg-canvas md:min-h-[calc(100vh-1.5rem)] md:rounded-[2rem]">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 bg-canvas/90 px-4 py-3 backdrop-blur md:rounded-t-[2rem] md:px-5 md:py-4">
          <span className="inline-flex min-h-12 items-center rounded-full bg-surface pl-3 pr-5">
            <Brand />
          </span>

          {/* Page names: wide screens. Narrower screens use the icon rail. */}
          <nav aria-label={t("nav.main")} className="hidden rounded-full bg-surface p-1 xl:block">
            <ul ref={topList} className="relative flex gap-0.5">
              <li ref={topPill} aria-hidden="true" className="invisible absolute left-0 top-0 rounded-full bg-solid" />
              {links.map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end
                    className={({ isActive }) =>
                      `relative flex min-h-10 items-center whitespace-nowrap rounded-full px-4 text-sm transition-colors duration-300 ${
                        isActive ? "text-on-solid" : "text-body hover:bg-canvas hover:text-ink"
                      }`
                    }
                  >
                    {t(`nav.${label}`)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
            <div className="hidden min-h-12 items-center gap-2.5 rounded-full bg-surface py-1 pl-1.5 pr-5 lg:flex">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-solid text-sm font-semibold text-white" aria-hidden="true">
                {initial}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block max-w-40 truncate text-sm font-medium text-ink">{user.name}</span>
                <span className="block max-w-40 truncate text-xs text-muted">{t(`roles.${user.role}`)}</span>
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label={t("nav.logout")}
              className={`${ROUND_BUTTON} bg-surface text-body hover:text-ink md:hidden`}
            >
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="md:flex">
          {/* Icon rail: tablets and up */}
          <aside className="sticky top-24 hidden h-[calc(100vh-8.5rem)] shrink-0 flex-col items-center justify-between pl-5 md:flex">
            <nav aria-label={t("nav.main")} className="rounded-full bg-surface p-1.5 xl:mt-16">
              <ul ref={railList} className="relative flex flex-col gap-1.5">
                <li ref={railPill} aria-hidden="true" className="invisible absolute left-0 top-0 rounded-full bg-solid" />
                {links.map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end
                      title={t(`nav.${label}`)}
                      aria-label={t(`nav.${label}`)}
                      className={({ isActive }) =>
                        `${ROUND_BUTTON} relative transition-colors duration-300 ${isActive ? "text-on-solid" : "text-body hover:bg-canvas hover:text-ink"}`
                      }
                    >
                      <Icon size={18} aria-hidden="true" />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="rounded-full bg-surface p-1.5">
              <button
                type="button"
                onClick={handleLogout}
                title={t("nav.logout")}
                aria-label={t("nav.logout")}
                className={`${ROUND_BUTTON} text-body hover:bg-canvas hover:text-ink`}
              >
                <LogOut size={18} aria-hidden="true" />
              </button>
            </div>
          </aside>

          <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 pb-28 pt-2 md:px-5 md:pb-8">{children}</main>
        </div>
      </div>

      {/* Tab bar: phones, where most field work happens */}
      <nav
        aria-label={t("nav.main")}
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid" style={{ gridTemplateColumns: `repeat(${links.length}, minmax(0, 1fr))` }}>
          {links.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  `flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] leading-tight ${
                    isActive ? "font-medium text-accent-strong" : "text-muted"
                  }`
                }
              >
                <Icon size={20} aria-hidden="true" />
                <span className="max-w-full truncate">{t(`nav.${label}`)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
