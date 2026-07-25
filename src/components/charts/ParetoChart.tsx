"use client";
import {
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine, Label,
} from "recharts";
import { generateSimulatedData } from "@/data/metrics";
import { TRACK_COLORS } from "@/data/routingMatrix";
import { useMemo } from "react";

const TRACKS = ["Polite", "Urgent", "Harsh"] as const;

export default function ParetoChart() {
  const data = useMemo(() => {
    const rows = generateSimulatedData(307);
    return TRACKS.map((t) => ({
      track: t,
      points: rows.map((r) => ({
        latency: 0.3 + (r[`WordCount_${t}`] as number) / 60,
        accuracy: r[`Accuracy_${t}`] as number,
      })),
      mean: {
        latency: 0.3 + rows.reduce((s, r) => s + (r[`WordCount_${t}`] as number), 0) / rows.length / 60,
        accuracy: rows.reduce((s, r) => s + (r[`Accuracy_${t}`] as number), 0) / rows.length,
      },
    }));
  }, []);

  return (
    <div className="chart-container" style={{ height: 340 }}>
      <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 600, color: "#555", marginBottom: 8 }}>
        Accuracy vs. Latency — Pareto Frontier
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 10, right: 20, bottom: 40, left: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e5df" />
          <XAxis dataKey="latency" type="number" domain={[0.2, 12]} name="Latency (s)"
            tickFormatter={(v) => `${v.toFixed(1)}s`}
            style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem" }}>
            <Label value="Estimated Latency (seconds)" offset={-10} position="insideBottom" style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fill: "#666" }} />
          </XAxis>
          <YAxis dataKey="accuracy" type="number" domain={[0, 1.05]} name="Accuracy"
            tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
            style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem" }} />
          <Tooltip
            formatter={(v, name) => [
              String(name) === "accuracy" ? `${(Number(v) * 100).toFixed(1)}%` : `${Number(v).toFixed(2)}s`,
              String(name),
            ]}
            contentStyle={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem" }}
          />
          <Legend
            wrapperStyle={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", paddingTop: 8 }}
          />
          {data.map(({ track, points }) => (
            <Scatter
              key={track}
              name={`${track} (raw)`}
              data={points}
              fill={TRACK_COLORS[track]}
              opacity={0.3}
              r={3}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
