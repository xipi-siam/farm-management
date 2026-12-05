import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import { Alert, Button, Card, Input } from "../components/UI";
import { ROLE_LABEL } from "../roles";

const ROLES = ["farmer", "manager", "officer", "worker", "admin"];

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "worker" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/users");
      setUsers(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await api.post("/users", form);
      setSuccess(`Account created for ${form.email}.`);
      setForm({ name: "", email: "", password: "", role: form.role });
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(id, role) {
    setError("");
    setSuccess("");
    try {
      await api.put(`/users/${id}/role`, { role });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function toggleActive(u) {
    setError("");
    setSuccess("");
    try {
      await api.put(`/users/${u.id}/active`, { is_active: !u.is_active });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const shown = (users || []).filter((u) => {
    const text = `${u.name} ${u.email}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (roleFilter === "all" || u.role === roleFilter);
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Users</h2>

      <Card title="Create an account">
        <form onSubmit={create} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input label="Full name" required minLength={2} value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Email" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Password" type="text" required minLength={6} maxLength={72} value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Role</span>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded border bg-white px-3 py-2">
                {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </label>
          </div>
          <Button type="submit" busy={busy}>{busy ? "Creating..." : "Create account"}</Button>
        </form>
      </Card>

      <Alert>{error}</Alert>
      <Alert kind="success">{success}</Alert>

      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <input
            placeholder="Search name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64 rounded border px-3 py-2 text-sm focus:border-green-600 focus:outline-none"
          />
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded border bg-white px-3 py-2 text-sm">
            <option value="all">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
        </div>

        {users === null ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : shown.length === 0 ? (
          <p className="text-sm text-gray-500">No users match.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-gray-500">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="pr-4">Email</th>
                  <th className="pr-4">Role</th>
                  <th className="pr-4">Status</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y">
                {shown.map((u) => {
                  const isMe = u.id === me.id;
                  return (
                    <tr key={u.id} className={u.is_active ? "" : "text-gray-400"}>
                      <td className="py-2 pr-4 font-medium">
                        {u.name} {isMe && <span className="text-xs text-gray-400">(you)</span>}
                      </td>
                      <td className="pr-4">{u.email}</td>
                      <td className="pr-4">
                        <select value={u.role} disabled={isMe}
                          onChange={(e) => changeRole(u.id, e.target.value)}
                          className="rounded border bg-white px-2 py-1 disabled:opacity-60">
                          {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                        </select>
                      </td>
                      <td className="pr-4">{u.is_active ? "Active" : "Disabled"}</td>
                      <td className="text-right">
                        {!isMe && (
                          <Button variant={u.is_active ? "danger" : "ghost"} onClick={() => toggleActive(u)}>
                            {u.is_active ? "Disable" : "Enable"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}