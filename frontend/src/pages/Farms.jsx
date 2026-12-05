import { ChevronDown, ChevronUp, LandPlot, Plus, Tractor, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import {
  Alert, Button, Card, Empty, Input, Loading, PageHeader, Select, Table, Td, Th,
} from "../components/UI";
import { useI18n } from "../i18n";
import { formatDate } from "../utils";

function FieldForm({ farmId, crops, onAdded }) {
  const { t } = useI18n();
  const [form, setForm] = useState({ name: "", crop_id: "", planting_date: "", area: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post(`/farms/${farmId}/fields`, {
        name: form.name,
        crop_id: form.crop_id ? Number(form.crop_id) : null,
        planting_date: form.planting_date || null,
        area: Number(form.area),
      });
      setForm({ name: "", crop_id: "", planting_date: "", area: "" });
      onAdded();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 border-t border-line bg-canvas p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-ink">{t("farmer.farms.addField")}</h3>
      <Alert>{error}</Alert>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input label={t("farmer.farms.fieldName")} required value={form.name} onChange={set("name")} />
        <Input label={t("farmer.farms.area")} type="number" step="any" min="0.01" required value={form.area} onChange={set("area")} />
        <Select label={t("farmer.farms.crop")} value={form.crop_id} onChange={set("crop_id")}>
          <option value="">{t("farmer.farms.notPlanted")}</option>
          {crops.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
        <Input
          label={t("farmer.farms.plantingDate")}
          hint={t("state.optional")}
          type="date"
          value={form.planting_date}
          onChange={set("planting_date")}
        />
      </div>
      <Button type="submit" variant="ghost" icon={Plus} busy={busy}>
        {busy ? t("farmer.farms.adding") : t("farmer.farms.addFieldButton")}
      </Button>
    </form>
  );
}

function FarmCard({ farm, crops, onDeleted }) {
  const { t, num } = useI18n();
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState(null);
  const [error, setError] = useState("");

  const loadFields = useCallback(async () => {
    try {
      const { data } = await api.get(`/farms/${farm.id}/fields`);
      setFields(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [farm.id]);

  function toggle() {
    if (!open && fields === null) loadFields();
    setOpen(!open);
  }

  async function deleteField(field) {
    if (!window.confirm(t("farmer.farms.confirmDeleteField", { name: field.name }))) return;
    setError("");
    try {
      await api.delete(`/fields/${field.id}`);
      loadFields();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function deleteFarm() {
    if (!window.confirm(t("farmer.farms.confirmDeleteFarm", { name: farm.name }))) return;
    setError("");
    try {
      await api.delete(`/farms/${farm.id}`);
      onDeleted();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Card flush>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-ink">{farm.name}</h2>
          <p className="text-sm text-muted">
            {t("farmer.farms.farmMeta", { location: farm.location, size: farm.size })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" icon={open ? ChevronUp : ChevronDown} aria-expanded={open} onClick={toggle}>
            {open ? t("farmer.farms.hideFields") : t("farmer.farms.showFields")}
          </Button>
          <Button variant="danger" icon={Trash2} onClick={deleteFarm}>{t("farmer.farms.deleteFarm")}</Button>
        </div>
      </div>

      {error && <div className="px-4 pb-3 sm:px-5"><Alert>{error}</Alert></div>}

      {open && (
        <div className="border-t border-line">
          {fields === null ? (
            <Loading />
          ) : fields.length === 0 ? (
            <Empty icon={LandPlot} title={t("farmer.farms.noFields")} hint={t("farmer.farms.noFieldsHint")} />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>{t("farmer.farms.field")}</Th>
                  <Th>{t("farmer.farms.crop")}</Th>
                  <Th right>{t("farmer.farms.area")}</Th>
                  <Th>{t("farmer.farms.planted")}</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {fields.map((f) => (
                  <tr key={f.id}>
                    <Td className="whitespace-nowrap font-medium text-ink">
                      {f.name} <span className="font-normal text-muted">#{num(f.id)}</span>
                    </Td>
                    <Td className="whitespace-nowrap">{f.crop ? f.crop.name : "–"}</Td>
                    <Td right className="tabular-nums">{num(f.area)}</Td>
                    <Td className="whitespace-nowrap">{f.planting_date ? formatDate(f.planting_date) : "–"}</Td>
                    <Td right>
                      <Button
                        variant="danger"
                        size="sm"
                        className="min-h-9"
                        aria-label={t("farmer.farms.deleteField", { name: f.name })}
                        onClick={() => deleteField(f)}
                      >
                        {t("actions.delete")}
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          <FieldForm farmId={farm.id} crops={crops} onAdded={loadFields} />
        </div>
      )}
    </Card>
  );
}

export default function Farms() {
  const { t } = useI18n();
  const [farms, setFarms] = useState(null);
  const [crops, setCrops] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", location: "", size: "" });
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const loadFarms = useCallback(async () => {
    try {
      const { data } = await api.get("/farms");
      setFarms(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    loadFarms();
    api.get("/crops").then((res) => setCrops(res.data)).catch(() => {});
  }, [loadFarms]);

  async function addFarm(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/farms", {
        name: form.name,
        location: form.location,
        size: Number(form.size),
      });
      setForm({ name: "", location: "", size: "" });
      loadFarms();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("farmer.farms.title")} subtitle={t("farmer.farms.subtitle")} />
      <Alert>{error}</Alert>

      <Card title={t("farmer.farms.addFarm")}>
        <form onSubmit={addFarm} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Input label={t("farmer.farms.farmName")} required minLength={2} value={form.name} onChange={set("name")} />
            <Input
              label={t("farmer.farms.location")}
              hint={t("farmer.farms.locationHint")}
              required
              minLength={2}
              value={form.location}
              onChange={set("location")}
            />
            <Input label={t("farmer.farms.size")} type="number" step="any" min="0.01" required value={form.size} onChange={set("size")} />
          </div>
          <Button type="submit" icon={Plus} busy={busy}>
            {busy ? t("farmer.farms.adding") : t("farmer.farms.addFarmButton")}
          </Button>
        </form>
      </Card>

      {farms === null ? (
        !error && <Loading />
      ) : farms.length === 0 ? (
        <Card>
          <Empty icon={Tractor} title={t("farmer.farms.empty")} hint={t("farmer.farms.emptyHint")} />
        </Card>
      ) : (
        <div className="space-y-4">
          {farms.map((farm) => (
            <FarmCard key={farm.id} farm={farm} crops={crops} onDeleted={loadFarms} />
          ))}
        </div>
      )}
    </div>
  );
}
