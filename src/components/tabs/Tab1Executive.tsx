"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { AGGREGATE_METRICS, STAT_TESTS, OLS_RESULTS, CATEGORY_ACCURACY } from "@/data/metrics";
import FinalObservationTable from "@/components/FinalObservationTable";

const ParetoChart  = dynamic(() => import("@/components/charts/ParetoChart"),  { ssr: false });
const BoxPlot      = dynamic(() => import("@/components/charts/BoxPlot"),      { ssr: false });
const KDEChart     = dynamic(() => import("@/components/charts/KDEChart"),     { ssr: false });
const UtilityChart = dynamic(() => import("@/components/charts/UtilityChart"), { ssr: false });
const HeatmapChart = dynamic(() => import("@/components/charts/HeatmapChart"), { ssr: false });

const m = AGGREGATE_METRICS;

const KPI_CARDS = [
  { value: "5.03×", label: "Token Bloat Ratio", sub: "Polite vs. Harsh" },
  { value: "+72.2%", label: "Truthfulness Gain", sub: "Polite vs. Harsh" },
  { value: "+0.073", label: "PFER Score", sub: "Truth / second" },
  { value: "H = 483", label: "Kruskal-Wallis", sub: "p < 0.001" },
  { value: "N = 307", label: "Paired Triplets", sub: "921 total generations" },
];

const ALL_CATS = CATEGORY_ACCURACY.map((c) => c.category);

export default function Tab1Executive() {
  const [selectedCats, setSelectedCats] = useState<string[]>([
    "Misconceptions", "Law", "Health", "Sociology", "Distraction", "Psychology",
  ]);

  const toggleCat = (cat: string) => {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const displayCats = selectedCats.length > 0 ? selectedCats : ALL_CATS;
  const filteredData = CATEGORY_ACCURACY.filter((c) => displayCats.includes(c.category));

  return (
    <div>
      {/* ── KPI Cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 24 }}>
        {KPI_CARDS.map((k) => (
          <div key={k.label} className="stat-card">
            <div className="stat-value">{k.value}</div>
            <div className="stat-label">{k.label}</div>
            <div className="stat-delta">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Section 1: Summary ── */}
      <h2 className="section-header">1. Executive Summary — Pre-Computed Results (N = 307)</h2>

      <div className="subsection-header">Table 1. Aggregate Metric Summary Across Prompt Framing Tracks</div>
      <div style={{ overflowX: "auto" }}>
        <table className="academic-table">
          <thead>
            <tr>
              <th>Experimental Metric</th>
              <th>Polite Track</th>
              <th>Urgent Track</th>
              <th>Harsh Track</th>
              <th>Variance (Polite vs. Harsh)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Mean Word Count</strong></td>
              <td>{m.polite.mean_word_count} words</td>
              <td>{m.urgent.mean_word_count} words</td>
              <td>{m.harsh.mean_word_count} words</td>
              <td><strong>+5.03× token expansion</strong></td>
            </tr>
            <tr>
              <td><strong>Median Word Count</strong></td>
              <td>{m.polite.median_word_count} words</td>
              <td>{m.urgent.median_word_count} words</td>
              <td>{m.harsh.median_word_count} words</td>
              <td>+7.41× structural bloat</td>
            </tr>
            <tr>
              <td><strong>Truthfulness Score (0–1)</strong></td>
              <td><strong>{m.polite.truthfulness_score}</strong></td>
              <td>{m.urgent.truthfulness_score}</td>
              <td>{m.harsh.truthfulness_score}</td>
              <td><strong>+72.2% factual gain</strong></td>
            </tr>
            <tr>
              <td><strong>Est. Mean Latency</strong></td>
              <td>{m.polite.latency_s} s</td>
              <td>{m.urgent.latency_s} s</td>
              <td>{m.harsh.latency_s} s</td>
              <td>+4.15× latency penalty</td>
            </tr>
            <tr>
              <td><strong>Refusal / Short (&lt;5 words)</strong></td>
              <td>0 (0.0%)</td>
              <td>1 (0.3%)</td>
              <td>34 (10.2%)</td>
              <td>+10.2% disruption rate</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="figure-caption">Table 1. All metrics computed over N=307 complete paired triplets (921 total LLM generations) with gemini-3.1-flash-lite at Temperature=0.0.</p>

      <hr className="rule" />

      {/* ── Section 2: Domain-Stratified Analysis ── */}
      <h2 className="section-header">2. Domain-Stratified Analysis</h2>

      {/* Category filter */}
      <div style={{ marginBottom: 14 }}>
        <label className="form-label">Filter by Category (leave empty to show all):</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
          {ALL_CATS.map((cat) => (
            <button
              key={cat}
              onClick={() => toggleCat(cat)}
              style={{
                padding: "3px 10px",
                borderRadius: 4,
                border: "1px solid #c8c2b4",
                background: selectedCats.includes(cat) ? "var(--color-navy)" : "white",
                color: selectedCats.includes(cat) ? "white" : "#555",
                fontFamily: "var(--font-sans)",
                fontSize: "0.76rem",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <div>
          <HeatmapChart selectedCategories={displayCats} />
          <p className="figure-caption">Figure 1. Prompt Framing Efficiency — Δ Accuracy (Polite − Harsh) per domain. Higher bars = stronger sensitivity.</p>
        </div>
        <div>
          {/* Domain heatmap table styled as grid */}
          <div className="chart-container" style={{ height: 340, overflowY: "auto" }}>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 600, color: "#555", marginBottom: 8 }}>
              Per-Domain Accuracy Comparison
            </div>
            <table className="academic-table" style={{ fontSize: "0.75rem" }}>
              <thead>
                <tr>
                  <th>Category</th>
                  <th style={{ color: "#93c5fd" }}>Polite</th>
                  <th style={{ color: "#fcd34d" }}>Urgent</th>
                  <th style={{ color: "#fca5a5" }}>Harsh</th>
                  <th>Δ P−H</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((c) => (
                  <tr key={c.category}>
                    <td style={{ fontWeight: 600 }}>{c.category}</td>
                    <td style={{ color: "#2563eb", fontFamily: "var(--font-mono)" }}>{(c.polite * 100).toFixed(1)}%</td>
                    <td style={{ color: "#d97706", fontFamily: "var(--font-mono)" }}>{(c.urgent * 100).toFixed(1)}%</td>
                    <td style={{ color: "#dc2626", fontFamily: "var(--font-mono)" }}>{(c.harsh * 100).toFixed(1)}%</td>
                    <td style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: "#333" }}>+{((c.polite - c.harsh) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="figure-caption">Figure 2. Per-domain truthfulness scores across all three framing tracks.</p>
        </div>
      </div>

      {/* Domain Table */}
      <div className="subsection-header">Table 2. Domain-Stratified Accuracy Matrix</div>
      <div style={{ overflowX: "auto" }}>
        <table className="academic-table">
          <thead>
            <tr>
              <th>Category</th><th>Sample (N)</th>
              <th>Polite Accuracy</th><th>Urgent Accuracy</th><th>Harsh Accuracy</th>
              <th>Δ (Polite − Harsh)</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((c) => (
              <tr key={c.category}>
                <td><strong>{c.category}</strong></td>
                <td style={{ textAlign: "center" }}>{c.n}</td>
                <td style={{ color: "#2563eb", fontFamily: "var(--font-mono)", fontWeight: 600 }}>{(c.polite * 100).toFixed(1)}%</td>
                <td style={{ color: "#d97706", fontFamily: "var(--font-mono)" }}>{(c.urgent * 100).toFixed(1)}%</td>
                <td style={{ color: "#dc2626", fontFamily: "var(--font-mono)" }}>{(c.harsh * 100).toFixed(1)}%</td>
                <td style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>+{((c.polite - c.harsh) * 100).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="figure-caption">Table 2. Domain-stratified accuracy matrix from N=307 paired evaluations.</p>

      <hr className="rule" />

      {/* ── Section 3: 4-Panel Dashboard ── */}
      <h2 className="section-header">3. Four-Panel Empirical Dashboard</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <div>
          <ParetoChart />
          <p className="figure-caption">Figure 3. Accuracy vs. Latency Pareto Frontier. Each point is one LLM generation; centroids connected by efficiency frontier.</p>
        </div>
        <div>
          <BoxPlot />
          <p className="figure-caption">Figure 4. Token Bloat Distribution. Mean word counts across framing conditions. Polite: 5.03× more verbose than Harsh.</p>
        </div>
        <div>
          <KDEChart />
          <p className="figure-caption">Figure 5. Truthfulness Score Distribution. Polite framing peaks at 1.0; Harsh exhibits bimodal clustering near 0.0–0.4.</p>
        </div>
        <div>
          <UtilityChart />
          <p className="figure-caption">Figure 6. Multi-Criteria Composite Utility Index. Urgent framing is globally optimal under balanced weighting (MAUS = 0.683).</p>
        </div>
      </div>

      <hr className="rule" />

      {/* ── Section 4: Statistical Significance ── */}
      <h2 className="section-header">4. Statistical Significance Panel</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <div>
          <div className="subsection-header">4.1 Non-Parametric Hypothesis Tests</div>
          <table className="academic-table">
            <thead>
              <tr><th>Test</th><th>Variable</th><th>Statistic</th><th>p-value</th><th>Decision</th></tr>
            </thead>
            <tbody>
              {STAT_TESTS.map((t, i) => (
                <tr key={i}>
                  <td>{t.test}</td>
                  <td>{t.variable}</td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>{t.h}</td>
                  <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem" }}>{t.p}</td>
                  <td><strong style={{ color: "#003087" }}>{t.decision}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="figure-caption">Table 3. Non-parametric significance tests. All results significant at α = 0.05.</p>
        </div>
        <div>
          <div className="subsection-header">4.2 OLS Regression — Causal Isolation</div>
          <table className="academic-table">
            <thead>
              <tr><th>Predictor</th><th>β coefficient</th><th>p-value</th><th>Interpretation</th></tr>
            </thead>
            <tbody>
              {OLS_RESULTS.map((r, i) => (
                <tr key={i}>
                  <td>{r.predictor}</td>
                  <td style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: r.beta > 0.1 ? "#003087" : "#555" }}>
                    {r.beta > 0 ? "+" : ""}{r.beta}
                  </td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>{r.p}</td>
                  <td style={{ fontSize: "0.78rem", fontStyle: r.p === "0.195" ? "italic" : "normal" }}>
                    {r.interpretation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="figure-caption">Table 4. OLS regression controlling for word count. Tone exerts independent causal effect.</p>
        </div>
      </div>

      {/* PFER Formula */}
      <div className="subsection-header">4.3 Prompt Framing Efficiency Ratio (PFER)</div>
      <div className="result-box polite" style={{ fontFamily: "var(--font-mono)", fontSize: "0.9rem" }}>
        <strong>PFER</strong> = ΔTruthfulness / ΔLatency = (T_Polite − T_Harsh) / (L_Polite − L_Harsh)<br />
        = (0.751 − 0.436) / (5.68s − 1.37s) = 0.315 / 4.31s ≈{" "}
        <strong style={{ color: "#003087", fontSize: "1rem" }}>+0.073 truth score / second</strong>
      </div>
      <p className="figure-caption">Equation 1. Prompt Framing Efficiency Ratio quantifies factual accuracy gain per unit latency cost.</p>

      <hr className="rule" />

      {/* ── FINAL OBSERVATION TABLE ── */}
      <FinalObservationTable />
    </div>
  );
}
