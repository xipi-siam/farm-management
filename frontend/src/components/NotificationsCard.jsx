import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useI18n } from "../i18n";
import { formatDateTime } from "../utils";
import { Alert, Button, Card, List, ListItem, Loading } from "./UI";

// Pass "notes" and "onRead" when the page already loaded the notifications;
// otherwise the card loads them itself.
export default function NotificationsCard({ notes: given, onRead, limit = 8 }) {
  const { t } = useI18n();
  const [own, setOwn] = useState(null);
  const [error, setError] = useState("");
  const controlled = given !== undefined;

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/notifications");
      setOwn(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    if (!controlled) load();
  }, [controlled, load]);

  async function markAllRead() {
    try {
      await api.put("/notifications/read-all");
      if (controlled) onRead?.();
      else load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const notes = controlled ? given : own;
  const unread = notes ? notes.filter((n) => !n.is_read).length : 0;

  return (
    <Card
      flush
      title={
        <span className="flex items-center gap-2">
          {t("notifications.title")}
          {unread > 0 && (
            <span className="rounded-full bg-accent-solid px-2 py-0.5 text-xs font-medium text-white">
              {t("notifications.unread", { count: unread })}
            </span>
          )}
        </span>
      }
      action={unread > 0 && <Button variant="ghost" size="sm" onClick={markAllRead}>{t("actions.markAllRead")}</Button>}
    >
      {error && <div className="p-4"><Alert>{error}</Alert></div>}
      {notes === null ? (
        !error && <Loading />
      ) : notes.length === 0 ? (
        <p className="px-5 py-6 text-center text-sm text-muted">{t("notifications.empty")}</p>
      ) : (
        <List>
          {notes.slice(0, limit).map((n) => (
            <ListItem key={n.id} className="flex gap-2.5">
              <span
                className={`mt-2 size-1.5 shrink-0 rounded-full ${n.is_read ? "bg-transparent" : "bg-accent"}`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className={n.is_read ? "text-body" : "font-medium text-ink"}>{n.message}</p>
                <p className="text-xs text-muted">{formatDateTime(n.created_at)}</p>
              </div>
            </ListItem>
          ))}
        </List>
      )}
    </Card>
  );
}
