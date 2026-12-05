import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { Alert, Button, Card, Input } from "../components/UI";

function CropRow({ crop, onChanged, onError }) {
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
    if (!window.confirm(`Delete ${crop.name}?`)) return;
    onError("");
    try {
      await api.delete(`/crops/${crop.id}`);
      onChanged();
    } catch (err) {
      onError(errorMessage(err));
    }
  }

  const cell = "rounded border px-2 py-1 w-full";

  return (
    <tr>
      {editing ? (
        <>
          <td className="py-2 pr-2"><input className={cell} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></td>
          <td className="pr-2"><input className={cell} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></td>
          <td className="pr-2"><input className={cell} value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} /></td>
          <td className="whitespace-nowrap text-right">
            <Button onClick={save}>Save</Button>{" "}
            <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
          </td>
        </>
      ) : (
        <>
          <td className="py-2 pr-4 font-medium">{crop.name}</td>
          <td className="pr-4">{crop.category}</td>
          <td className="pr-4">{crop.season}</td>
          <td className="whitespace-nowrap text-right">
            <Button variant="ghost" onClick={() => setEditing(true)}>Edit</Button>{" "}
            <Button variant="danger" onClick={remove}>Delete</Button>
          </td>
        </>
      )}
    </tr>
  );
}

export default function AdminCrops() {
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
      <h2 className="text-2xl font-semibold">Crops</h2>

      <Card title="Add a crop">
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-4 sm:items-end">
          <Input label="Name" required minLength={2} value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Category" required minLength={2} placeholder="cereal, vegetable..." value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <Input label="Season" required minLength={2} placeholder="Kharif, Rabi..." value={form.season}
            onChange={(e) => setForm({ ...form, season: e.target.value })} />
          <Button type="submit" busy={busy}>{busy ? "Adding..." : "Add crop"}</Button>
        </form>
      </Card>

      <Alert>{error}</Alert>

      <Card>
        {crops === null ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : crops.length === 0 ? (
          <p className="text-sm text-gray-500">No crops yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-gray-500">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="pr-4">Category</th>
                  <th className="pr-4">Season</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y">
                {crops.map((c) => (
                  <CropRow key={c.id} crop={c} onChanged={load} onError={setError} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}