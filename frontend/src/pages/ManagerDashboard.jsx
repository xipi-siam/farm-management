import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import { labelMap, useFieldOptions } from "../hooks";
import NotificationsCard from "../components/NotificationsCard";
import { Alert, Card, StatCard } from "../components/UI";
import { formatDate, todayISO } from "../utils";

export default function ManagerDashboard() {
  const { user } = useAuth();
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
  if (!data) return <p className="text-gray-500">Loading...</p>;

  const labels = labelMap(options);
  const today = todayISO();
  const open = data.tasks.filter((t) => t.status !== "done");
  const overdue = open.filter((t) => t.due_date < today);
  const doneCount = data.tasks.length - open.length;
  const maintenance = data.equipment.filter((e) => e.status === "maintenance").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Welcome, {user.name}</h2>
        <p className="text-gray-500">Farm operations at a glance.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Open tasks" value={open.length} tone="blue" />
        <StatCard label="Overdue tasks" value={overdue.length} tone="red" />
        <StatCard label="Completed tasks" value={doneCount} />
        <StatCard label="Equipment in maintenance" value={maintenance} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Overdue tasks"
          action={<Link to="/manager/tasks" className="text-sm text-green-700 hover:underline">All tasks</Link>}
        >
          {overdue.length === 0 ? (
            <p className="text-sm text-gray-500">Nothing is overdue.</p>
          ) : (
            <ul className="divide-y text-sm">
              {overdue.slice(0, 6).map((t) => (
                <li key={t.id} className="py-2">
                  <p className="font-medium">{t.description}</p>
                  <p className="text-xs text-red-600">
                    {labels[t.field_id] || `Field #${t.field_id}`} - due {formatDate(t.due_date)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Upcoming schedules"
          action={<Link to="/manager/schedules" className="text-sm text-green-700 hover:underline">Manage</Link>}
        >
          {data.schedules.length === 0 ? (
            <p className="text-sm text-gray-500">Nothing scheduled.</p>
          ) : (
            <ul className="divide-y text-sm">
              {data.schedules.slice(0, 6).map((s) => (
                <li key={s.id} className="flex justify-between py-2">
                  <span className="capitalize">
                    {s.type} - {labels[s.field_id] || `field #${s.field_id}`}
                  </span>
                  <span className="text-gray-500">{formatDate(s.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <NotificationsCard />
      </div>
    </div>
  );
}