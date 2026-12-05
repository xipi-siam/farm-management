import { Bell, CalendarClock, ClipboardList, Droplets, FlaskConical, ScanSearch, Tractor } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import NotificationsCard from "../components/NotificationsCard";
import {
  Alert, Card, Empty, List, ListItem, Loading, PageHeader, StatCard, StatGrid, StatusBadge,
} from "../components/UI";
import { useI18n } from "../i18n";
import { formatDate, formatDateTime, prettyDisease } from "../utils";

const LINK = "text-sm font-medium text-accent hover:underline";

export default function FarmerDashboard() {
  const { user } = useAuth();
  const { t, num } = useI18n();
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

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading />;

  const unread = data.notes.filter((n) => !n.is_read).length;
  const pendingReports = data.reports.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-6">
      <PageHeader title={t("farmer.dashboard.title", { name: user.name })} subtitle={t("farmer.dashboard.subtitle")} />

      <StatGrid>
        <StatCard icon={Tractor} label={t("farmer.dashboard.farms")} value={num(data.farms.length)} />
        <StatCard icon={CalendarClock} label={t("farmer.dashboard.upcoming")} value={num(data.schedules.length)} tone="blue" />
        <StatCard icon={Bell} label={t("farmer.dashboard.unread")} value={num(unread)} tone="amber" />
        <StatCard icon={ClipboardList} label={t("farmer.dashboard.awaiting")} value={num(pendingReports)} tone="red" />
      </StatGrid>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card
          flush
          title={t("farmer.dashboard.upcoming")}
          action={<Link to="/farmer/farms" className={LINK}>{t("farmer.dashboard.manageFarms")}</Link>}
        >
          {data.schedules.length === 0 ? (
            <Empty icon={CalendarClock} title={t("farmer.dashboard.nothingScheduled")} hint={t("farmer.dashboard.nothingScheduledHint")} />
          ) : (
            <List>
              {data.schedules.slice(0, 6).map((s) => {
                const Icon = s.type === "irrigation" ? Droplets : FlaskConical;
                return (
                  <ListItem key={s.id} className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2.5 text-ink">
                      <Icon size={16} className="shrink-0 text-muted" aria-hidden="true" />
                      <span className="truncate">
                        {t("farmer.dashboard.scheduleLine", { type: t(`farmer.scheduleType.${s.type}`), field: s.field_id })}
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted">{formatDate(s.date)}</span>
                  </ListItem>
                );
              })}
            </List>
          )}
        </Card>

        <NotificationsCard notes={data.notes} onRead={load} limit={6} />

        <Card flush title={t("farmer.dashboard.advisories")}>
          {data.advisories.length === 0 ? (
            <p className="px-5 py-6 text-center text-sm text-muted">{t("farmer.dashboard.noAdvisories")}</p>
          ) : (
            <List>
              {data.advisories.slice(0, 3).map((a) => (
                <ListItem key={a.id}>
                  <p className="font-medium text-ink">{a.title}</p>
                  <p className="mt-0.5 whitespace-pre-line text-body">{a.content}</p>
                  <p className="mt-1 text-xs text-muted">{formatDateTime(a.created_at)}</p>
                </ListItem>
              ))}
            </List>
          )}
        </Card>

        <Card
          flush
          title={t("farmer.dashboard.reports")}
          action={<Link to="/farmer/disease" className={LINK}>{t("farmer.dashboard.newCheck")}</Link>}
        >
          {data.reports.length === 0 ? (
            <Empty icon={ScanSearch} title={t("farmer.dashboard.noReports")} hint={t("farmer.dashboard.noReportsHint")} />
          ) : (
            <List>
              {data.reports.slice(0, 5).map((r) => (
                <ListItem key={r.id}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate text-ink">
                      {r.predicted_disease ? prettyDisease(r.predicted_disease) : t("status.notAnalysed")}
                    </span>
                    <StatusBadge status={r.status} />
                  </div>
                  {r.officer_recommendation && (
                    <p className="mt-2 border-l-2 border-accent pl-3 text-body">
                      <span className="font-medium text-ink">{t("farmer.dashboard.officer")}:</span> {r.officer_recommendation}
                    </p>
                  )}
                </ListItem>
              ))}
            </List>
          )}
        </Card>
      </div>
    </div>
  );
}
