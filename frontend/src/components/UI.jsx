import { useI18n } from "../i18n";
import { useGrow, useReveal } from "../motion";
import { percent } from "../utils";

const cx = (...parts) => parts.filter(Boolean).join(" ");

/* ---------- Page structure ---------- */

export function PageHeader({ title, subtitle, action }) {
  const ref = useReveal({ y: 10 });
  return (
    <div ref={ref} className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-[70ch] text-muted">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}

// "flush" removes the inner padding, for a table or list that runs edge to edge.
export function Card({ title, action, children, className = "", flush = false }) {
  const ref = useReveal();
  return (
    <section ref={ref} className={cx("overflow-hidden rounded-3xl bg-surface", className)}>
      {(title || action) && (
        <div className="flex min-h-14 items-center justify-between gap-3 px-5 pt-4 pb-2">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          {action}
        </div>
      )}
      <div className={flush ? "pb-2" : title || action ? "px-5 pb-5 pt-2" : "p-5"}>{children}</div>
    </section>
  );
}

// Wrap StatCards in a StatGrid: tiles on one white panel. The first tile is
// the headline number and gets the solid accent colour.
export function StatGrid({ children, className = "grid-cols-2 lg:grid-cols-4" }) {
  const ref = useReveal();
  return (
    <div ref={ref} className={cx("grid gap-2 rounded-3xl bg-surface p-2", className)}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, tone = "green", icon: Icon, hint }) {
  const tones = {
    green: "text-accent",
    amber: "text-warn",
    blue: "text-info",
    red: "text-danger",
    neutral: "text-ink",
  };
  return (
    <div className="group rounded-2xl bg-canvas p-4 first:bg-linear-to-br first:from-accent-solid first:to-accent-solid-strong">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-body group-first:text-white/85">{label}</p>
        {Icon && (
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-body group-first:bg-white/15 group-first:text-white">
            <Icon size={16} aria-hidden="true" />
          </span>
        )}
      </div>
      <p className={cx("mt-3 text-3xl font-semibold tabular-nums tracking-tight group-first:text-white", tones[tone])}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted group-first:text-white/80">{hint}</p>}
    </div>
  );
}

export function Empty({ icon: Icon, title, hint, action }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      {Icon && (
        <span className="mb-3 grid size-11 place-items-center rounded-full bg-canvas text-muted">
          <Icon size={20} aria-hidden="true" />
        </span>
      )}
      <p className="font-medium text-ink">{title}</p>
      {hint && <p className="mt-0.5 max-w-[46ch] text-sm text-muted">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Loading({ className = "" }) {
  const { t } = useI18n();
  return <p className={cx("py-6 text-center text-sm text-muted", className)}>{t("state.loading")}</p>;
}

/* ---------- Feedback ---------- */

export function Alert({ kind = "error", children }) {
  if (!children) return null;
  const styles = {
    error: "border-danger/25 bg-danger-soft text-danger",
    success: "border-accent/25 bg-accent-soft text-accent-strong",
    warning: "border-warn/25 bg-warn-soft text-warn",
    info: "border-info/25 bg-info-soft text-info",
  };
  return (
    <p role={kind === "error" ? "alert" : "status"} className={cx("rounded-xl border px-3.5 py-2.5 text-sm", styles[kind])}>
      {children}
    </p>
  );
}

const BADGE_TONES = {
  pending: "bg-warn-soft text-warn",
  maintenance: "bg-warn-soft text-warn",
  reviewed: "bg-info-soft text-info",
  in_progress: "bg-info-soft text-info",
  in_use: "bg-info-soft text-info",
  resolved: "bg-accent-soft text-accent-strong",
  done: "bg-accent-soft text-accent-strong",
  available: "bg-accent-soft text-accent-strong",
  active: "bg-accent-soft text-accent-strong",
  overdue: "bg-danger-soft text-danger",
  inactive: "bg-sunken text-muted",
};

// Shows a translated status. Pass "label" to override the text.
export function StatusBadge({ status, label }) {
  const { t } = useI18n();
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium",
        BADGE_TONES[status] || "bg-sunken text-body"
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label || t(`status.${status}`)}
    </span>
  );
}

export function ConfidenceBar({ value }) {
  const { t } = useI18n();
  const fill = useGrow({ axis: "scaleX", origin: "0% 50%", delay: 0.15 });
  const pct = Math.round(value * 100);
  const color = pct >= 80 ? "bg-accent" : pct >= 60 ? "bg-warn" : "bg-danger";
  return (
    <div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
        <div ref={fill} className={cx("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-sm text-muted">{t("confidence", { value: percent(value) })}</p>
    </div>
  );
}

/* ---------- Forms ---------- */

const CONTROL =
  "w-full rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-ink placeholder:text-muted/70 " +
  "focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:bg-sunken disabled:text-muted";

function Field({ label, hint, children }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-sm font-medium text-ink">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Input({ label, hint, className = "", ...props }) {
  return (
    <Field label={label} hint={hint}>
      <input {...props} className={cx(CONTROL, className)} />
    </Field>
  );
}

export function Select({ label, hint, className = "", children, ...props }) {
  return (
    <Field label={label} hint={hint}>
      <select {...props} className={cx(CONTROL, "pr-8", className)}>
        {children}
      </select>
    </Field>
  );
}

export function Textarea({ label, hint, className = "", rows = 3, ...props }) {
  return (
    <Field label={label} hint={hint}>
      <textarea rows={rows} {...props} className={cx(CONTROL, className)} />
    </Field>
  );
}

export function Button({ busy, children, variant = "primary", size = "md", icon: Icon, className = "", ...props }) {
  const variants = {
    primary: "bg-solid text-on-solid hover:bg-accent-solid hover:text-white",
    ghost: "bg-canvas text-ink hover:bg-sunken",
    danger: "text-danger hover:bg-danger-soft",
    quiet: "text-body hover:bg-sunken",
  };
  const sizes = {
    sm: "min-h-8 px-3 text-sm",
    md: "min-h-10 px-5 text-sm",
  };
  return (
    <button
      type="button"
      {...props}
      disabled={busy || props.disabled}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-[background-color,color,scale] duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}

// tabs: [{ value, label, count? }]
export function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface p-1">
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cx(
              "flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium",
              active ? "bg-solid text-on-solid" : "text-body hover:bg-canvas hover:text-ink"
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className={cx("rounded-full px-1.5 text-xs tabular-nums", active ? "bg-on-solid/20" : "bg-canvas")}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Tables ---------- */
// <Card flush><Table><thead><tr><Th>…</Th></tr></thead><tbody><tr><Td>…</Td></tr></tbody></Table></Card>

export function Table({ children }) {
  return (
    <div className="overflow-x-auto px-2">
      <table className="w-full text-left text-sm [&_tbody_tr:last-child_td]:border-b-0 [&_tbody_tr:hover]:bg-canvas">
        {children}
      </table>
    </div>
  );
}

export function Th({ children, right = false, className = "" }) {
  return (
    <th
      className={cx(
        "whitespace-nowrap bg-canvas px-4 py-2.5 text-sm font-normal text-muted first:rounded-l-xl last:rounded-r-xl",
        right && "text-right",
        className
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, right = false, className = "", ...props }) {
  return (
    <td {...props} className={cx("border-b border-line px-4 py-3 align-middle", right && "text-right", className)}>
      {children}
    </td>
  );
}

// A plain list with hairlines, for cards on dashboards.
export function List({ children }) {
  return <ul className="divide-y divide-line">{children}</ul>;
}

export function ListItem({ children, className = "" }) {
  return <li className={cx("px-5 py-3 text-sm", className)}>{children}</li>;
}
