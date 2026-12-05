import { ClipboardList, Tractor, Users, Wheat } from "lucide-react";
import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import BarCard from "../components/BarCard";
import { Alert, Loading, PageHeader, StatCard, StatGrid } from "../components/UI";
import { useI18n } from "../i18n";
import { ROLES } from "../roles";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { t, num } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/auth/users"),
      api.get("/farms"),
      api.get("/crops"),
      api.get("/tasks"),
      api.get("/disease-reports"),
      api.get("/production/summary"),
    ])
      .then(([users, farms, crops, tasks, reports, production]) =>
        setData({
          users: users.data,
          farms: farms.data,
          crops: crops.data,
          tasks: tasks.data,
          reports: reports.data,
          production: production.data,
        })
      )
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading />;

  const countBy = (list, key, values, group) =>
    values.map((v) => ({ name: t(`${group}.${v}`), count: list.filter((x) => x[key] === v).length }));

  const usersByRole = countBy(data.users, "role", ROLES, "roles");
  const reportsByStatus = countBy(data.reports, "status", ["pending", "reviewed", "resolved"], "status");
  const tasksByStatus = countBy(data.tasks, "status", ["pending", "in_progress", "done"], "status");
  const yieldBySeason = data.production.map((p) => ({ name: p.season, yield: p.total_yield }));
  const pending = data.reports.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.dashboard.title")}
        subtitle={t("admin.dashboard.subtitle", { name: user.name })}
      />

      <StatGrid>
        <StatCard icon={Users} label={t("admin.dashboard.users")} value={num(data.users.length)} tone="blue" />
        <StatCard icon={Tractor} label={t("admin.dashboard.farms")} value={num(data.farms.length)} />
        <StatCard icon={Wheat} label={t("admin.dashboard.crops")} value={num(data.crops.length)} tone="amber" />
        <StatCard icon={ClipboardList} label={t("admin.dashboard.pendingReports")} value={num(pending)} tone="red" />
      </StatGrid>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <BarCard title={t("admin.dashboard.usersByRole")} data={usersByRole} dataKey="count" color="var(--color-info)" />
        <BarCard title={t("admin.dashboard.reportsByStatus")} data={reportsByStatus} dataKey="count" color="var(--color-warn)" />
        <BarCard title={t("admin.dashboard.tasksByStatus")} data={tasksByStatus} dataKey="count" />
        <BarCard title={t("admin.dashboard.yieldBySeason")} data={yieldBySeason} dataKey="yield" counts={false} />
      </div>
    </div>
  );
}
