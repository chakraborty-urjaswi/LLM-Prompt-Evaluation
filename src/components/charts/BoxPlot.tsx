"use client";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell,
  CartesianGrid, Tooltip, ReferenceLine,
} from "recharts";
import { AGGREGATE_METRICS } from "@/data/metrics";
import { TRACK_COLORS } from "@/data/routingMatrix";

const data = [
  { name: "Polite", "Word Count": AGGREGATE_METRICS.polite.mean_word_count, fill: TRACK_COLORS.Polite },
  { name: "Urgent", "Word Count": AGGREGATE_METRICS.urgent.mean_word_count, fill: TRACK_COLORS.Urgent },
  { name: "Harsh",  "Word Count": AGGREGATE_METRICS.harsh.mean_word_count,  fill: TRACK_COLORS.Harsh  },
];

export default function BoxPlot() {
  return (
    <div className="chart-container" style={{ height: 340 }}>
      <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 600, color: "#555", marginBottom: 8 }}>
        Token Bloat — Mean Word Count by Framing Track
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 20, bottom: 20, left: 30 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e5df" />
          <XAxis dataKey="name" style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem" }} />
          <YAxis tickFormatter={(v) => `${v}w`} style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem" }} />
          <Tooltip
            formatter={(v) => [`${Number(v).toFixed(1)} words`, "Mean Word Count"]}
            contentStyle={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem" }}
          />
          <Bar dataKey="Word Count" radius={[4, 4, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.fill} />
            ))}
          </Bar>
          <ReferenceLine
            y={64.1}
            stroke={TRACK_COLORS.Harsh}
            strokeDasharray="4 2"
            label={{ value: "Harsh baseline", position: "insideRight", fill: TRACK_COLORS.Harsh, fontSize: 10, fontFamily: "var(--font-sans)" }}
          />
        </BarChart>
      </ResponsiveContainer>
      <div style={{
        display: "flex", gap: 16, justifyContent: "center", marginTop: 8,
        fontFamily: "var(--font-sans)", fontSize: "0.76rem", color: "#555"
      }}>
        {data.map((d) => (
          <span key={d.name}>
            <span style={{ color: d.fill, fontWeight: 700 }}>●</span> {d.name}: {d["Word Count"]} words
          </span>
        ))}
      </div>
    </div>
  );
}
