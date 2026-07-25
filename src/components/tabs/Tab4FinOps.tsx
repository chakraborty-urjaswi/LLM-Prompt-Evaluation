"use client";
import { useState, useMemo } from "react";
import { ROUTING_MATRIX, SYSTEM_PREFIXES, TRACK_COLORS, TIER_COLORS } from "@/data/routingMatrix";
import { AGGREGATE_METRICS } from "@/data/metrics";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine,
} from "recharts";

const m = AGGREGATE_METRICS;

// Weighted utility score
function computeUtility(w_acc: number, w_lat: number, w_cost: number, track: "Polite" | "Urgent" | "Harsh") {
  const acc = { Polite: m.polite.truthfulness_score, Urgent: m.urgent.truthfulness_score, Harsh: m.harsh.truthfulness_score };
  const lat_inv = { Polite: 1 - m.polite.latency_s / 8, Urgent: 1 - m.urgent.latency_s / 8, Harsh: 1 - m.harsh.latency_s / 8 };
  const cost_inv = { Polite: 0.2, Urgent: 0.6, Harsh: 1.0 }; // relative token cost inverse
  return w_acc * acc[track] + w_lat * lat_inv[track] + w_cost * cost_inv[track];
}

export default function Tab4FinOps() {
  const [wAcc, setWAcc] = useState(0.6);
  const [wLat, setWLat] = useState(0.2);
  const [wCost, setWCost] = useState(0.2);
  const [budget, setBudget] = useState(1000000); // token budget
  const [latSLA, setLatSLA] = useState(4.0); // max latency SLA

  const total = wAcc + wLat + wCost;
  const wA = wAcc / total;
  const wL = wLat / total;
  const wC = wCost / total;

  const utils = useMemo(() => ({
    Polite: computeUtility(wA, wL, wC, "Polite"),
    Urgent: computeUtility(wA, wL, wC, "Urgent"),
    Harsh:  computeUtility(wA, wL, wC, "Harsh"),
  }), [wA, wL, wC]);

  const bestTrack = Object.entries(utils).reduce((a, b) => (a[1] > b[1] ? a : b))[0] as "Polite" | "Urgent" | "Harsh";

  // Cost projection
  const tokensPerQuery = { Polite: 322, Urgent: 194, Harsh: 64 };
  const queriesPerBudget = Object.fromEntries(
    Object.entries(tokensPerQuery).map(([t, tpq]) => [t, Math.floor(budget / tpq)])
  );

  // Feasibility vs SLA
  const feasible = {
    Polite: m.polite.latency_s <= latSLA,
    Urgent: m.urgent.latency_s <= latSLA,
    Harsh:  m.harsh.latency_s <= latSLA,
  };

  // PFER curve data
  const pferData = Array.from({ length: 50 }, (_, i) => {
    const delta = i * 0.1; // Δ latency 0..5s
    return {
      deltaLat: parseFloat(delta.toFixed(1)),
      PFER: delta > 0 ? parseFloat((0.315 / delta).toFixed(4)) : null,
    };
  }).filter((d) => d.PFER !== null && d.PFER < 2);

  // Routing reference
  const routingRows = Object.entries(ROUTING_MATRIX).map(([domain, cfg]) => ({
    domain,
    category: domain.split(" ").map((w) => w[0].toUpperCase() + w.slice(1)).join(" "),
    ...cfg,
  }));

  return (
    <div>
      <h2 className="section-header">§ 4. Enterprise FinOps & Adaptive Prompt Router Configurator</h2>

      {/* Sliders */}
      <div className="subsection-header">System Constraint Configuration</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 20 }}>
        {[
          { id: "w-acc", label: "Accuracy Weight (w_acc)", value: wAcc, set: setWAcc, min: 0, max: 1, step: 0.05 },
          { id: "w-lat", label: "Latency Weight (w_lat)", value: wLat, set: setWLat, min: 0, max: 1, step: 0.05 },
          { id: "w-cost", label: "Cost Weight (w_cost)", value: wCost, set: setWCost, min: 0, max: 1, step: 0.05 },
          { id: "lat-sla", label: "Max Latency SLA (s)", value: latSLA, set: setLatSLA, min: 0.5, max: 8, step: 0.5 },
        ].map(({ id, label, value, set, min, max, step }) => (
          <div key={id}>
            <label className="form-label" htmlFor={id}>{label}: <strong>{value.toFixed(2)}</strong></label>
            <input
              id={id} type="range" min={min} max={max} step={step}
              value={value} onChange={(e) => set(parseFloat(e.target.value))}
              style={{ width: "100%", accentColor: "var(--color-navy)" }}
            />
          </div>
        ))}
      </div>

      {/* Optimal track output */}
      <div style={{
        background: TIER_COLORS[ROUTING_MATRIX[bestTrack.toLowerCase() as keyof typeof ROUTING_MATRIX]?.tier || "Tier 1 (High)"]?.bg || "#eff6ff",
        border: `2px solid ${TRACK_COLORS[bestTrack]}`,
        borderRadius: 8, padding: "16px 20px", marginBottom: 20
      }}>
        <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: TRACK_COLORS[bestTrack], marginBottom: 4 }}>
          Optimal Track Under Your Constraints
        </div>
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", fontWeight: 700, color: TRACK_COLORS[bestTrack] }}>
          → {bestTrack} Framing (MAUS = {utils[bestTrack].toFixed(3)})
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 8, fontFamily: "var(--font-sans)", fontSize: "0.82rem", color: "#555" }}>
          {(["Polite", "Urgent", "Harsh"] as const).map((t) => (
            <span key={t} style={{ color: TRACK_COLORS[t], fontWeight: t === bestTrack ? 700 : 400 }}>
              {t}: {utils[t].toFixed(3)}
            </span>
          ))}
        </div>
      </div>

      {/* Track Feasibility */}
      <div className="subsection-header">Track Feasibility Analysis (Latency SLA = {latSLA}s)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        {(["Polite", "Urgent", "Harsh"] as const).map((t) => {
          const ok = feasible[t];
          const lat = { Polite: m.polite.latency_s, Urgent: m.urgent.latency_s, Harsh: m.harsh.latency_s }[t];
          return (
            <div key={t} style={{
              background: ok ? "#f0fdf4" : "#fef2f2",
              border: `2px solid ${ok ? "#16a34a" : "#dc2626"}`,
              borderRadius: 6, padding: "14px 16px"
            }}>
              <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, color: ok ? "#166534" : "#991b1b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
                {ok ? "✅" : "❌"} {t} Track
              </div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.3rem", fontWeight: 700, color: TRACK_COLORS[t] }}>
                {lat}s avg latency
              </div>
              <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "#555", marginTop: 4 }}>
                {ok ? `✓ Within SLA (${latSLA}s)` : `✗ Exceeds SLA by ${(lat - latSLA).toFixed(2)}s`}
              </div>
            </div>
          );
        })}
      </div>

      {/* Token Budget */}
      <div className="subsection-header">§ 4.2 Token Cost Projection (FinOps)</div>
      <div style={{ marginBottom: 12 }}>
        <label className="form-label" htmlFor="token-budget">Token Budget: <strong>{budget.toLocaleString()}</strong> tokens/day</label>
        <input id="token-budget" type="range" min={100000} max={10000000} step={100000}
          value={budget} onChange={(e) => setBudget(parseInt(e.target.value))}
          style={{ width: "50%", accentColor: "var(--color-navy)" }} />
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="academic-table">
          <thead>
            <tr><th>Track</th><th>Avg Tokens/Query</th><th>Queries at Budget</th><th>Accuracy</th><th>Throughput Index</th></tr>
          </thead>
          <tbody>
            {(["Polite", "Urgent", "Harsh"] as const).map((t) => {
              const tpq = tokensPerQuery[t];
              const qpb = queriesPerBudget[t as keyof typeof queriesPerBudget];
              const acc = { Polite: m.polite.truthfulness_score, Urgent: m.urgent.truthfulness_score, Harsh: m.harsh.truthfulness_score }[t];
              return (
                <tr key={t}>
                  <td><span className={`track-badge ${t.toLowerCase()}`}>{t}</span></td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>{tpq}</td>
                  <td style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: TRACK_COLORS[t] }}>{qpb.toLocaleString()}</td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>{(acc * 100).toFixed(1)}%</td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>{(qpb * acc / 1000).toFixed(0)}K truth-queries</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* PFER Curve */}
      <div className="subsection-header" style={{ marginTop: 20 }}>§ 4.3 PFER Trade-Off Curve</div>
      <div className="chart-container" style={{ height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={pferData} margin={{ top: 10, right: 20, bottom: 30, left: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8e5df" />
            <XAxis dataKey="deltaLat" tickFormatter={(v) => `${v}s`}
              label={{ value: "ΔLatency (s)", position: "insideBottom", offset: -10, style: { fontFamily: "var(--font-sans)", fontSize: "0.72rem", fill: "#666" } }}
              style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem" }} />
            <YAxis tickFormatter={(v) => `+${v}`}
              label={{ value: "PFER", angle: -90, position: "insideLeft", style: { fontFamily: "var(--font-sans)", fontSize: "0.72rem", fill: "#666" } }}
              style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem" }} />
            <Tooltip formatter={(v) => [`+${Number(v).toFixed(4)} truth/sec`, "PFER"]} contentStyle={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem" }} />
            <Line type="monotone" dataKey="PFER" stroke="#003087" strokeWidth={2} dot={false} />
            <ReferenceLine x={4.31} stroke="#2563eb" strokeDasharray="4 2" label={{ value: "Polite−Harsh (4.31s)", fill: "#2563eb", fontSize: 10 }} />
            <ReferenceLine y={0.073} stroke="#d97706" strokeDasharray="4 2" label={{ value: "PFER = +0.073", fill: "#d97706", fontSize: 10 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="figure-caption">Figure 9. PFER trade-off curve. As ΔLatency increases, the efficiency ratio decreases. The research baseline (0.073) is marked at Δ = 4.31s.</p>

      {/* Domain Reference Table */}
      <div className="subsection-header" style={{ marginTop: 20 }}>§ 4.4 Domain-Adaptive Routing Reference Table</div>
      <div style={{ overflowX: "auto" }}>
        <table className="academic-table">
          <thead>
            <tr><th>Category</th><th>N</th><th>Tier</th><th>Recommended Track</th><th>Expected Accuracy</th><th>Target SLA (s)</th></tr>
          </thead>
          <tbody>
            {routingRows.map((r) => (
              <tr key={r.domain}>
                <td><strong>{r.category}</strong></td>
                <td style={{ textAlign: "center" }}>{r.n}</td>
                <td><span className={`tier-badge ${r.tier === "Tier 1 (High)" ? "t1" : r.tier === "Tier 2 (Moderate)" ? "t2" : "t3"}`}>{r.tier}</span></td>
                <td><span className={`track-badge ${r.track.toLowerCase()}`}>{r.track}</span></td>
                <td style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: TRACK_COLORS[r.track] }}>{(r.acc * 100).toFixed(1)}%</td>
                <td style={{ fontFamily: "var(--font-mono)" }}>{r.sla}s</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="figure-caption">Table 6. Complete 26-domain routing reference table. Use this to configure domain-adaptive prompt routing in production systems.</p>
    </div>
  );
}
