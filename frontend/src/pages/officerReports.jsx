import { useCallback, useEffect, useState } from "react";
import api, { API_URL, errorMessage } from "../api";
import { Alert, Button, Card, ConfidenceBar, StatusBadge } from "../components/UI";
import { formatDateTime, prettyDisease } from "../utils";

const TABS = ["pending", "reviewed", "resolved", "all"];

function ReportCard({ report, onSaved }) {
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

  return (
    <Card>
      <div className="flex flex-col gap-4 sm:flex-row">
        <a href={`${API_URL}/uploads/${report.image_path}`} target="_blank" rel="noreferrer">
          <img
            src={`${API_URL}/uploads/${report.image_path}`}
            alt="Leaf"
            className="h-40 w-40 rounded object-cover"
          />
        </a>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">{prettyDisease(report.predicted_disease)}</p>
              <p className="text-xs text-gray-400">
                Report #{report.id} - field #{report.field_id} - {formatDateTime(report.created_at)}
              </p>
            </div>
            <StatusBadge status={report.status} />
          </div>

          {report.confidence !== null && (
            <div className="max-w-xs">
              <ConfidenceBar value={report.confidence} />
              <p className="text-xs text-gray-400">Automatic prediction. Please confirm or correct it.</p>
            </div>
          )}

          <form onSubmit={submit} className="space-y-2">
            <label className="block text-sm font-medium">Your recommendation</label>
            <textarea
              required
              minLength={3}
              maxLength={2000}
              rows={3}
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              placeholder="Diagnosis, treatment, and what the farmer should do next"
              className="w-full rounded border px-3 py-2 text-sm focus:border-green-600 focus:outline-none"
            />
            <Alert>{error}</Alert>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded border bg-white px-3 py-2 text-sm"
              >
                <option value="reviewed">Mark as reviewed</option>
                <option value="resolved">Mark as resolved</option>
              </select>
              <Button type="submit" busy={busy}>
                {busy ? "Saving..." : report.officer_id ? "Update review" : "Send review"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Card>
  );
}

export default function OfficerReports() {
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
      <h2 className="text-2xl font-semibold">Disease Reports</h2>

      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => changeTab(t)}
            className={`rounded px-4 py-2 text-sm capitalize ${
              tab === t ? "bg-green-700 text-white" : "border bg-white hover:bg-gray-100"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <Alert>{error}</Alert>

      {reports === null ? (
        !error && <p className="text-gray-500">Loading...</p>
      ) : reports.length === 0 ? (
        <p className="text-gray-500">No {tab === "all" ? "" : tab} reports.</p>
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