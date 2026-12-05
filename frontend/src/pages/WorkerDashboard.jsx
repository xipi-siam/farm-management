import { Check, CircleCheck, ClipboardCheck, ListTodo, Play, Timer } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import NotificationsCard from "../components/NotificationsCard";
import {
  Alert, Button, Card, Empty, List, ListItem, Loading, PageHeader, StatCard, StatGrid, StatusBadge,
} from "../components/UI";
import { useI18n } from "../i18n";
import { formatDate, todayISO } from "../utils";

export default function WorkerDashboard() {
  const { user } = useAuth();
  const { t, num } = useI18n();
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
    return error ? <Alert>{error}</Alert> : <Loading />;
  }

  const today = todayISO();
  const count = (s) => tasks.filter((task) => task.status === s).length;
  const open = tasks.filter((task) => task.status !== "done");
  const done = tasks.filter((task) => task.status === "done");

  return (
    <div className="space-y-6">
      <PageHeader title={t("worker.dashboard.title", { name: user.name })} subtitle={t("worker.dashboard.subtitle")} />

      <StatGrid className="grid-cols-3">
        <StatCard icon={ListTodo} label={t("worker.dashboard.todo")} value={num(count("pending"))} tone="amber" />
        <StatCard icon={Timer} label={t("worker.dashboard.inProgress")} value={num(count("in_progress"))} tone="blue" />
        <StatCard icon={CircleCheck} label={t("worker.dashboard.done")} value={num(count("done"))} />
      </StatGrid>

      <Alert>{error}</Alert>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card flush title={t("worker.dashboard.open")}>
          {open.length === 0 ? (
            <Empty icon={ClipboardCheck} title={t("worker.dashboard.noOpen")} hint={t("worker.dashboard.noOpenHint")} />
          ) : (
            <List>
              {open.map((task) => {
                const overdue = task.due_date < today;
                return (
                  <ListItem key={task.id} className="space-y-3 py-4">
                    <div>
                      <p className="text-base font-medium text-ink">{task.description}</p>
                      <p className={`mt-1 ${overdue ? "font-medium text-danger" : "text-muted"}`}>
                        {t("worker.dashboard.meta", { field: task.field_id, date: formatDate(task.due_date) })}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge status={task.status} />
                      {overdue && <StatusBadge status="overdue" />}
                    </div>
                    <div className="flex gap-2">
                      {task.status === "pending" && (
                        <Button
                          variant="ghost"
                          icon={Play}
                          className="min-h-12 flex-1 text-base"
                          onClick={() => setStatus(task.id, "in_progress")}
                        >
                          {t("worker.dashboard.start")}
                        </Button>
                      )}
                      <Button icon={Check} className="min-h-12 flex-1 text-base" onClick={() => setStatus(task.id, "done")}>
                        {t("worker.dashboard.markDone")}
                      </Button>
                    </div>
                  </ListItem>
                );
              })}
            </List>
          )}
        </Card>

        <div className="space-y-6">
          <NotificationsCard />
          {done.length > 0 && (
            <Card flush title={t("worker.dashboard.completed")}>
              <List>
                {done.slice(0, 5).map((task) => (
                  <ListItem key={task.id} className="flex items-start justify-between gap-3">
                    <span className="min-w-0 text-body">{task.description}</span>
                    <span className="shrink-0 text-xs text-muted">
                      {t("worker.dashboard.due", { date: formatDate(task.due_date) })}
                    </span>
                  </ListItem>
                ))}
              </List>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
