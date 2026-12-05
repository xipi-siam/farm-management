import { Wrench } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { Alert, Card, Empty, List, ListItem, Loading, PageHeader, Select, StatusBadge } from "../components/UI";
import { useI18n } from "../i18n";
import { formatDateTime } from "../utils";

const STATUSES = ["available", "in_use", "maintenance"];

export default function WorkerEquipment() {
  const { t } = useI18n();
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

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

  async function changeStatus(id, status) {
    setError("");
    try {
      await api.put(`/equipment/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("worker.equipment.title")} subtitle={t("worker.equipment.subtitle")} />
      <Alert>{error}</Alert>

      {items === null ? (
        !error && <Loading />
      ) : (
        <Card flush>
          {items.length === 0 ? (
            <Empty icon={Wrench} title={t("worker.equipment.empty")} hint={t("worker.equipment.emptyHint")} />
          ) : (
            <List>
              {items.map((item) => (
                <ListItem key={item.id} className="grid gap-3 py-4 sm:grid-cols-[1fr_14rem] sm:items-center">
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-3 sm:justify-start">
                      <p className="text-base font-medium text-ink">{item.name}</p>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="mt-1 text-muted">
                      {item.last_used
                        ? t("worker.equipment.lastUsed", { date: formatDateTime(item.last_used) })
                        : t("worker.equipment.neverUsed")}
                    </p>
                  </div>
                  <Select
                    aria-label={t("worker.equipment.statusOf", { name: item.name })}
                    className="min-h-12 text-base"
                    value={item.status}
                    onChange={(e) => changeStatus(item.id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{t(`status.${s}`)}</option>
                    ))}
                  </Select>
                </ListItem>
              ))}
            </List>
          )}
        </Card>
      )}
    </div>
  );
}
