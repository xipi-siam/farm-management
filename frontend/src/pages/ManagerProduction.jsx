import { Download, MapPin, Plus, Wheat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import BarCard from "../components/BarCard";
import { useFieldOptions } from "../hooks";
import {
  Alert, Button, Card, Empty, Input, Loading, PageHeader, Select, Table, Td, Th,
} from "../components/UI";
import { useI18n } from "../i18n";

function downloadCsv(records, fieldLabel) {
  const rows = [
    ["id", "season", "yield_kg", "cost"],
    ...records.map((r) => [r.id, r.season, r.yield_amount, r.cost]),
  ];
  const csv = rows
    .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `production-${fieldLabel.replace(/[^a-z0-9]+/gi, "-")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ManagerProduction() {
  const { t, num } = useI18n();
  const { options, error: loadError } = useFieldOptions();
  const [summary, setSummary] = useState(null);
  const [fieldId, setFieldId] = useState("");
  const [records, setRecords] = useState(null);
  const [form, setForm] = useState({ season: "", yield_amount: "", cost: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (options && options.length > 0 && !fieldId) setFieldId(String(options[0].id));
  }, [options, fieldId]);

  const loadSummary = useCallback(async () => {
    try {
      const { data } = await api.get("/production/summary");
      setSummary(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  const loadRecords = useCallback(async () => {
    if (!fieldId) return;
    try {
      const { data } = await api.get(`/fields/${fieldId}/production`);
      setRecords(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [fieldId]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  function chooseField(e) {
    setRecords(null);
    setError("");
    setFieldId(e.target.value);
  }

  async function add(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post(`/fields/${fieldId}/production`, {
        season: form.season,
        yield_amount: Number(form.yield_amount),
        cost: Number(form.cost),
      });
      setForm({ season: "", yield_amount: "", cost: "" });
      loadRecords();
      loadSummary();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm(t("manager.production.confirmDelete"))) return;
    setError("");
    try {
      await api.delete(`/production/${id}`);
      loadRecords();
      loadSummary();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (options === null) return <Loading />;

  const fieldLabel = options.find((o) => String(o.id) === fieldId)?.label || "field";
  const chartData = (summary || []).map((s) => ({
    name: s.season,
    yield: s.total_yield,
    cost: s.total_cost,
  }));

  return (
    <div className="space-y-6">
      <PageHeader title={t("manager.production.title")} subtitle={t("manager.production.subtitle")} />
      <Alert>{loadError}</Alert>

      {chartData.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <BarCard title={t("manager.production.yieldChart")} data={chartData} dataKey="yield" counts={false} />
          <BarCard title={t("manager.production.costChart")} data={chartData} dataKey="cost" color="var(--color-warn)" counts={false} />
        </div>
      )}

      {options.length === 0 ? (
        <Card>
          <Empty icon={MapPin} title={t("manager.production.noFields")} hint={t("manager.production.noFieldsHint")} />
        </Card>
      ) : (
        <>
          <Card>
            <div className="max-w-md">
              <Select label={t("manager.field")} value={fieldId} onChange={chooseField}>
                {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </Select>
            </div>
          </Card>

          <Card title={t("manager.production.addTitle")}>
            <form onSubmit={add} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
              <Input label={t("manager.production.season")} required minLength={2}
                placeholder={t("manager.production.seasonPlaceholder")} value={form.season}
                onChange={(e) => setForm({ ...form, season: e.target.value })} />
              <Input label={t("manager.production.yield")} type="number" step="any" min="0" required value={form.yield_amount}
                onChange={(e) => setForm({ ...form, yield_amount: e.target.value })} />
              <Input label={t("manager.production.cost")} type="number" step="any" min="0" required value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })} />
              <Button type="submit" icon={Plus} busy={busy} className="self-end justify-self-start">
                {busy ? t("manager.production.adding") : t("manager.production.add")}
              </Button>
            </form>
          </Card>

          <Alert>{error}</Alert>

          <Card
            flush
            title={t("manager.production.listTitle")}
            action={
              records && records.length > 0 && (
                <Button variant="ghost" size="sm" className="min-h-9" icon={Download} onClick={() => downloadCsv(records, fieldLabel)}>
                  {t("actions.exportCsv")}
                </Button>
              )
            }
          >
            {records === null ? (
              <Loading />
            ) : records.length === 0 ? (
              <Empty icon={Wheat} title={t("manager.production.empty")} hint={t("manager.production.emptyHint")} />
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>{t("manager.production.season")}</Th>
                    <Th right>{t("manager.production.yield")}</Th>
                    <Th right>{t("manager.production.cost")}</Th>
                    <Th />
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id}>
                      <Td className="whitespace-nowrap font-medium text-ink">{r.season}</Td>
                      <Td right className="tabular-nums">{num(r.yield_amount)}</Td>
                      <Td right className="tabular-nums">{num(r.cost)}</Td>
                      <Td right>
                        <Button variant="danger" size="sm" className="min-h-9" onClick={() => remove(r.id)}>
                          {t("actions.delete")}
                        </Button>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
