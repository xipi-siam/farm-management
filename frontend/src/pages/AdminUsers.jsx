import { SearchX, UserPlus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import {
  Alert, Button, Card, Empty, Input, Loading, PageHeader, Select, StatusBadge, Table, Td, Th,
} from "../components/UI";
import { useI18n } from "../i18n";
import { ROLES } from "../roles";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const { t } = useI18n();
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
      setSuccess(t("admin.users.created", { email: form.email }));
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

  const roleOptions = ROLES.map((r) => <option key={r} value={r}>{t(`roles.${r}`)}</option>);

  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.users.title")} subtitle={t("admin.users.subtitle")} />

      <Card title={t("admin.users.createTitle")}>
        <form onSubmit={create} className="space-y-4">
          <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input label={t("admin.users.name")} required minLength={2} value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label={t("admin.users.email")} type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label={t("admin.users.password")} hint={t("admin.users.passwordHint")}
              type="text" required minLength={6} maxLength={72} value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <Select label={t("admin.users.role")} value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {roleOptions}
            </Select>
          </div>
          <Button type="submit" icon={UserPlus} busy={busy}>
            {busy ? t("admin.users.creating") : t("admin.users.create")}
          </Button>
        </form>
      </Card>

      <Alert>{error}</Alert>
      <Alert kind="success">{success}</Alert>

      <Card
        flush
        title={t("admin.users.listTitle")}
        action={users !== null && (
          <span className="text-sm tabular-nums text-muted">
            {t("admin.users.count", { shown: shown.length, total: users.length })}
          </span>
        )}
      >
        <div className="flex flex-col gap-3 border-b border-line px-4 py-3 sm:flex-row sm:px-5">
          <div className="sm:w-72">
            <Input type="search" aria-label={t("admin.users.search")} placeholder={t("admin.users.search")}
              value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="sm:w-52">
            <Select aria-label={t("admin.users.filterRole")} value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">{t("admin.users.allRoles")}</option>
              {roleOptions}
            </Select>
          </div>
        </div>

        {users === null ? (
          <Loading />
        ) : shown.length === 0 ? (
          <Empty icon={SearchX} title={t("admin.users.noMatch")} hint={t("admin.users.noMatchHint")} />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>{t("admin.users.colName")}</Th>
                <Th>{t("admin.users.colEmail")}</Th>
                <Th>{t("admin.users.colRole")}</Th>
                <Th>{t("admin.users.colStatus")}</Th>
                <Th right><span className="sr-only">{t("admin.users.colActions")}</span></Th>
              </tr>
            </thead>
            <tbody>
              {shown.map((u) => {
                const isMe = u.id === me.id;
                return (
                  <tr key={u.id}>
                    <Td className={`whitespace-nowrap font-medium ${u.is_active ? "text-ink" : "text-muted"}`}>
                      {u.name}
                      {isMe && (
                        <span className="ml-2 rounded-full bg-sunken px-2 py-0.5 text-xs font-medium text-muted">
                          {t("admin.users.you")}
                        </span>
                      )}
                    </Td>
                    <Td className={u.is_active ? "" : "text-muted"}>{u.email}</Td>
                    <Td>
                      <Select aria-label={t("admin.users.roleOf", { name: u.name })} value={u.role} disabled={isMe}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                        className="min-h-9 min-w-40 py-1 text-sm">
                        {roleOptions}
                      </Select>
                    </Td>
                    <Td><StatusBadge status={u.is_active ? "active" : "inactive"} /></Td>
                    <Td right className="whitespace-nowrap">
                      {!isMe && (
                        <Button size="sm" className="min-h-9" variant={u.is_active ? "danger" : "ghost"}
                          onClick={() => toggleActive(u)}>
                          {u.is_active ? t("admin.users.deactivate") : t("admin.users.activate")}
                        </Button>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
