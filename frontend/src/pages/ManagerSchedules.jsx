import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useFieldOptions } from "../hooks";
import { Alert, Button, Card, Input, StatusBadge } from "../components/UI";
import { formatDate } from "../utils";

export default function ManagerSchedules() {
  const { options, error: loadError } = useFieldOptions();
  const [fieldId, setFieldId] = useState("");
  const [schedules, setSchedules] = useState(null);
  const [form, setForm] = useState({ type: "irrigation", date: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Select the first field once the list is loaded
  useEffect(() => {
    if (options && options.length > 0 && !fieldId) setFieldId(String(options[0].id));
  }, [options, fieldId]);

  const load = useCallback(async () => {
    if (!fieldId) return;
    try {
      const { data } = await api.get(`/fields/${fieldId}/schedules`);
      setSchedules(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [fieldId]);

  useEffect(() => {
    load();
  }, [load]);

  function chooseField(e) {
    setSchedules(null);
    setError("");
    setFieldId(e.target.value);
  }

  async function add(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post(`/fields/${fieldId}/schedules`, form);
      setForm({ ...form, date: "" });
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id, status) {
    setError("");
    try {
      await api.put(`/schedules/${id}`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this schedule?")) return;
    setError("");
    try {
      await api.delete(`/schedules/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (options === null) return <p className="text-gray-500">Loading...</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Irrigation and Fertilizer Schedules</h2>
      <Alert>{loadError}</Alert>

      {options.length === 0 ? (
        <p className="text-gray-500">There are no fields yet. A farmer needs to add a farm and a field first.</p>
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

          <Card title="Add a schedule">
            <form onSubmit={add} className="grid gap-3 sm:grid-cols-3 sm:items-end">
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Type</span>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full rounded border bg-white px-3 py-2">
                  <option value="irrigation">Irrigation</option>
                  <option value="fertilizer">Fertilizer</option>
                </select>
              </label>
              <Input label="Date" type="date" required value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <Button type="submit" busy={busy}>{busy ? "Adding..." : "Add schedule"}</Button>
            </form>
          </Card>

          <Alert>{error}</Alert>

          <Card title="Schedules for this field">
            {schedules === null ? (
              <p className="text-sm text-gray-500">Loading...</p>
            ) : schedules.length === 0 ? (
              <p className="text-sm text-gray-500">No schedules yet.</p>
            ) : (
              <ul className="divide-y text-sm">
                {schedules.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <div className="flex items-center gap-3">
                      <span className="w-24 font-medium capitalize">{s.type}</span>
                      <span className="text-gray-600">{formatDate(s.date)}</span>
                      <StatusBadge status={s.status} />
                    </div>
                    <div className="flex gap-2">
                      {s.status === "pending" && (
                        <>
                          <Button variant="ghost" onClick={() => setStatus(s.id, "done")}>Done</Button>
                          <Button variant="ghost" onClick={() => setStatus(s.id, "skipped")}>Skip</Button>
                        </>
                      )}
                      <Button variant="danger" onClick={() => remove(s.id)}>Delete</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}