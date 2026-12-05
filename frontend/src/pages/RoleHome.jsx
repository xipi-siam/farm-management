import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import { ROLE_LABEL } from "../roles";

export default function RoleHome() {
  const { user } = useAuth();
  const [farms, setFarms] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/farms")
      .then((res) => setFarms(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold">Welcome, {user.name}</h2>
      <p className="mt-1 text-gray-500">{ROLE_LABEL[user.role]} dashboard</p>

      <div className="mt-6 max-w-sm rounded-lg border bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">Farms visible to you</p>
        {error ? (
          <p className="mt-1 text-red-600">{error}</p>
        ) : (
          <p className="mt-1 text-3xl font-bold text-green-700">
            {farms === null ? "..." : farms.length}
          </p>
        )}
      </div>
    </div>
  );
}