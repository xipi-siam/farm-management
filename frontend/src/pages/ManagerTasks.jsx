import { ListChecks, UserPlus, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { labelMap, useFieldOptions } from "../hooks";
import {
  Alert, Button, Card, Empty, Input, Loading, PageHeader, Select, StatusBadge, Table, Tabs, Td, Th,
} from "../components/UI";
import { useI18n } from "../i18n";
import { formatDate, todayISO } from "../utils";

const TABS = ["all", "pending", "in_progress", "done"];

export default function ManagerTasks() {
  const { t, num } = useI18n();
  const { options: fieldOptions } = useFieldOptions();
  const [workers, setWorkers] = useState([]);
  const [tasks, setTasks] = useState(null);
  const [tab, setTab] = useState("all");
  const [form, setForm] = useState({ assigned_to: "", field_id: "", description: "", due_date: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
    api.get("/users/workers").then((res) => setWorkers(res.data)).catch(() => {});
  }, [load]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const fields = labelMap(fieldOptions);
  const workerNames = Object.fromEntries(workers.map((w) => [w.id, w.name]));
  const today = todayISO();

  async function assign(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await api.post("/tasks", {
        assigned_to: Number(form.assigned_to),
        field_id: Number(form.field_id),
        description: form.description,
        due_date: form.due_date,
      });
      setForm({ ...form, description: "", due_date: "" });
      setSuccess(t("manager.tasks.assigned"));
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(id, status) {
    setError("");
    try {
      await api.put(`/tasks/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(id) {
    if (!window.confirm(t("manager.tasks.confirmDelete"))) return;
    setError("");
    try {
      await api.delete(`/tasks/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const shown = tasks ? tasks.filter((task) => tab === "all" || task.status === tab) : null;
  const tabs = TABS.map((value) => ({
    value,
    label: value === "all" ? t("manager.tasks.all") : t(`status.${value}`),
    count: tasks ? num(value === "all" ? tasks.length : tasks.filter((task) => task.status === value).length) : undefined,
  }));

  return (
    <div className="space-y-6">
      <PageHeader title={t("manager.tasks.title")} subtitle={t("manager.tasks.subtitle")} />

      <Card title={t("manager.tasks.assignTitle")}>
        {workers.length === 0 ? (
          <Empty icon={Users} title={t("manager.tasks.noWorkers")} hint={t("manager.tasks.noWorkersHint")} />
        ) : (
          <form onSubmit={assign} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Select label={t("manager.tasks.worker")} required value={form.assigned_to} onChange={set("assigned_to")}>
                <option value="">{t("manager.tasks.chooseWorker")}</option>
                {workers.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </Select>
              <div className="sm:col-span-2">
                <Select label={t("manager.field")} required value={form.field_id} onChange={set("field_id")}>
                  <option value="">{t("manager.chooseField")}</option>
                  {(fieldOptions || []).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Input label={t("manager.tasks.description")} required minLength={3} maxLength={1000}
                  value={form.description} onChange={set("description")} />
              </div>
              <Input label={t("manager.tasks.dueDate")} type="date" required value={form.due_date} onChange={set("due_date")} />
            </div>
            <Alert>{error}</Alert>
            <Alert kind="success">{success}</Alert>
            <Button type="submit" icon={UserPlus} busy={busy}>
              {busy ? t("manager.tasks.assigning") : t("manager.tasks.assign")}
            </Button>
          </form>
        )}
      </Card>

      <div className="space-y-4">
        <Tabs tabs={tabs} value={tab} onChange={setTab} />

        {workers.length > 0 && <Alert>{error}</Alert>}

        <Card flush>
          {shown === null ? (
            <Loading />
          ) : shown.length === 0 ? (
            tab === "all" ? (
              <Empty icon={ListChecks} title={t("manager.tasks.empty")} hint={t("manager.tasks.emptyHint")} />
            ) : (
              <Empty icon={ListChecks} title={t("manager.tasks.emptyTab")} hint={t("manager.tasks.emptyTabHint")} />
            )
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>{t("manager.tasks.task")}</Th>
                  <Th>{t("manager.tasks.worker")}</Th>
                  <Th>{t("manager.field")}</Th>
                  <Th>{t("manager.tasks.due")}</Th>
                  <Th>{t("manager.tasks.status")}</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {shown.map((task) => {
                  const overdue = task.status !== "done" && task.due_date < today;
                  return (
                    <tr key={task.id}>
                      <Td className="min-w-48 text-ink">{task.description}</Td>
                      <Td className="whitespace-nowrap">
                        {workerNames[task.assigned_to] || t("manager.userFallback", { id: task.assigned_to })}
                      </Td>
                      <Td className="min-w-40">{fields[task.field_id] || t("manager.fieldFallback", { id: task.field_id })}</Td>
                      <Td className="whitespace-nowrap">
                        <span className="flex items-center gap-2">
                          <span className={overdue ? "font-medium tabular-nums text-danger" : "tabular-nums"}>
                            {formatDate(task.due_date)}
                          </span>
                          {overdue && <StatusBadge status="overdue" />}
                        </span>
                      </Td>
                      <Td>
                        <Select aria-label={t("manager.tasks.changeStatus")} value={task.status}
                          onChange={(e) => changeStatus(task.id, e.target.value)} className="min-w-36 py-1.5">
                          <option value="pending">{t("status.pending")}</option>
                          <option value="in_progress">{t("status.in_progress")}</option>
                          <option value="done">{t("status.done")}</option>
                        </Select>
                      </Td>
                      <Td right>
                        <Button variant="danger" size="sm" className="min-h-9" onClick={() => remove(task.id)}>
                          {t("actions.delete")}
                        </Button>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  );
}
