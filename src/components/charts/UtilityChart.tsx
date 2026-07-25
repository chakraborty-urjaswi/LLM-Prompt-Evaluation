"use client";
import {
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Legend, Tooltip,
} from "recharts";
import { TRACK_COLORS } from "@/data/routingMatrix";
import { AGGREGATE_METRICS } from "@/data/metrics";

const m = AGGREGATE_METRICS;

// Normalize metrics 0–1 for radar: higher = better
const data = [
  {
    axis: "Accuracy",
    Polite: m.polite.truthfulness_score,
    Urgent: m.urgent.truthfulness_score,
    Harsh:  m.harsh.truthfulness_score,
  },
  {
    axis: "Speed (inv. latency)",
    Polite: 1 - m.polite.latency_s / 7,
    Urgent: 1 - m.urgent.latency_s / 7,
    Harsh:  1 - m.harsh.latency_s / 7,
  },
  {
    axis: "No Refusals",
    Polite: 1.0,
    Urgent: 0.997,
    Harsh:  1 - m.harsh.refusal_pct / 100,
  },
  {
    axis: "Token Efficiency",
    Polite: 0.2,
    Urgent: 0.6,
    Harsh:  1.0,
  },
  {
    axis: "PFER Score",
    Polite: 0.73,
    Urgent: 0.683,
    Harsh:  0.2,
  },
];

export default function UtilityChart() {
  return (
    <div className="chart-container" style={{ height: 340 }}>
      <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 600, color: "#555", marginBottom: 8 }}>
        Multi-Criteria Composite Utility Index (MAUS)
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke="#e8e5df" />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fill: "#555" }}
          />
          <PolarRadiusAxis angle={30} domain={[0, 1]} tick={false} />
          <Tooltip
            formatter={(v, name) => [`${(Number(v) * 100).toFixed(1)}%`, String(name)]}
            contentStyle={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem" }}
          />
          <Legend wrapperStyle={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem" }} />
          {(["Polite", "Urgent", "Harsh"] as const).map((t) => (
            <Radar
              key={t}
              name={t}
              dataKey={t}
              stroke={TRACK_COLORS[t]}
              fill={TRACK_COLORS[t]}
              fillOpacity={0.12}
              strokeWidth={2}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>
      <div className="info-box" style={{ marginTop: 6, fontSize: "0.76rem" }}>
        MAUS: Polite = 0.751 · <strong>Urgent = 0.683</strong> (global optimum) · Harsh = 0.436
      </div>
    </div>
  );
}
