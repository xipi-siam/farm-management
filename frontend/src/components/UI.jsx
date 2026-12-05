export function Card({ title, action, children, className = "" }) {
  return (
    <section className={`rounded-lg border bg-white p-5 shadow-sm ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, tone = "green" }) {
  const tones = {
    green: "text-green-700",
    amber: "text-amber-600",
    blue: "text-blue-600",
    red: "text-red-600",
  };
  return (
    <div className="rounded-lg border bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${tones[tone]}`}>{value}</p>
    </div>
  );
}

export function Alert({ kind = "error", children }) {
  if (!children) return null;
  const styles = {
    error: "bg-red-50 text-red-700 border-red-200",
    success: "bg-green-50 text-green-700 border-green-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
  };
  return (
    <p className={`rounded border p-3 text-sm ${styles[kind]}`}>{children}</p>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    pending: "bg-amber-100 text-amber-800",
    reviewed: "bg-blue-100 text-blue-800",
    resolved: "bg-green-100 text-green-800",
    done: "bg-green-100 text-green-800",
    in_progress: "bg-blue-100 text-blue-800",
  };
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${styles[status] || "bg-gray-100 text-gray-700"}`}>
      {status.replace("_", " ")}
    </span>
  );
}

export function ConfidenceBar({ value }) {
  const pct = Math.round(value * 100);
  const color = pct >= 80 ? "bg-green-600" : pct >= 60 ? "bg-amber-500" : "bg-red-500";
  return (
    <div>
      <div className="h-3 w-full overflow-hidden rounded bg-gray-200">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-sm text-gray-600">Confidence: {pct}%</p>
    </div>
  );
}

export function Input({ label, hint, ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input
        {...props}
        className="w-full rounded border px-3 py-2 focus:border-green-600 focus:outline-none"
      />
      {hint && <span className="mt-0.5 block text-xs text-gray-500">{hint}</span>}
    </label>
  );
}

export function Button({ busy, children, variant = "primary", ...props }) {
  const styles = {
    primary: "bg-green-700 text-white hover:bg-green-800",
    ghost: "border text-gray-700 hover:bg-gray-100",
    danger: "text-red-600 hover:bg-red-50",
  };
  return (
    <button
      {...props}
      disabled={busy || props.disabled}
      className={`rounded px-4 py-2 text-sm font-medium disabled:opacity-60 ${styles[variant]}`}
    >
      {children}
    </button>
  );
}