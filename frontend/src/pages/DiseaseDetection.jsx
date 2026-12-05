import { ImageUp, ScanSearch, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import { Alert, Button, Card, ConfidenceBar, Empty, PageHeader, Select } from "../components/UI";
import { useI18n } from "../i18n";
import { percent } from "../utils";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export default function DiseaseDetection() {
  const { user } = useAuth();
  const { t } = useI18n();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [fieldOptions, setFieldOptions] = useState([]);
  const [fieldId, setFieldId] = useState("");
  const [saving, setSaving] = useState(false);
  // Id of the saved report, kept as an id so the message follows the language
  const [saved, setSaved] = useState("");

  // Workers reach this page from "Report a problem"
  const isWorker = user?.role === "worker";

  // Load all of the user's fields so the result can be saved as a report
  useEffect(() => {
    async function loadFields() {
      try {
        const farms = (await api.get("/farms")).data;
        const lists = await Promise.all(
          farms.map((f) => api.get(`/farms/${f.id}/fields`))
        );
        const options = [];
        lists.forEach((res, i) => {
          res.data.forEach((field) =>
            options.push({ id: field.id, label: `${farms[i].name} - ${field.name}` })
          );
        });
        setFieldOptions(options);
        if (options.length > 0) setFieldId(String(options[0].id));
      } catch {
        /* the page still works for analysing without saving */
      }
    }
    loadFields();
  }, []);

  // Free the preview URL when it changes
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function chooseFile(f) {
    setError("");
    setResult(null);
    setSaved("");
    if (!f) return;
    if (!ALLOWED.includes(f.type)) {
      setError(t("disease.wrongType"));
      return;
    }
    if (f.size > MAX_BYTES) {
      setError(t("disease.tooLarge"));
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    chooseFile(e.dataTransfer.files[0]);
  }

  async function analyse() {
    setError("");
    setSaved("");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const { data } = await api.post("/predict/disease", form);
      setResult(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function saveReport() {
    setError("");
    setSaving(true);
    try {
      const form = new FormData();
      form.append("field_id", fieldId);
      form.append("image", file);
      const { data } = await api.post("/disease-reports", form);
      setSaved(data.id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(isWorker ? "disease.titleWorker" : "disease.title")}
        subtitle={t(isWorker ? "disease.subtitleWorker" : "disease.subtitle")}
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card title={t("disease.stepPhoto")}>
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center transition-colors focus:outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20 ${
              dragging ? "border-accent bg-accent-soft" : "border-line-strong bg-canvas hover:border-accent hover:bg-accent-soft/50"
            }`}
          >
            {preview ? (
              <>
                <img src={preview} alt={t("disease.previewAlt")} className="max-h-72 max-w-full rounded-md border border-line object-contain" />
                <p className="mt-3 max-w-full truncate text-sm font-medium text-ink">{file.name}</p>
                <p className="text-sm text-muted">{dragging ? t("disease.dropActive") : t("disease.changePhoto")}</p>
              </>
            ) : (
              <>
                <span className="mb-3 grid size-12 place-items-center rounded-full bg-accent-soft text-accent">
                  <ImageUp size={24} aria-hidden="true" />
                </span>
                <p className="text-base font-medium text-ink">{dragging ? t("disease.dropActive") : t("disease.dropTitle")}</p>
                <p className="mt-0.5 text-sm text-body">{t("disease.dropHint")}</p>
                <p className="mt-2 text-xs text-muted">{t("disease.dropFormats")}</p>
              </>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => chooseFile(e.target.files[0])}
          />

          <div className="mt-4 space-y-3">
            <Alert>{error}</Alert>
            <Button icon={ScanSearch} onClick={analyse} busy={busy} disabled={!file} className="w-full sm:w-auto">
              {busy ? t("disease.analysing") : t("disease.analyse")}
            </Button>
          </div>
        </Card>

        <Card title={t("disease.stepResult")}>
          {!result ? (
            busy ? (
              <p role="status" className="py-8 text-center text-sm text-muted">{t("disease.resultBusy")}</p>
            ) : (
              <Empty icon={ScanSearch} title={t("disease.resultWaiting")} hint={t("disease.resultWaitingHint")} />
            )
          ) : (
            <div className="space-y-5" aria-live="polite">
              <div>
                <p className="text-sm text-muted">{result.plant}</p>
                <p className={`text-3xl font-semibold tracking-tight ${result.is_healthy ? "text-accent-strong" : "text-danger"}`}>
                  {result.condition}
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                    result.is_healthy ? "bg-accent-soft text-accent-strong" : "bg-danger-soft text-danger"
                  }`}
                >
                  {t(result.is_healthy ? "disease.healthy" : "disease.diseased")}
                </span>
              </div>

              <ConfidenceBar value={result.confidence} />

              {result.low_confidence && <Alert kind="warning">{t("disease.lowConfidence")}</Alert>}

              <div className="border-l-2 border-accent pl-3 text-sm">
                <p className="font-medium text-ink">{t("disease.advice")}</p>
                <p className="mt-0.5 text-body">{result.advice}</p>
              </div>

              {result.alternatives.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-ink">{t("disease.alternatives")}</p>
                  <ul className="mt-1 divide-y divide-line text-sm">
                    {result.alternatives.map((a, i) => (
                      <li key={i} className="flex justify-between gap-3 py-1.5">
                        <span className="text-body">{a.plant} - {a.condition}</span>
                        <span className="shrink-0 tabular-nums text-muted">{percent(a.confidence)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t border-line pt-4">
                <h3 className="font-semibold text-ink">
                  {t("disease.stepSend")}{" "}
                  <span className="text-sm font-normal text-muted">({t("state.optional")})</span>
                </h3>
                {fieldOptions.length === 0 ? (
                  <p className="mt-1 text-sm text-muted">{t(isWorker ? "disease.noFieldsWorker" : "disease.noFields")}</p>
                ) : (
                  <>
                    <p className="mt-0.5 text-sm text-muted">{t("disease.sendLead")}</p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                      <Select label={t("disease.field")} value={fieldId} onChange={(e) => setFieldId(e.target.value)}>
                        {fieldOptions.map((o) => (
                          <option key={o.id} value={o.id}>{o.label}</option>
                        ))}
                      </Select>
                      <Button variant="ghost" icon={Send} onClick={saveReport} busy={saving} disabled={Boolean(saved)}>
                        {saving ? t("disease.saving") : t("disease.save")}
                      </Button>
                    </div>
                  </>
                )}
                {saved && <div className="mt-3"><Alert kind="success">{t("disease.saved", { id: saved })}</Alert></div>}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
