import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import { Alert, Button, Card, StatCard, StatusBadge } from "../components/UI";
import { formatDate, formatDateTime, prettyDisease } from "../utils";

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [farms, schedules, notes, advisories, reports] = await Promise.all([
        api.get("/farms"),
        api.get("/schedules/upcoming"),
        api.get("/notifications"),
        api.get("/advisories"),
        api.get("/disease-reports"),
      ]);
      setData({
        farms: farms.data,
        schedules: schedules.data,
        notes: notes.data,
        advisories: advisories.data,
        reports: reports.data,
      });
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function markAllRead() {
    await api.put("/notifications/read-all");
    load();
  }

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <p className="text-gray-500">Loading...</p>;

  const unread = data.notes.filter((n) => !n.is_read).length;
  const pendingReports = data.reports.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Welcome, {user.name}</h2>
        <p className="text-gray-500">Here is what is happening on your farms.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="My farms" value={data.farms.length} />
        <StatCard label="Upcoming schedules" value={data.schedules.length} tone="blue" />
        <StatCard label="Unread notifications" value={unread} tone="amber" />
        <StatCard label="Reports awaiting officer" value={pendingReports} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Upcoming schedules"
          action={<Link to="/farmer/farms" className="text-sm text-green-700 hover:underline">Manage farms</Link>}
        >
          {data.schedules.length === 0 ? (
            <p className="text-sm text-gray-500">Nothing scheduled.</p>
          ) : (
            <ul className="divide-y text-sm">
              {data.schedules.slice(0, 6).map((s) => (
                <li key={s.id} className="flex justify-between py-2">
                  <span className="capitalize">{s.type} - field #{s.field_id}</span>
                  <span className="text-gray-500">{formatDate(s.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Notifications"
          action={
            unread > 0 && (
              <Button variant="ghost" onClick={markAllRead}>Mark all read</Button>
            )
          }
        >
          {data.notes.length === 0 ? (
            <p className="text-sm text-gray-500">No notifications yet.</p>
          ) : (
            <ul className="divide-y text-sm">
              {data.notes.slice(0, 6).map((n) => (
                <li key={n.id} className="py-2">
                  <p className={n.is_read ? "text-gray-600" : "font-medium"}>{n.message}</p>
                  <p className="text-xs text-gray-400">{formatDateTime(n.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Latest advisories">
          {data.advisories.length === 0 ? (
            <p className="text-sm text-gray-500">No advisories published.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {data.advisories.slice(0, 3).map((a) => (
                <li key={a.id}>
                  <p className="font-medium">{a.title}</p>
                  <p className="text-gray-600">{a.content}</p>
                  <p className="text-xs text-gray-400">{formatDateTime(a.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Recent disease reports"
          action={<Link to="/farmer/disease" className="text-sm text-green-700 hover:underline">New check</Link>}
        >
          {data.reports.length === 0 ? (
            <p className="text-sm text-gray-500">No reports yet.</p>
          ) : (
            <ul className="divide-y text-sm">
              {data.reports.slice(0, 5).map((r) => (
                <li key={r.id} className="py-2">
                  <div className="flex items-center justify-between">
                    <span>{prettyDisease(r.predicted_disease)}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  {r.officer_recommendation && (
                    <p className="mt-1 rounded bg-green-50 p-2 text-gray-700">
                      Officer: {r.officer_recommendation}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}