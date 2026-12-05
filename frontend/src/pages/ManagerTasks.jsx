import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { labelMap, useFieldOptions } from "../hooks";
import { Alert, Button, Card, Input } from "../components/UI";
import { formatDate, todayISO } from "../utils";

const TABS = ["all", "pending", "in_progress", "done"];

export default function ManagerTasks() {
  const { options: fieldOptions } = useFieldOptions();
  const [workers, setWorkers] = useState([]);
  const [tasks, setTasks] = useState(null);
  const [tab, setTab] = useState("all");
  const [form, setForm] = useState({ assigned_to: "", field_id: "", description: "", due_date: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
    api.get("/users/workers").then((res) => setWorkers(res.data)).catch(() => {});
  }, [load]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const fields = labelMap(fieldOptions);
  const workerNames = Object.fromEntries(workers.map((w) => [w.id, w.name]));
  const today = todayISO();

  async function assign(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await api.post("/tasks", {
        assigned_to: Number(form.assigned_to),
        field_id: Number(form.field_id),
        description: form.description,
        due_date: form.due_date,
      });
      setForm({ ...form, description: "", due_date: "" });
      setSuccess("Task assigned. The worker was notified.");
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
      await api.put(`/tasks/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this task?")) return;
    setError("");
    try {
      await api.delete(`/tasks/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const shown = tasks ? tasks.filter((t) => tab === "all" || t.status === tab) : null;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Tasks</h2>

      <Card title="Assign a task">
        {workers.length === 0 ? (
          <p className="text-sm text-gray-500">
            There are no field workers yet. An administrator needs to give the worker role to a user.
          </p>
        ) : (
          <form onSubmit={assign} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Worker</span>
                <select required value={form.assigned_to} onChange={set("assigned_to")}
                  className="w-full rounded border bg-white px-3 py-2">
                  <option value="">Choose a worker</option>
                  {workers.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-sm font-medium">Field</span>
                <select required value={form.field_id} onChange={set("field_id")}
                  className="w-full rounded border bg-white px-3 py-2">
                  <option value="">Choose a field</option>
                  {(fieldOptions || []).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Input label="What needs to be done?" required minLength={3} maxLength={1000}
                  value={form.description} onChange={set("description")} />
              </div>
              <Input label="Due date" type="date" required value={form.due_date} onChange={set("due_date")} />
            </div>
            <Alert>{error}</Alert>
            <Alert kind="success">{success}</Alert>
            <Button type="submit" busy={busy}>{busy ? "Assigning..." : "Assign task"}</Button>
          </form>
        )}
      </Card>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded px-4 py-2 text-sm capitalize ${
              tab === t ? "bg-green-700 text-white" : "border bg-white hover:bg-gray-100"
            }`}>
            {t.replace("_", " ")}
          </button>
        ))}
      </div>

      {workers.length > 0 && <Alert>{error}</Alert>}

      <Card>
        {shown === null ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : shown.length === 0 ? (
          <p className="text-sm text-gray-500">No tasks here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-gray-500">
                <tr>
                  <th className="py-2 pr-4">Task</th>
                  <th className="pr-4">Worker</th>
                  <th className="pr-4">Field</th>
                  <th className="pr-4">Due</th>
                  <th className="pr-4">Status</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y">
                {shown.map((t) => {
                  const overdue = t.status !== "done" && t.due_date < today;
                  return (
                    <tr key={t.id}>
                      <td className="py-2 pr-4">{t.description}</td>
                      <td className="pr-4">{workerNames[t.assigned_to] || `User #${t.assigned_to}`}</td>
                      <td className="pr-4">{fields[t.field_id] || `Field #${t.field_id}`}</td>
                      <td className={`pr-4 ${overdue ? "font-medium text-red-600" : ""}`}>
                        {formatDate(t.due_date)}{overdue && " (overdue)"}
                      </td>
                      <td className="pr-4">
                        <select value={t.status} onChange={(e) => changeStatus(t.id, e.target.value)}
                          className="rounded border bg-white px-2 py-1">
                          <option value="pending">Pending</option>
                          <option value="in_progress">In progress</option>
                          <option value="done">Done</option>
                        </select>
                      </td>
                      <td className="text-right">
                        <Button variant="danger" onClick={() => remove(t.id)}>Delete</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}