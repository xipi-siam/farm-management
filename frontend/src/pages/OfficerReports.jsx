import { ClipboardCheck, Send } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { API_URL, errorMessage } from "../api";
import {
  Alert, Button, Card, ConfidenceBar, Empty, Loading, PageHeader, Select, StatusBadge, Tabs, Textarea,
} from "../components/UI";
import { useI18n } from "../i18n";
import { formatDateTime, prettyDisease } from "../utils";

const TABS = ["pending", "reviewed", "resolved", "all"];

function ReportCard({ report, onSaved }) {
  const { t } = useI18n();
  const [recommendation, setRecommendation] = useState(report.officer_recommendation || "");
  const [status, setStatus] = useState(report.status === "resolved" ? "resolved" : "reviewed");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.put(`/disease-reports/${report.id}/review`, { recommendation, status });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const photo = `${API_URL}/uploads/${report.image_path}`;

  return (
    <Card flush>
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <h2 className="font-semibold text-ink">
            {report.predicted_disease ? prettyDisease(report.predicted_disease) : t("status.notAnalysed")}
          </h2>
          <p className="text-xs text-muted">
            {t("officer.reports.meta", {
              id: report.id,
              field: report.field_id,
              date: formatDateTime(report.created_at),
            })}
          </p>
        </div>
        <StatusBadge status={report.status} />
      </div>

      <div className="grid gap-5 p-4 sm:grid-cols-[13rem_1fr] sm:p-5">
        <div className="space-y-3">
          <a
            href={photo}
            target="_blank"
            rel="noreferrer"
            title={t("officer.reports.openPhoto")}
            className="block overflow-hidden rounded-md border border-line bg-sunken"
          >
            <img
              src={photo}
              alt={t("officer.reports.leafAlt", { id: report.id })}
              className="aspect-[4/3] w-full object-cover sm:aspect-square"
            />
          </a>

          {report.confidence !== null && (
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">{t("officer.reports.prediction")}</p>
              <ConfidenceBar value={report.confidence} />
              <p className="mt-1 text-xs text-muted">{t("officer.reports.predictionHint")}</p>
            </div>
          )}
        </div>

        <form onSubmit={submit} className="min-w-0 space-y-3">
          <Textarea
            label={t("officer.reports.recommendation")}
            required
            minLength={3}
            maxLength={2000}
            rows={5}
            value={recommendation}
            onChange={(e) => setRecommendation(e.target.value)}
            placeholder={t("officer.reports.recommendationPlaceholder")}
          />
          <Alert>{error}</Alert>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="sm:w-60">
              <Select label={t("officer.reports.setStatus")} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="reviewed">{t("officer.reports.markReviewed")}</option>
                <option value="resolved">{t("officer.reports.markResolved")}</option>
              </Select>
            </div>
            <Button type="submit" busy={busy} icon={Send}>
              {busy
                ? t("state.saving")
                : report.officer_id
                  ? t("officer.reports.update")
                  : t("officer.reports.send")}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}

export default function OfficerReports() {
  const { t } = useI18n();
  const [tab, setTab] = useState("pending");
  const [reports, setReports] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const params = tab === "all" ? {} : { status: tab };
      const { data } = await api.get("/disease-reports", { params });
      setReports(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  function changeTab(next) {
    setReports(null);
    setError("");
    setTab(next);
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("officer.reports.title")} subtitle={t("officer.reports.subtitle")} />

      <Tabs
        tabs={TABS.map((value) => ({ value, label: t(`officer.reports.tabs.${value}`) }))}
        value={tab}
        onChange={changeTab}
      />

      <Alert>{error}</Alert>

      {reports === null ? (
        !error && <Loading />
      ) : reports.length === 0 ? (
        <Card>
          <Empty
            icon={ClipboardCheck}
            title={t(`officer.reports.empty.${tab}`)}
            hint={t(`officer.reports.emptyHint.${tab}`)}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <ReportCard key={r.id} report={r} onSaved={load} />
          ))}
        </div>
      )}
    </div>
  );
}
