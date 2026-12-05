import { Sprout } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import api, { errorMessage } from "../api";
import { Alert, Button, Card, ConfidenceBar, Input, PageHeader } from "../components/UI";
import { useI18n } from "../i18n";
import { percent } from "../utils";

// Labels and hints (with units) are in farmer.crop.fields.<key>
const FIELDS = [
  { key: "N", min: 0, max: 200 },
  { key: "P", min: 0, max: 200 },
  { key: "K", min: 0, max: 250 },
  { key: "temperature", min: -10, max: 60 },
  { key: "humidity", min: 0, max: 100 },
  { key: "ph", min: 0, max: 14 },
  { key: "rainfall", min: 0, max: 500 },
];

const EXAMPLE = { N: 90, P: 42, K: 43, temperature: 21, humidity: 82, ph: 6.5, rainfall: 203 };
const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.key, ""]));

export default function CropRecommendation() {
  const { t } = useI18n();
  const resultRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // The result shows above the form, so bring it into view on a small screen
  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [result]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const body = Object.fromEntries(
        FIELDS.map((f) => [f.key, Number(values[f.key])])
      );
      const { data } = await api.post("/predict/crop", body);
      setResult(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("farmer.crop.title")} subtitle={t("farmer.crop.subtitle")} />

      {result && (
        <section
          ref={resultRef}
          aria-live="polite"
          className="scroll-mt-4 rounded-lg border border-accent/30 bg-accent-soft p-4 sm:p-6"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-medium text-accent-strong">
                <Sprout size={16} aria-hidden="true" />
                {t("farmer.crop.resultLead")}
              </p>
              <p className="mt-1 text-4xl font-semibold capitalize tracking-tight text-ink sm:text-5xl">
                {result.recommended_crop}
              </p>
              <div className="mt-4 max-w-sm">
                <ConfidenceBar value={result.confidence} />
              </div>
            </div>
            {result.alternatives.length > 0 && (
              <div>
                <p className="text-sm font-medium text-ink">{t("farmer.crop.alternatives")}</p>
                <ul className="mt-2 divide-y divide-accent/15 text-sm">
                  {result.alternatives.map((a) => (
                    <li key={a.crop} className="flex justify-between gap-3 py-1.5">
                      <span className="capitalize text-body">{a.crop}</span>
                      <span className="tabular-nums text-muted">{percent(a.confidence)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      <Card
        title={t("farmer.crop.formTitle")}
        action={
          <Button variant="quiet" size="sm" className="min-h-9" onClick={() => setValues(EXAMPLE)}>
            {t("farmer.crop.fillExample")}
          </Button>
        }
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-x-3 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {FIELDS.map((f) => (
              <Input
                key={f.key}
                label={t(`farmer.crop.fields.${f.key}.label`)}
                hint={t(`farmer.crop.fields.${f.key}.hint`)}
                type="number"
                step="any"
                min={f.min}
                max={f.max}
                required
                value={values[f.key]}
                onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              />
            ))}
          </div>
          <Alert>{error}</Alert>
          <Button type="submit" icon={Sprout} busy={busy}>
            {busy ? t("farmer.crop.analysing") : t("farmer.crop.submit")}
          </Button>
        </form>
      </Card>
    </div>
  );
}
