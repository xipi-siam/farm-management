import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { Alert, Button, Card, Input } from "../components/UI";
import { formatDateTime } from "../utils";

const STATUSES = [
  { value: "available", label: "Available" },
  { value: "in_use", label: "In use" },
  { value: "maintenance", label: "Needs maintenance" },
];

export default function ManagerEquipment() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState({ name: "", status: "available" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/equipment");
      setItems(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function add(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/equipment", form);
      setForm({ name: "", status: "available" });
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(id, status) {
    setError("");
    try {
      await api.put(`/equipment/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this equipment?")) return;
    setError("");
    try {
      await api.delete(`/equipment/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Equipment</h2>

      <Card title="Add equipment">
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-3 sm:items-end">
          <Input label="Name" required minLength={2} maxLength={100} value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Status</span>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded border bg-white px-3 py-2">
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <Button type="submit" busy={busy}>{busy ? "Adding..." : "Add equipment"}</Button>
        </form>
      </Card>

      <Alert>{error}</Alert>

      <Card>
        {items === null ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-500">No equipment yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-gray-500">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="pr-4">Status</th>
                  <th className="pr-4">Last used</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 pr-4 font-medium">{item.name}</td>
                    <td className="pr-4">
                      <select value={item.status} onChange={(e) => changeStatus(item.id, e.target.value)}
                        className="rounded border bg-white px-2 py-1">
                        {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="pr-4 text-gray-500">
                      {item.last_used ? formatDateTime(item.last_used) : "-"}
                    </td>
                    <td className="text-right">
                      <Button variant="danger" onClick={() => remove(item.id)}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}