import { CalendarClock, CircleCheck, ClipboardList, Droplets, FlaskConical, TriangleAlert, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import { labelMap, useFieldOptions } from "../hooks";
import NotificationsCard from "../components/NotificationsCard";
import {
  Alert, Card, Empty, List, ListItem, Loading, PageHeader, StatCard, StatGrid, StatusBadge,
} from "../components/UI";
import { useI18n } from "../i18n";
import { formatDate, todayISO } from "../utils";

const LINK = "text-sm font-medium text-accent hover:underline";

export default function ManagerDashboard() {
  const { user } = useAuth();
  const { t, num } = useI18n();
  const { options } = useFieldOptions();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/tasks"), api.get("/schedules/upcoming"), api.get("/equipment")])
      .then(([tasks, schedules, equipment]) =>
        setData({ tasks: tasks.data, schedules: schedules.data, equipment: equipment.data })
      )
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading />;

  const labels = labelMap(options);
  const fieldName = (id) => labels[id] || t("manager.fieldFallback", { id });
  const today = todayISO();
  const open = data.tasks.filter((task) => task.status !== "done");
  const overdue = open.filter((task) => task.due_date < today);
  const doneCount = data.tasks.length - open.length;
  const maintenance = data.equipment.filter((e) => e.status === "maintenance").length;

  return (
    <div className="space-y-6">
      <PageHeader title={t("manager.dashboard.title", { name: user.name })} subtitle={t("manager.dashboard.subtitle")} />

      <StatGrid>
        <StatCard icon={ClipboardList} label={t("manager.dashboard.open")} value={num(open.length)} tone="blue" />
        <StatCard icon={TriangleAlert} label={t("manager.dashboard.overdue")} value={num(overdue.length)} tone="red" />
        <StatCard icon={CircleCheck} label={t("manager.dashboard.completed")} value={num(doneCount)} />
        <StatCard icon={Wrench} label={t("manager.dashboard.maintenance")} value={num(maintenance)} tone="amber" />
      </StatGrid>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card
          flush
          title={t("manager.dashboard.overdue")}
          action={<Link to="/manager/tasks" className={LINK}>{t("manager.dashboard.allTasks")}</Link>}
        >
          {overdue.length === 0 ? (
            <Empty icon={CircleCheck} title={t("manager.dashboard.nothingOverdue")} hint={t("manager.dashboard.nothingOverdueHint")} />
          ) : (
            <List>
              {overdue.slice(0, 6).map((task) => (
                <ListItem key={task.id}>
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 font-medium text-ink">{task.description}</p>
                    <StatusBadge status="overdue" />
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {fieldName(task.field_id)} · {t("manager.dashboard.due", { date: formatDate(task.due_date) })}
                  </p>
                </ListItem>
              ))}
            </List>
          )}
        </Card>

        <Card
          flush
          title={t("manager.dashboard.upcoming")}
          action={<Link to="/manager/schedules" className={LINK}>{t("manager.dashboard.manageSchedules")}</Link>}
        >
          {data.schedules.length === 0 ? (
            <Empty icon={CalendarClock} title={t("manager.dashboard.nothingScheduled")} hint={t("manager.dashboard.nothingScheduledHint")} />
          ) : (
            <List>
              {data.schedules.slice(0, 6).map((s) => {
                const Icon = s.type === "irrigation" ? Droplets : FlaskConical;
                return (
                  <ListItem key={s.id} className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2.5 text-ink">
                      <Icon size={16} className="shrink-0 text-muted" aria-hidden="true" />
                      <span className="truncate">
                        {t(`manager.scheduleType.${s.type}`)} · {fieldName(s.field_id)}
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted">{formatDate(s.date)}</span>
                  </ListItem>
                );
              })}
            </List>
          )}
        </Card>

        <NotificationsCard />
      </div>
    </div>
  );
}
