import { CalendarClock, CalendarPlus, Droplets, FlaskConical, MapPin } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useFieldOptions } from "../hooks";
import {
  Alert, Button, Card, Empty, Input, List, ListItem, Loading, PageHeader, Select, StatusBadge,
} from "../components/UI";
import { useI18n } from "../i18n";
import { formatDate } from "../utils";

export default function ManagerSchedules() {
  const { t } = useI18n();
  const { options, error: loadError } = useFieldOptions();
  const [fieldId, setFieldId] = useState("");
  const [schedules, setSchedules] = useState(null);
  const [form, setForm] = useState({ type: "irrigation", date: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Select the first field once the list is loaded
  useEffect(() => {
    if (options && options.length > 0 && !fieldId) setFieldId(String(options[0].id));
  }, [options, fieldId]);

  const load = useCallback(async () => {
    if (!fieldId) return;
    try {
      const { data } = await api.get(`/fields/${fieldId}/schedules`);
      setSchedules(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [fieldId]);

  useEffect(() => {
    load();
  }, [load]);

  function chooseField(e) {
    setSchedules(null);
    setError("");
    setFieldId(e.target.value);
  }

  async function add(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post(`/fields/${fieldId}/schedules`, form);
      setForm({ ...form, date: "" });
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id, status) {
    setError("");
    try {
      await api.put(`/schedules/${id}`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(id) {
    if (!window.confirm(t("manager.schedules.confirmDelete"))) return;
    setError("");
    try {
      await api.delete(`/schedules/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (options === null) return <Loading />;

  return (
    <div className="space-y-6">
      <PageHeader title={t("manager.schedules.title")} subtitle={t("manager.schedules.subtitle")} />
      <Alert>{loadError}</Alert>

      {options.length === 0 ? (
        <Card>
          <Empty icon={MapPin} title={t("manager.schedules.noFields")} hint={t("manager.schedules.noFieldsHint")} />
        </Card>
      ) : (
        <>
          <Card>
            <div className="max-w-md">
              <Select label={t("manager.field")} value={fieldId} onChange={chooseField}>
                {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </Select>
            </div>
          </Card>

          <Card title={t("manager.schedules.addTitle")}>
            <form onSubmit={add} className="grid gap-4 sm:grid-cols-3 sm:items-end">
              <Select label={t("manager.schedules.type")} value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="irrigation">{t("manager.scheduleType.irrigation")}</option>
                <option value="fertilizer">{t("manager.scheduleType.fertilizer")}</option>
              </Select>
              <Input label={t("manager.schedules.date")} type="date" required value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <Button type="submit" icon={CalendarPlus} busy={busy} className="sm:justify-self-start">
                {busy ? t("manager.schedules.adding") : t("manager.schedules.add")}
              </Button>
            </form>
          </Card>

          <Alert>{error}</Alert>

          <Card flush title={t("manager.schedules.listTitle")}>
            {schedules === null ? (
              <Loading />
            ) : schedules.length === 0 ? (
              <Empty icon={CalendarClock} title={t("manager.schedules.empty")} hint={t("manager.schedules.emptyHint")} />
            ) : (
              <List>
                {schedules.map((s) => {
                  const Icon = s.type === "irrigation" ? Droplets : FlaskConical;
                  return (
                    <ListItem key={s.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="flex items-center gap-2 font-medium text-ink">
                          <Icon size={16} className="shrink-0 text-muted" aria-hidden="true" />
                          {t(`manager.scheduleType.${s.type}`)}
                        </span>
                        <span className="tabular-nums text-body">{formatDate(s.date)}</span>
                        <StatusBadge status={s.status} label={s.status === "skipped" ? t("manager.schedules.skipped") : undefined} />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {s.status === "pending" && (
                          <>
                            <Button variant="ghost" size="sm" className="min-h-9" onClick={() => setStatus(s.id, "done")}>
                              {t("manager.schedules.markDone")}
                            </Button>
                            <Button variant="ghost" size="sm" className="min-h-9" onClick={() => setStatus(s.id, "skipped")}>
                              {t("manager.schedules.skip")}
                            </Button>
                          </>
                        )}
                        <Button variant="danger" size="sm" className="min-h-9" onClick={() => remove(s.id)}>
                          {t("actions.delete")}
                        </Button>
                      </div>
                    </ListItem>
                  );
                })}
              </List>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
