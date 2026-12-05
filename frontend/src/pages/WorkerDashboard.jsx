import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import NotificationsCard from "../components/NotificationsCard";
import { Alert, Button, Card, StatCard, StatusBadge } from "../components/UI";
import { formatDate, todayISO } from "../utils";

export default function WorkerDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/tasks/my");
      setTasks(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id, status) {
    setError("");
    try {
      await api.put(`/tasks/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (tasks === null) {
    return error ? <Alert>{error}</Alert> : <p className="text-gray-500">Loading...</p>;
  }

  const today = todayISO();
  const count = (s) => tasks.filter((t) => t.status === s).length;
  const open = tasks.filter((t) => t.status !== "done");
  const done = tasks.filter((t) => t.status === "done");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Hello, {user.name}</h2>
        <p className="text-gray-500">Your tasks for the farm.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="To do" value={count("pending")} tone="amber" />
        <StatCard label="In progress" value={count("in_progress")} tone="blue" />
        <StatCard label="Done" value={count("done")} />
      </div>

      <Alert>{error}</Alert>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Open tasks">
          {open.length === 0 ? (
            <p className="text-sm text-gray-500">No open tasks. Well done!</p>
          ) : (
            <ul className="divide-y">
              {open.map((t) => {
                const overdue = t.due_date < today;
                return (
                  <li key={t.id} className="space-y-2 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium">{t.description}</p>
                      <StatusBadge status={t.status} />
                    </div>
                    <p className={`text-xs ${overdue ? "font-medium text-red-600" : "text-gray-500"}`}>
                      Field #{t.field_id} - due {formatDate(t.due_date)}
                      {overdue && " (overdue)"}
                    </p>
                    <div className="flex gap-2">
                      {t.status === "pending" && (
                        <Button variant="ghost" onClick={() => setStatus(t.id, "in_progress")}>
                          Start
                        </Button>
                      )}
                      <Button onClick={() => setStatus(t.id, "done")}>Mark done</Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <NotificationsCard />
          {done.length > 0 && (
            <Card title="Completed">
              <ul className="divide-y text-sm text-gray-600">
                {done.slice(0, 5).map((t) => (
                  <li key={t.id} className="py-2">
                    {t.description}
                    <span className="ml-2 text-xs text-gray-400">due {formatDate(t.due_date)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}