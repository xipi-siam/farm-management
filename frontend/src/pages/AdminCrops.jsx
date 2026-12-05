import { Plus, Wheat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import {
  Alert, Button, Card, Empty, Input, Loading, PageHeader, Table, Td, Th,
} from "../components/UI";
import { useI18n } from "../i18n";

function CropRow({ crop, onChanged, onError }) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: crop.name, category: crop.category, season: crop.season });

  async function save() {
    onError("");
    try {
      await api.put(`/crops/${crop.id}`, form);
      setEditing(false);
      onChanged();
    } catch (err) {
      onError(errorMessage(err));
    }
  }

  async function remove() {
    if (!window.confirm(t("admin.crops.confirmDelete", { name: crop.name }))) return;
    onError("");
    try {
      await api.delete(`/crops/${crop.id}`);
      onChanged();
    } catch (err) {
      onError(errorMessage(err));
    }
  }

  const cell = "min-h-9 min-w-32 py-1 text-sm";

  return (
    <tr>
      {editing ? (
        <>
          <Td><Input aria-label={t("admin.crops.name")} className={cell} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Td>
          <Td><Input aria-label={t("admin.crops.category")} className={cell} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Td>
          <Td><Input aria-label={t("admin.crops.season")} className={cell} value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} /></Td>
          <Td right className="whitespace-nowrap">
            <span className="inline-flex gap-1">
              <Button size="sm" className="min-h-9" onClick={save}>{t("admin.crops.save")}</Button>
              <Button size="sm" className="min-h-9" variant="ghost" onClick={() => setEditing(false)}>{t("actions.cancel")}</Button>
            </span>
          </Td>
        </>
      ) : (
        <>
          <Td className="font-medium text-ink">{crop.name}</Td>
          <Td>{crop.category}</Td>
          <Td>{crop.season}</Td>
          <Td right className="whitespace-nowrap">
            <span className="inline-flex gap-1">
              <Button size="sm" className="min-h-9" variant="quiet" onClick={() => setEditing(true)}>{t("actions.edit")}</Button>
              <Button size="sm" className="min-h-9" variant="danger" onClick={remove}>{t("actions.delete")}</Button>
            </span>
          </Td>
        </>
      )}
    </tr>
  );
}

export default function AdminCrops() {
  const { t } = useI18n();
  const [crops, setCrops] = useState(null);
  const [form, setForm] = useState({ name: "", category: "", season: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/crops");
      setCrops(data);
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
      await api.post("/crops", form);
      setForm({ name: "", category: "", season: "" });
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.crops.title")} subtitle={t("admin.crops.subtitle")} />

      <Card title={t("admin.crops.addTitle")}>
        <form onSubmit={add} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
          <Input label={t("admin.crops.name")} required minLength={2} value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label={t("admin.crops.category")} required minLength={2}
            placeholder={t("admin.crops.categoryPlaceholder")} value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <Input label={t("admin.crops.season")} required minLength={2}
            placeholder={t("admin.crops.seasonPlaceholder")} value={form.season}
            onChange={(e) => setForm({ ...form, season: e.target.value })} />
          <Button type="submit" icon={Plus} busy={busy} className="justify-self-start">
            {busy ? t("admin.crops.adding") : t("admin.crops.add")}
          </Button>
        </form>
      </Card>

      <Alert>{error}</Alert>

      <Card
        flush
        title={t("admin.crops.listTitle")}
        action={crops !== null && crops.length > 0 && (
          <span className="text-sm tabular-nums text-muted">{t("admin.crops.count", { count: crops.length })}</span>
        )}
      >
        {crops === null ? (
          <Loading />
        ) : crops.length === 0 ? (
          <Empty icon={Wheat} title={t("admin.crops.empty")} hint={t("admin.crops.emptyHint")} />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>{t("admin.crops.name")}</Th>
                <Th>{t("admin.crops.category")}</Th>
                <Th>{t("admin.crops.season")}</Th>
                <Th right><span className="sr-only">{t("admin.crops.colActions")}</span></Th>
              </tr>
            </thead>
            <tbody>
              {crops.map((c) => (
                <CropRow key={c.id} crop={c} onChanged={load} onError={setError} />
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
