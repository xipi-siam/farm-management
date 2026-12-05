import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { API_URL, errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import NotificationsCard from "../components/NotificationsCard";
import { Alert, Card, StatCard } from "../components/UI";
import { formatDateTime, prettyDisease } from "../utils";

export default function OfficerDashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/disease-reports")
      .then((res) => setReports(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!reports) return <p className="text-gray-500">Loading...</p>;

  const count = (status) => reports.filter((r) => r.status === status).length;
  const pending = reports.filter((r) => r.status === "pending");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Welcome, {user.name}</h2>
        <p className="text-gray-500">Disease reports that need your review.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Pending reports" value={count("pending")} tone="amber" />
        <StatCard label="Reviewed" value={count("reviewed")} tone="blue" />
        <StatCard label="Resolved" value={count("resolved")} />
        <StatCard label="Total reports" value={reports.length} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Waiting for review"
          action={<Link to="/officer/reports" className="text-sm text-green-700 hover:underline">Open queue</Link>}
        >
          {pending.length === 0 ? (
            <p className="text-sm text-gray-500">All caught up. No pending reports.</p>
          ) : (
            <ul className="divide-y text-sm">
              {pending.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-2">
                  <img
                    src={`${API_URL}/uploads/${r.image_path}`}
                    alt="Leaf"
                    className="h-12 w-12 rounded object-cover"
                  />
                  <div>
                    <p className="font-medium">{prettyDisease(r.predicted_disease)}</p>
                    <p className="text-xs text-gray-400">
                      Report #{r.id} - field #{r.field_id} - {formatDateTime(r.created_at)}
                    </p>
                  </div>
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