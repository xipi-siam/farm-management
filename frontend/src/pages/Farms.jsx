import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { Alert, Button, Card, Input } from "../components/UI";
import { formatDate } from "../utils";

function FieldForm({ farmId, crops, onAdded }) {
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
    <form onSubmit={submit} className="mt-3 space-y-3 rounded bg-gray-50 p-3">
      <p className="text-sm font-medium">Add a field</p>
      <Alert>{error}</Alert>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="Field name" required value={form.name} onChange={set("name")} />
        <Input label="Area" type="number" step="any" min="0.01" required value={form.area} onChange={set("area")} />
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Crop</span>
          <select
            value={form.crop_id}
            onChange={set("crop_id")}
            className="w-full rounded border bg-white px-3 py-2 focus:border-green-600 focus:outline-none"
          >
            <option value="">Not planted yet</option>
            {crops.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <Input label="Planting date" type="date" value={form.planting_date} onChange={set("planting_date")} />
      </div>
      <Button type="submit" busy={busy}>{busy ? "Adding..." : "Add field"}</Button>
    </form>
  );
}

function FarmCard({ farm, crops, onDeleted }) {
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

  async function deleteField(id) {
    if (!window.confirm("Delete this field?")) return;
    setError("");
    try {
      await api.delete(`/fields/${id}`);
      loadFields();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function deleteFarm() {
    if (!window.confirm(`Delete farm "${farm.name}"?`)) return;
    setError("");
    try {
      await api.delete(`/farms/${farm.id}`);
      onDeleted();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold">{farm.name}</h3>
          <p className="text-sm text-gray-500">{farm.location} - size {farm.size}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={toggle}>{open ? "Hide fields" : "Show fields"}</Button>
          <Button variant="danger" onClick={deleteFarm}>Delete</Button>
        </div>
      </div>

      {error && <div className="mt-3"><Alert>{error}</Alert></div>}

      {open && (
        <div className="mt-4">
          {fields === null ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : fields.length === 0 ? (
            <p className="text-sm text-gray-500">No fields yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-gray-500">
                  <tr>
                    <th className="py-2 pr-4">Field</th>
                    <th className="pr-4">Crop</th>
                    <th className="pr-4">Area</th>
                    <th className="pr-4">Planted</th>
                    <th />
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {fields.map((f) => (
                    <tr key={f.id}>
                      <td className="py-2 pr-4">{f.name} <span className="text-gray-400">#{f.id}</span></td>
                      <td className="pr-4">{f.crop ? f.crop.name : "-"}</td>
                      <td className="pr-4">{f.area}</td>
                      <td className="pr-4">{f.planting_date ? formatDate(f.planting_date) : "-"}</td>
                      <td className="text-right">
                        <Button variant="danger" onClick={() => deleteField(f.id)}>Delete</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <FieldForm farmId={farm.id} crops={crops} onAdded={loadFields} />
        </div>
      )}
    </Card>
  );
}

export default function Farms() {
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
      <h2 className="text-2xl font-semibold">My Farms</h2>
      <Alert>{error}</Alert>

      <Card title="Add a farm">
        <form onSubmit={addFarm} className="grid gap-3 sm:grid-cols-4 sm:items-end">
          <Input label="Farm name" required minLength={2} value={form.name} onChange={set("name")} />
          <Input label="Location" required minLength={2} value={form.location} onChange={set("location")} />
          <Input label="Size" type="number" step="any" min="0.01" required value={form.size} onChange={set("size")} />
          <Button type="submit" busy={busy}>{busy ? "Adding..." : "Add farm"}</Button>
        </form>
      </Card>

      {farms === null ? (
        <p className="text-gray-500">Loading...</p>
      ) : farms.length === 0 ? (
        <p className="text-gray-500">You have no farms yet. Add your first one above.</p>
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