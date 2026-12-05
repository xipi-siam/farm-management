import { useCallback, useEffect, useState } from "react";
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import api, { errorMessage } from "../api";
import { useFieldOptions } from "../hooks";
import { Alert, Button, Card, Input } from "../components/UI";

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

function SummaryChart({ data, dataKey, title, color }) {
  return (
    <Card title={title}>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="season" />
            <YAxis />
            <Tooltip />
            <Bar dataKey={dataKey} fill={color} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export default function ManagerProduction() {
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
    if (!window.confirm("Delete this record?")) return;
    setError("");
    try {
      await api.delete(`/production/${id}`);
      loadRecords();
      loadSummary();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (options === null) return <p className="text-gray-500">Loading...</p>;

  const fieldLabel = options.find((o) => String(o.id) === fieldId)?.label || "field";
  const chartData = (summary || []).map((s) => ({
    season: s.season,
    yield: s.total_yield,
    cost: s.total_cost,
  }));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Production Records</h2>
      <Alert>{loadError}</Alert>

      {chartData.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <SummaryChart data={chartData} dataKey="yield" title="Total yield by season (kg)" color="#15803d" />
          <SummaryChart data={chartData} dataKey="cost" title="Total cost by season" color="#d97706" />
        </div>
      )}

      {options.length === 0 ? (
        <p className="text-gray-500">There are no fields yet.</p>
      ) : (
        <>
          <Card>
            <label className="block max-w-md">
              <span className="mb-1 block text-sm font-medium">Field</span>
              <select value={fieldId} onChange={chooseField}
                className="w-full rounded border bg-white px-3 py-2">
                {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </label>
          </Card>

          <Card title="Add a record">
            <form onSubmit={add} className="grid gap-3 sm:grid-cols-4 sm:items-end">
              <Input label="Season" required minLength={2} placeholder="Kharif 2026" value={form.season}
                onChange={(e) => setForm({ ...form, season: e.target.value })} />
              <Input label="Yield (kg)" type="number" step="any" min="0" required value={form.yield_amount}
                onChange={(e) => setForm({ ...form, yield_amount: e.target.value })} />
              <Input label="Cost" type="number" step="any" min="0" required value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })} />
              <Button type="submit" busy={busy}>{busy ? "Adding..." : "Add record"}</Button>
            </form>
          </Card>

          <Alert>{error}</Alert>

          <Card
            title="Records for this field"
            action={
              records && records.length > 0 && (
                <Button variant="ghost" onClick={() => downloadCsv(records, fieldLabel)}>
                  Download CSV
                </Button>
              )
            }
          >
            {records === null ? (
              <p className="text-sm text-gray-500">Loading...</p>
            ) : records.length === 0 ? (
              <p className="text-sm text-gray-500">No records yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b text-gray-500">
                    <tr>
                      <th className="py-2 pr-4">Season</th>
                      <th className="pr-4">Yield (kg)</th>
                      <th className="pr-4">Cost</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {records.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2 pr-4">{r.season}</td>
                        <td className="pr-4">{r.yield_amount}</td>
                        <td className="pr-4">{r.cost}</td>
                        <td className="text-right">
                          <Button variant="danger" onClick={() => remove(r.id)}>Delete</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}