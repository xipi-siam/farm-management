// The language switch sets this, so dates and numbers follow the chosen language.
let locale = "en-GB";

export function setLocale(next) {
  locale = next;
}

// The backend sends UTC times without a "Z", so we add it before parsing.
function parseDate(iso) {
  const hasZone = iso.endsWith("Z") || /[+-]\d\d:\d\d$/.test(iso);
  return new Date(hasZone ? iso : iso + "Z");
}

export function formatDateTime(iso) {
  return parseDate(iso).toLocaleString(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatDate(isoDate) {
  // "2026-12-05" (a plain date from the backend)
  return new Date(isoDate + "T00:00:00").toLocaleDateString(locale, {
    dateStyle: "medium",
  });
}

export const percent = (x) =>
  new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(x);

// "Tomato___Late_blight" becomes "Tomato - Late blight"
export function prettyDisease(raw) {
  if (!raw) return "Not analysed";
  const clean = (s) =>
    s.replace(/_/g, " ").replace("(including sour)", "").replace(/\s+/g, " ").trim();
  const [plant, ...rest] = raw.split("___");
  const condition = clean(rest.join(" "));
  return `${clean(plant)} - ${condition.toLowerCase() === "healthy" ? "Healthy" : condition}`;
}

// Today's date as "YYYY-MM-DD" in the user's own time zone
export function todayISO() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}
