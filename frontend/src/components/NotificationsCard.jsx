import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { formatDateTime } from "../utils";
import { Alert, Button, Card } from "./UI";

export default function NotificationsCard() {
  const [notes, setNotes] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/notifications");
      setNotes(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function markAllRead() {
    await api.put("/notifications/read-all");
    load();
  }

  const unread = notes ? notes.filter((n) => !n.is_read).length : 0;

  return (
    <Card
      title={`Notifications${unread ? ` (${unread} new)` : ""}`}
      action={
        unread > 0 && (
          <Button variant="ghost" onClick={markAllRead}>Mark all read</Button>
        )
      }
    >
      <Alert>{error}</Alert>
      {notes === null ? (
        !error && <p className="text-sm text-gray-500">Loading...</p>
      ) : notes.length === 0 ? (
        <p className="text-sm text-gray-500">No notifications yet.</p>
      ) : (
        <ul className="divide-y text-sm">
          {notes.slice(0, 8).map((n) => (
            <li key={n.id} className="py-2">
              <p className={n.is_read ? "text-gray-600" : "font-medium"}>{n.message}</p>
              <p className="text-xs text-gray-400">{formatDateTime(n.created_at)}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}