"use client";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, Cell,
} from "recharts";
import { CATEGORY_ACCURACY } from "@/data/metrics";
import { TRACK_COLORS } from "@/data/routingMatrix";

interface Props {
  selectedCategories?: string[];
}

export default function HeatmapChart({ selectedCategories }: Props) {
  const data = selectedCategories && selectedCategories.length > 0
    ? CATEGORY_ACCURACY.filter((c) => selectedCategories.includes(c.category))
    : CATEGORY_ACCURACY.slice(0, 10); // default top 10 by N

  const chartData = data.map((c) => ({
    name: c.category.length > 14 ? c.category.slice(0, 13) + "…" : c.category,
    fullName: c.category,
    Δ: parseFloat((c.polite - c.harsh).toFixed(3)),
  }));

  return (
    <div className="chart-container" style={{ height: 340 }}>
      <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 600, color: "#555", marginBottom: 8 }}>
        Δ Accuracy (Polite − Harsh) per Domain
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 40, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e5df" horizontal={false} />
          <XAxis type="number" domain={[0, 0.7]} tickFormatter={(v) => `+${(v * 100).toFixed(0)}%`}
            style={{ fontFamily: "var(--font-sans)", fontSize: "0.7rem" }} />
          <YAxis type="category" dataKey="name" width={130} tick={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem" }} />
          <Tooltip
            formatter={(v) => [`+${(Number(v) * 100).toFixed(1)}%`, "Δ Polite−Harsh"]}
            labelFormatter={(l) => chartData.find((d) => d.name === l)?.fullName || l}
            contentStyle={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem" }}
          />
          <Bar dataKey="Δ" radius={[0, 3, 3, 0]}>
            {chartData.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.Δ >= 0.3 ? TRACK_COLORS.Polite : entry.Δ >= 0.18 ? TRACK_COLORS.Urgent : TRACK_COLORS.Harsh}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
