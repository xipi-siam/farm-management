import { CircleCheck, ClipboardCheck, ClipboardList, Eye, Hourglass } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { API_URL, errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import NotificationsCard from "../components/NotificationsCard";
import { Alert, Card, Empty, List, ListItem, Loading, PageHeader, StatCard, StatGrid } from "../components/UI";
import { useI18n } from "../i18n";
import { formatDateTime, prettyDisease } from "../utils";

export default function OfficerDashboard() {
  const { user } = useAuth();
  const { t, num } = useI18n();
  const [reports, setReports] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/disease-reports")
      .then((res) => setReports(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!reports) return <Loading />;

  const count = (status) => reports.filter((r) => r.status === status).length;
  const pending = reports.filter((r) => r.status === "pending");

  return (
    <div className="space-y-6">
      <PageHeader title={t("officer.dashboard.title", { name: user.name })} subtitle={t("officer.dashboard.subtitle")} />

      <StatGrid>
        <StatCard icon={Hourglass} label={t("officer.dashboard.pending")} value={num(count("pending"))} tone="amber" />
        <StatCard icon={Eye} label={t("officer.dashboard.reviewed")} value={num(count("reviewed"))} tone="blue" />
        <StatCard icon={CircleCheck} label={t("officer.dashboard.resolved")} value={num(count("resolved"))} />
        <StatCard icon={ClipboardList} label={t("officer.dashboard.total")} value={num(reports.length)} tone="neutral" />
      </StatGrid>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card
          flush
          title={t("officer.dashboard.waiting")}
          action={
            <Link to="/officer/reports" className="text-sm font-medium text-accent hover:underline">
              {t("officer.dashboard.openQueue")}
            </Link>
          }
        >
          {pending.length === 0 ? (
            <Empty icon={ClipboardCheck} title={t("officer.dashboard.caughtUp")} hint={t("officer.dashboard.caughtUpHint")} />
          ) : (
            <List>
              {pending.slice(0, 5).map((r) => (
                <ListItem key={r.id} className="flex items-center gap-3">
                  <img
                    src={`${API_URL}/uploads/${r.image_path}`}
                    alt={t("officer.reports.leafAlt", { id: r.id })}
                    className="size-12 shrink-0 rounded-md border border-line object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">
                      {r.predicted_disease ? prettyDisease(r.predicted_disease) : t("status.notAnalysed")}
                    </p>
                    <p className="text-xs text-muted">
                      {t("officer.reports.meta", { id: r.id, field: r.field_id, date: formatDateTime(r.created_at) })}
                    </p>
                  </div>
                </ListItem>
              ))}
            </List>
          )}
        </Card>

        <NotificationsCard />
      </div>
    </div>
  );
}
