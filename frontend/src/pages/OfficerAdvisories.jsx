import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import { Alert, Button, Card, Input } from "../components/UI";
import { formatDateTime } from "../utils";

export default function OfficerAdvisories() {
  const { user } = useAuth();
  const [advisories, setAdvisories] = useState(null);
  const [form, setForm] = useState({ title: "", content: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/advisories");
      setAdvisories(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function publish(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await api.post("/advisories", form);
      setForm({ title: "", content: "" });
      setSuccess("Advisory published. All farmers were notified.");
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this advisory?")) return;
    setError("");
    try {
      await api.delete(`/advisories/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Advisories</h2>

      <Card title="Publish a new advisory">
        <form onSubmit={publish} className="space-y-3">
          <Input
            label="Title"
            required
            minLength={3}
            maxLength={200}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Message</span>
            <textarea
              required
              minLength={3}
              maxLength={5000}
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm focus:border-green-600 focus:outline-none"
            />
          </label>
          <Alert>{error}</Alert>
          <Alert kind="success">{success}</Alert>
          <Button type="submit" busy={busy}>{busy ? "Publishing..." : "Publish advisory"}</Button>
        </form>
      </Card>

      <div className="space-y-3">
        <h3 className="font-semibold">Published advisories</h3>
        {advisories === null ? (
          <p className="text-gray-500">Loading...</p>
        ) : advisories.length === 0 ? (
          <p className="text-gray-500">Nothing published yet.</p>
        ) : (
          advisories.map((a) => (
            <Card key={a.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium">{a.title}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-gray-600">{a.content}</p>
                  <p className="mt-2 text-xs text-gray-400">{formatDateTime(a.created_at)}</p>
                </div>
                {(user.role === "admin" || a.officer_id === user.id) && (
                  <Button variant="danger" onClick={() => remove(a.id)}>Delete</Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}