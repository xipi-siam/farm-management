import { Megaphone } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import { Alert, Button, Card, Empty, Input, List, ListItem, Loading, PageHeader, Textarea } from "../components/UI";
import { useI18n } from "../i18n";
import { formatDateTime } from "../utils";

export default function OfficerAdvisories() {
  const { user } = useAuth();
  const { t } = useI18n();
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
      setSuccess(t("officer.advisories.published"));
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm(t("officer.advisories.confirmDelete"))) return;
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
      <PageHeader title={t("officer.advisories.title")} subtitle={t("officer.advisories.subtitle")} />

      <Card title={t("officer.advisories.newTitle")}>
        <form onSubmit={publish} className="max-w-2xl space-y-4">
          <Input
            label={t("officer.advisories.fieldTitle")}
            required
            minLength={3}
            maxLength={200}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Textarea
            label={t("officer.advisories.fieldMessage")}
            required
            minLength={3}
            maxLength={5000}
            rows={4}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <Alert>{error}</Alert>
          <Alert kind="success">{success}</Alert>
          <Button type="submit" busy={busy} icon={Megaphone}>
            {busy ? t("officer.advisories.publishing") : t("officer.advisories.publish")}
          </Button>
        </form>
      </Card>

      <Card flush title={t("officer.advisories.listTitle")}>
        {advisories === null ? (
          <Loading />
        ) : advisories.length === 0 ? (
          <Empty icon={Megaphone} title={t("officer.advisories.empty")} hint={t("officer.advisories.emptyHint")} />
        ) : (
          <List>
            {advisories.map((a) => (
              <ListItem key={a.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-ink">{a.title}</p>
                  <p className="mt-0.5 whitespace-pre-line break-words text-body">{a.content}</p>
                  <p className="mt-1 text-xs text-muted">{formatDateTime(a.created_at)}</p>
                </div>
                {(user.role === "admin" || a.officer_id === user.id) && (
                  <Button variant="danger" className="shrink-0" onClick={() => remove(a.id)}>
                    {t("actions.delete")}
                  </Button>
                )}
              </ListItem>
            ))}
          </List>
        )}
      </Card>
    </div>
  );
}
