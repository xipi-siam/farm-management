import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { Alert, Card } from "../components/UI";
import { formatDateTime } from "../utils";

const STATUSES = [
  { value: "available", label: "Available" },
  { value: "in_use", label: "In use" },
  { value: "maintenance", label: "Needs maintenance" },
];

export default function WorkerEquipment() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/equipment");
      setItems(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function changeStatus(id, status) {
    setError("");
    try {
      await api.put(`/equipment/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Equipment</h2>
        <p className="text-gray-500">Update the status after you use a machine or tool.</p>
      </div>
      <Alert>{error}</Alert>

      <Card>
        {items === null ? (
          !error && <p className="text-sm text-gray-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-500">No equipment has been added yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-gray-500">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="pr-4">Status</th>
                  <th>Last used</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 pr-4 font-medium">{item.name}</td>
                    <td className="pr-4">
                      <select
                        value={item.status}
                        onChange={(e) => changeStatus(item.id, e.target.value)}
                        className="rounded border bg-white px-2 py-1"
                      >
                        {STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="text-gray-500">
                      {item.last_used ? formatDateTime(item.last_used) : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}