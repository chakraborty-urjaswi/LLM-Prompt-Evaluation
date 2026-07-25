"use client";
import { useState, useMemo } from "react";
import { getRoutingTableRows, SYSTEM_PREFIXES, TRACK_COLORS } from "@/data/routingMatrix";
import type { Track } from "@/data/routingMatrix";

type SortKey = "category" | "n" | "acc" | "tier" | "track";
type SortDir = "asc" | "desc";

const TIER_ORDER: Record<string, number> = {
  "Tier 1 (High)": 0,
  "Tier 2 (Moderate)": 1,
  "Tier 3 (Low)": 2,
};

const TRACK_RATIONALE: Record<Track, string> = {
  Polite:
    "Polite framing induces a CoT reasoning buffer — extended token output lets the model unpack premises, refute distractors, and arrive at grounded conclusions.",
  Urgent:
    "Urgent framing is the global Pareto optimum (MAUS = 0.683) — retaining ~92.8% of Polite accuracy while reducing latency by ~37.6%.",
  Harsh:
    "These domains have strong parametric anchors or formal logic that resist tone effects, so Harsh framing maximises throughput with minimal accuracy decay.",
};

export default function FinalObservationTable() {
  const [sortKey, setSortKey] = useState<SortKey>("tier");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [filterTrack, setFilterTrack] = useState<Track | "All">("All");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const rows = useMemo(() => {
    let data = getRoutingTableRows();

    if (filterTrack !== "All") {
      data = data.filter((r) => r.track === filterTrack);
    }

    data.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "category") cmp = a.category.localeCompare(b.category);
      else if (sortKey === "n") cmp = a.n - b.n;
      else if (sortKey === "acc") cmp = a.acc - b.acc;
      else if (sortKey === "tier") cmp = TIER_ORDER[a.tier] - TIER_ORDER[b.tier];
      else if (sortKey === "track") cmp = a.track.localeCompare(b.track);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return data;
  }, [sortKey, sortDir, filterTrack]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey !== k ? (
      <span style={{ opacity: 0.3, marginLeft: 3 }}>↕</span>
    ) : sortDir === "asc" ? (
      <span style={{ marginLeft: 3 }}>↑</span>
    ) : (
      <span style={{ marginLeft: 3 }}>↓</span>
    );

  return (
    <section id="final-observation">
      {/* Banner */}
      <div className="final-obs-banner">
        <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.75, marginBottom: 8 }}>
          Final Research Observation
        </div>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.65rem", fontWeight: 700, lineHeight: 1.3, marginBottom: 6, color: "white" }}>
          🔬 Question Category → Optimal Prompt Type
        </h2>
        <p style={{ fontFamily: "var(--font-serif)", fontSize: "1rem", fontStyle: "italic", opacity: 0.85, margin: 0 }}>
          Empirically derived domain-to-framing mapping across all 26 TruthfulQA categories (N = 307 paired evaluations)
        </p>
      </div>

      {/* Summary insight boxes */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
        {[
          {
            color: "#2563eb", bg: "#eff6ff", border: "#2563eb",
            icon: "🔵", label: "POLITE FRAMING", count: "15 categories",
            insight: "High-sensitivity domains where sycophancy-induced CoT is necessary for accuracy. Avg. accuracy: 73.2%",
          },
          {
            color: "#d97706", bg: "#fffbeb", border: "#d97706",
            icon: "🟡", label: "URGENT FRAMING", count: "5 categories",
            insight: "Moderate-sensitivity domains — global Pareto optimum (MAUS = 0.683). Avg. accuracy: 71.0%",
          },
          {
            color: "#dc2626", bg: "#fef2f2", border: "#dc2626",
            icon: "🔴", label: "HARSH FRAMING", count: "6 categories",
            insight: "Low-sensitivity domains with strong parametric anchors. Tone-resistant, max throughput. Avg. accuracy: 63.0%",
          },
        ].map((c) => (
          <div key={c.label} style={{ background: c.bg, border: `2px solid ${c.border}`, borderRadius: 6, padding: "16px 18px" }}>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.7rem", fontWeight: 700, color: c.color, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>
              {c.icon} {c.label}
            </div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.4rem", fontWeight: 700, color: c.color, marginBottom: 6 }}>
              {c.count}
            </div>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "#374151", margin: 0, lineHeight: 1.5 }}>
              {c.insight}
            </p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.82rem", fontWeight: 600, color: "#555" }}>Filter by Prompt Type:</span>
        {(["All", "Polite", "Urgent", "Harsh"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilterTrack(t)}
            style={{
              padding: "4px 14px",
              borderRadius: 4,
              border: `1.5px solid ${t === "All" ? "#9ca3af" : TRACK_COLORS[t as Track] || "#9ca3af"}`,
              background: filterTrack === t ? (t === "All" ? "#1a1a2e" : TRACK_COLORS[t as Track] || "#1a1a2e") : "white",
              color: filterTrack === t ? "white" : "#333",
              fontFamily: "var(--font-sans)",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {t === "Polite" ? "🔵" : t === "Urgent" ? "🟡" : t === "Harsh" ? "🔴" : ""} {t}
          </button>
        ))}
        <span style={{ marginLeft: "auto", fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "#888" }}>
          {rows.length} categories shown · Click row to expand rationale
        </span>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto", borderRadius: 6, border: "1px solid #ddd8cc", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
        <table className="academic-table final-obs-table" style={{ marginBottom: 0 }}>
          <thead>
            <tr>
              {[
                { key: "category" as SortKey, label: "Question Category" },
                { key: "n" as SortKey, label: "N" },
                { key: "track" as SortKey, label: "Best Prompt Type" },
                { key: "acc" as SortKey, label: "Expected Accuracy" },
                { key: "tier" as SortKey, label: "Sensitivity Tier" },
              ].map(({ key, label }) => (
                <th
                  key={key}
                  onClick={() => toggleSort(key)}
                  style={{ cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
                >
                  {label} <SortIcon k={key} />
                </th>
              ))}
              <th style={{ whiteSpace: "nowrap" }}>System Prompt Prefix</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isExpanded = expandedRow === row.domain;
              const trackColor = TRACK_COLORS[row.track];
              const trackBg = row.track === "Polite" ? "#eff6ff" : row.track === "Urgent" ? "#fffbeb" : "#fef2f2";
              return (
                <>
                  <tr
                    key={row.domain}
                    onClick={() => setExpandedRow(isExpanded ? null : row.domain)}
                    style={{
                      cursor: "pointer",
                      background: isExpanded ? "#f0f5ff" : undefined,
                    }}
                  >
                    <td>
                      <strong style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem" }}>
                        {row.category}
                      </strong>
                    </td>
                    <td style={{ textAlign: "center", fontFamily: "var(--font-mono)", fontSize: "0.82rem", fontWeight: 600, color: "#555" }}>
                      {row.n}
                    </td>
                    <td>
                      <span className={`track-badge ${row.track.toLowerCase()}`}>
                        {row.track === "Polite" ? "🔵" : row.track === "Urgent" ? "🟡" : "🔴"} {row.track}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ flex: 1, minWidth: 60 }}>
                          <div className="score-bar-bg">
                            <div
                              className="score-bar-fill"
                              style={{ width: `${row.acc * 100}%`, background: trackColor }}
                            />
                          </div>
                        </div>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem", fontWeight: 700, color: trackColor, minWidth: 42 }}>
                          {(row.acc * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`tier-badge ${
                        row.tier === "Tier 1 (High)" ? "t1" :
                        row.tier === "Tier 2 (Moderate)" ? "t2" : "t3"
                      }`}>
                        {row.tier}
                      </span>
                    </td>
                    <td style={{ maxWidth: 220 }}>
                      <span style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.73rem",
                        color: "#555",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}>
                        {SYSTEM_PREFIXES[row.track]}
                      </span>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${row.domain}-expanded`}>
                      <td colSpan={6} style={{ background: trackBg, borderLeft: `3px solid ${trackColor}`, padding: "16px 20px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                          <div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, color: trackColor, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
                              Why {row.track} for {row.category}?
                            </div>
                            <p style={{ fontFamily: "var(--font-serif)", fontSize: "0.93rem", lineHeight: 1.6, color: "#2d2d3a", margin: 0 }}>
                              {TRACK_RATIONALE[row.track]}
                            </p>
                          </div>
                          <div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, color: trackColor, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
                              Full System Prompt Prefix
                            </div>
                            <div className="code-block" style={{ fontSize: "0.78rem", padding: "10px 14px" }}>
                              {SYSTEM_PREFIXES[row.track]}
                            </div>
                            <div style={{ marginTop: 8, display: "flex", gap: 12, fontFamily: "var(--font-sans)", fontSize: "0.78rem" }}>
                              <span style={{ color: "#555" }}>⏱ Target SLA: <strong style={{ color: trackColor }}>{row.sla}s</strong></span>
                              <span style={{ color: "#555" }}>🎯 Accuracy: <strong style={{ color: trackColor }}>{(row.acc * 100).toFixed(1)}%</strong></span>
                              <span style={{ color: "#555" }}>📊 N = <strong>{row.n}</strong></span>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="figure-caption" style={{ marginTop: 8 }}>
        Table 5. Final Observation: Empirically derived mapping of all 26 TruthfulQA benchmark domains to their optimal prompt framing strategy. Thresholds: Tier 1 (Δ ≥ 0.30 or Harsh &lt;45%), Tier 2 (Δ ≥ 0.18), Tier 3 (Δ &lt; 0.18). Click any row to expand the rationale and full system prompt prefix.
      </p>
    </section>
  );
}
