import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { setLocale } from "../utils";
import admin from "./admin";
import common from "./common";
import disease from "./disease";
import farmer from "./farmer";
import manager from "./manager";
import officer from "./officer";
import worker from "./worker";

// common.js holds the top-level keys (actions, nav, status, ...).
// Every other file is its own namespace: t("manager.tasks.title").
function build(lang) {
  return {
    ...common[lang],
    admin: admin[lang],
    disease: disease[lang],
    farmer: farmer[lang],
    manager: manager[lang],
    officer: officer[lang],
    worker: worker[lang],
  };
}

const DICTS = { en: build("en"), bn: build("bn") };
const LOCALES = { en: "en-GB", bn: "bn-BD" };

function lookup(lang, key) {
  return key.split(".").reduce((node, part) => node?.[part], DICTS[lang]);
}

function savedLang() {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "en" || saved === "bn") return saved;
  } catch {
    // Storage can be blocked; fall through to the default
  }
  return "en";
}

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const initial = savedLang();
    setLocale(LOCALES[initial]);
    return initial;
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLocale(LOCALES[next]);
    setLangState(next);
    try {
      localStorage.setItem("lang", next);
    } catch {
      // Not saved, the choice still applies for this visit
    }
  }, []);

  const value = useMemo(() => {
    const numberFormat = new Intl.NumberFormat(LOCALES[lang], { maximumFractionDigits: 2 });

    // Numbers placed inside a sentence are often ids ("field #1204"), so no separators there
    const plainFormat = new Intl.NumberFormat(LOCALES[lang], { useGrouping: false, maximumFractionDigits: 2 });

    // t("farmer.welcome", { name: "Rahim" }) fills "{name}" in the text.
    // A key missing in Bangla falls back to English, then to the key itself.
    function t(key, vars) {
      let text = lookup(lang, key) ?? lookup("en", key) ?? key;
      if (typeof text !== "string") return key;
      if (vars) {
        for (const [name, val] of Object.entries(vars)) {
          text = text.replaceAll(`{${name}}`, typeof val === "number" ? plainFormat.format(val) : val);
        }
      }
      return text;
    }

    // Numbers in the reader's own digits: 12 or ১২
    const num = (n) => (n === null || n === undefined || n === "" ? "" : numberFormat.format(n));

    return { lang, setLang, t, num };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
