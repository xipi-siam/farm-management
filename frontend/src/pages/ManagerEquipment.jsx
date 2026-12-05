import { Plus, Wrench } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import {
  Alert, Button, Card, Empty, Input, Loading, PageHeader, Select, Table, Td, Th,
} from "../components/UI";
import { useI18n } from "../i18n";
import { formatDateTime } from "../utils";

const STATUSES = ["available", "in_use", "maintenance"];

export default function ManagerEquipment() {
  const { t } = useI18n();
  const [items, setItems] = useState(null);
  const [form, setForm] = useState({ name: "", status: "available" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/equipment");
      setItems(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function add(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/equipment", form);
      setForm({ name: "", status: "available" });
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
      await api.put(`/equipment/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(id) {
    if (!window.confirm(t("manager.equipment.confirmDelete"))) return;
    setError("");
    try {
      await api.delete(`/equipment/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("manager.equipment.title")} subtitle={t("manager.equipment.subtitle")} />

      <Card title={t("manager.equipment.addTitle")}>
        <form onSubmit={add} className="grid gap-4 sm:grid-cols-3 sm:items-end">
          <Input label={t("manager.equipment.name")} required minLength={2} maxLength={100} value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Select label={t("manager.equipment.status")} value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
          </Select>
          <Button type="submit" icon={Plus} busy={busy} className="sm:justify-self-start">
            {busy ? t("manager.equipment.adding") : t("manager.equipment.add")}
          </Button>
        </form>
      </Card>

      <Alert>{error}</Alert>

      <Card flush>
        {items === null ? (
          <Loading />
        ) : items.length === 0 ? (
          <Empty icon={Wrench} title={t("manager.equipment.empty")} hint={t("manager.equipment.emptyHint")} />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>{t("manager.equipment.name")}</Th>
                <Th>{t("manager.equipment.status")}</Th>
                <Th>{t("manager.equipment.lastUsed")}</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <Td className="min-w-40 font-medium text-ink">{item.name}</Td>
                  <Td>
                    <Select aria-label={t("manager.equipment.changeStatus")} value={item.status}
                      onChange={(e) => changeStatus(item.id, e.target.value)} className="min-w-36 py-1.5">
                      {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
                    </Select>
                  </Td>
                  <Td className="whitespace-nowrap text-muted">
                    {item.last_used ? formatDateTime(item.last_used) : t("manager.never")}
                  </Td>
                  <Td right>
                    <Button variant="danger" size="sm" className="min-h-9" onClick={() => remove(item.id)}>
                      {t("actions.delete")}
                    </Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
