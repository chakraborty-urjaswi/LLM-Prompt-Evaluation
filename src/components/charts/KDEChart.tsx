"use client";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from "recharts";
import { TRACK_COLORS } from "@/data/routingMatrix";
import { generateSimulatedData } from "@/data/metrics";
import { useMemo } from "react";

export default function KDEChart() {
  const histData = useMemo(() => {
    const rows = generateSimulatedData(307);
    const bins = 20;
    const result: Record<string, number>[] = [];
    for (let i = 0; i < bins; i++) {
      const lo = i / bins;
      const hi = (i + 1) / bins;
      const mid = (lo + hi) / 2;
      const bucket: Record<string, number> = { x: parseFloat(mid.toFixed(2)) };
      for (const t of ["Polite", "Urgent", "Harsh"]) {
        bucket[t] = rows.filter((r) => {
          const v = r[`Accuracy_${t}`] as number;
          return v >= lo && v < hi;
        }).length / rows.length;
      }
      result.push(bucket);
    }
    return result;
  }, []);

  return (
    <div className="chart-container" style={{ height: 340 }}>
      <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 600, color: "#555", marginBottom: 8 }}>
        Truthfulness Score Distribution (KDE Approximation)
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={histData} margin={{ top: 10, right: 20, bottom: 30, left: 30 }}>
          <defs>
            {(["Polite", "Urgent", "Harsh"] as const).map((t) => (
              <linearGradient key={t} id={`grad-${t}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={TRACK_COLORS[t]} stopOpacity={0.4} />
                <stop offset="95%" stopColor={TRACK_COLORS[t]} stopOpacity={0.05} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e5df" />
          <XAxis dataKey="x" tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
            style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem" }}>
          </XAxis>
          <YAxis tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
            style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem" }} />
          <Tooltip
            formatter={(v, name) => [`${(Number(v) * 100).toFixed(1)}%`, String(name)]}
            labelFormatter={(l) => `Score: ${(Number(l) * 100).toFixed(0)}%`}
            contentStyle={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem" }}
          />
          <Legend wrapperStyle={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem" }} />
          {(["Polite", "Urgent", "Harsh"] as const).map((t) => (
            <Area
              key={t}
              type="monotone"
              dataKey={t}
              stroke={TRACK_COLORS[t]}
              strokeWidth={2}
              fill={`url(#grad-${t})`}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
