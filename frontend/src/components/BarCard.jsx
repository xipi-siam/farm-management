import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Card } from "./UI";

export default function BarCard({ title, data, dataKey, color = "#15803d", counts = true }) {
  const empty = data.length === 0 || data.every((d) => !d[dataKey]);
  return (
    <Card title={title}>
      {empty ? (
        <p className="text-sm text-gray-500">No data yet.</p>
      ) : (
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={!counts} />
              <Tooltip />
              <Bar dataKey={dataKey} fill={color} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}