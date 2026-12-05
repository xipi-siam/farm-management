import { useEffect, useState } from "react";
import api, { errorMessage } from "./api";

// Loads every field the user can see, as { id, label } options
// such as "Green Valley Farm - North Field".
export function useFieldOptions() {
  const [options, setOptions] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const farms = (await api.get("/farms")).data;
        const lists = await Promise.all(
          farms.map((farm) => api.get(`/farms/${farm.id}/fields`))
        );
        const result = [];
        lists.forEach((res, i) => {
          res.data.forEach((field) =>
            result.push({ id: field.id, label: `${farms[i].name} - ${field.name}` })
          );
        });
        setOptions(result);
      } catch (err) {
        setError(errorMessage(err));
        setOptions([]);
      }
    }
    load();
  }, []);

  return { options, error };
}

export function labelMap(options) {
  return Object.fromEntries((options || []).map((o) => [o.id, o.label]));
}