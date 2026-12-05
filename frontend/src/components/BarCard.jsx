import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useI18n } from "../i18n";
import { useGrow } from "../motion";
import { Card } from "./UI";

const AXIS = { fontSize: 12, fill: "var(--color-muted)" };

// Each bar rises from the baseline, one after another.
function RisingBar({ x, y, width, height, fill, index }) {
  const ref = useGrow({ delay: 0.25 + index * 0.07 });
  if (!height || height < 0) return null;
  return <rect ref={ref} x={x} y={y} width={width} height={height} rx={Math.min(8, width / 2, height / 2)} fill={fill} />;
}

export default function BarCard({ title, data, dataKey, color = "var(--color-accent)", counts = true, action }) {
  const { t, num } = useI18n();
  const empty = data.length === 0 || data.every((d) => !d[dataKey]);
  return (
    <Card title={title} action={action}>
      {empty ? (
        <p className="py-6 text-center text-sm text-muted">{t("state.noData")}</p>
      ) : (
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
              <CartesianGrid vertical={false} stroke="var(--color-line)" strokeDasharray="4 4" />
              <XAxis dataKey="name" tick={AXIS} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={!counts} tick={AXIS} tickLine={false} axisLine={false} tickFormatter={num} />
              <Tooltip
                cursor={{ fill: "var(--color-canvas)" }}
                formatter={(value) => num(value)}
                contentStyle={{ borderRadius: 14, border: "1px solid var(--color-line)", background: "var(--color-surface)", color: "var(--color-ink)", boxShadow: "none", fontSize: 13 }}
                itemStyle={{ color: "var(--color-ink)" }}
              />
              <Bar isAnimationActive={false} dataKey={dataKey} fill={color} shape={RisingBar} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
