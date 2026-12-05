import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import BarCard from "../components/BarCard";
import { Alert, StatCard } from "../components/UI";

const ROLES = ["farmer", "manager", "officer", "worker", "admin"];

export default function AdminDashboard() {
  const { user } = useAuth();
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
  if (!data) return <p className="text-gray-500">Loading...</p>;

  const countBy = (list, key, values) =>
    values.map((v) => ({ name: v.replace("_", " "), count: list.filter((x) => x[key] === v).length }));

  const usersByRole = countBy(data.users, "role", ROLES);
  const reportsByStatus = countBy(data.reports, "status", ["pending", "reviewed", "resolved"]);
  const tasksByStatus = countBy(data.tasks, "status", ["pending", "in_progress", "done"]);
  const yieldBySeason = data.production.map((p) => ({ name: p.season, yield: p.total_yield }));
  const pending = data.reports.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">System overview</h2>
        <p className="text-gray-500">Welcome, {user.name}.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Users" value={data.users.length} tone="blue" />
        <StatCard label="Farms" value={data.farms.length} />
        <StatCard label="Crops in catalogue" value={data.crops.length} tone="amber" />
        <StatCard label="Reports pending review" value={pending} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <BarCard title="Users by role" data={usersByRole} dataKey="count" color="#2563eb" />
        <BarCard title="Disease reports by status" data={reportsByStatus} dataKey="count" color="#d97706" />
        <BarCard title="Tasks by status" data={tasksByStatus} dataKey="count" color="#7c3aed" />
        <BarCard title="Total yield by season (kg)" data={yieldBySeason} dataKey="yield" counts={false} />
      </div>
    </div>
  );
}