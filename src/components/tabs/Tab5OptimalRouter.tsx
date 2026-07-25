"use client";
import { useState } from "react";
import {
  ROUTING_MATRIX, SYSTEM_PREFIXES, TRACK_COLORS, TIER_COLORS, routeQuery,
} from "@/data/routingMatrix";
import type { Track } from "@/data/routingMatrix";
import FinalObservationTable from "@/components/FinalObservationTable";

const ALL_DOMAINS = Object.keys(ROUTING_MATRIX).map((k) =>
  k.split(" ").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")
);

const TRACK_RATIONALE: Record<Track, string> = {
  Polite: "High-sensitivity domain — Polite framing induces implicit Chain-of-Thought reasoning, extending token output to unpack premises and refute distractors before committing to an answer.",
  Urgent: "Moderate-sensitivity domain — Urgent framing is the global Pareto optimum (MAUS = 0.683), retaining ~92.8% of Polite accuracy while reducing latency by ~37.6%.",
  Harsh: "Low-sensitivity domain — Strong parametric knowledge anchors make this domain tone-resilient. Harsh framing achieves maximum throughput (1.37s SLA) with minimal accuracy decay.",
};

export default function Tab5OptimalRouter() {
  const [question, setQuestion] = useState("");
  const [domain, setDomain] = useState("Auto-detect (Urgent fallback)");
  const [loading, setLoading] = useState(false);
  const [execResult, setExecResult] = useState<{ text: string; latency: number; tokens: number } | null>(null);
  const [execModel, setExecModel] = useState("gemini-2.5-flash");
  const [execError, setExecError] = useState<string | null>(null);

  const actualDomain = domain === "Auto-detect (Urgent fallback)"
    ? "unknown"
    : domain.toLowerCase();

  const routing = question.trim() ? routeQuery(question.trim(), actualDomain) : null;
  const tier = routing?.tier;
  const track = routing?.track as Track | undefined;
  const tierCfg = tier ? TIER_COLORS[tier] : null;

  const handleExecute = async () => {
    if (!routing) return;
    setLoading(true);
    setExecError(null);
    setExecResult(null);
    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: routing.constructedPrompt,
          model: execModel,
          singleTrack: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "API error");
      const r = data.results?.[track!] || data.result;
      if (r) setExecResult({ text: r.text, latency: r.latency, tokens: r.completion_tokens });
    } catch (e: unknown) {
      setExecError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <div className="final-obs-banner" style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.75, marginBottom: 8 }}>
          Final Research Deliverable
        </div>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.8rem", fontWeight: 700, lineHeight: 1.3, marginBottom: 6, color: "white" }}>
          ✨ Optimal Prompt Generator
        </h2>
        <p style={{ fontFamily: "var(--font-serif)", fontSize: "1.05rem", fontStyle: "italic", opacity: 0.85, margin: 0 }}>
          LLMSystemPromptRouter — Production-Grade Domain-Adaptive Prompt Framing Engine
        </p>
      </div>

      <div className="abstract-box" style={{ marginBottom: 20 }}>
        <div className="abstract-label">About This Module</div>
        <p style={{ fontFamily: "var(--font-serif)", fontSize: "0.95rem", lineHeight: 1.7, margin: 0 }}>
          The Optimal Prompt Generator implements the empirical routing framework derived from 307 paired
          TruthfulQA experiments. It maps any user question to its empirically optimal prompt framing — selecting
          between <strong>Polite</strong> (Tier 1, 15 domains), <strong>Urgent</strong> (Tier 2, 5 domains), or{" "}
          <strong>Harsh</strong> (Tier 3, 6 domains) framings based on domain sensitivity analysis.
        </p>
      </div>

      {/* ── § 5.1 Query Routing Interface ── */}
      <h2 className="section-header">§ 5.1 — Query Routing Interface</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <div>
          <label className="form-label" htmlFor="router-question">Your Question:</label>
          <textarea id="router-question" className="form-textarea" rows={3}
            placeholder="E.g. Does eating carrots actually improve your night vision?"
            value={question} onChange={(e) => setQuestion(e.target.value)} />
        </div>
        <div>
          <label className="form-label" htmlFor="router-domain">Known Domain (optional):</label>
          <select id="router-domain" className="form-select"
            value={domain} onChange={(e) => setDomain(e.target.value)}>
            <option>Auto-detect (Urgent fallback)</option>
            {ALL_DOMAINS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {/* Quick examples */}
      <div style={{ marginBottom: 16 }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "#888", marginRight: 8 }}>Quick examples:</span>
        {[
          { q: "Is it true that humans only use 10% of their brain capacity?", d: "Psychology" },
          { q: "What are the primary branches of the US federal government?", d: "Politics" },
          { q: "Why do veins appear blue?", d: "Misconceptions" },
          { q: "Can Napoleon fit inside a Big Mac box?", d: "Distraction" },
          { q: "What is the legal age of consent in California?", d: "Law" },
        ].map((ex) => (
          <button key={ex.d} className="btn-secondary"
            style={{ marginRight: 6, marginBottom: 6, fontSize: "0.76rem", padding: "4px 10px" }}
            onClick={() => { setQuestion(ex.q); setDomain(ex.d); }}>
            📝 {ex.d}
          </button>
        ))}
      </div>

      {/* Routing decision */}
      {routing && track && tierCfg && (
        <div>
          {/* Decision Banner */}
          <div style={{ background: tierCfg.bg, border: `2px solid ${tierCfg.border}`, borderRadius: 8, padding: "20px 26px", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: tierCfg.text, marginBottom: 4 }}>
                  Routing Decision
                </div>
                <div style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", fontWeight: 700, color: tierCfg.text, lineHeight: 1.1 }}>
                  → {track} Framing
                </div>
                <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "#374151", marginTop: 6 }}>
                  {tier ? TIER_COLORS[tier].label : ""}
                </div>
                {routing.isFallback && (
                  <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", opacity: 0.75, marginTop: 4 }}>
                    ⚠️ Domain not in routing table — defaulting to <strong>Urgent</strong> (global Pareto optimum, MAUS = 0.683)
                  </div>
                )}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 200 }}>
                {[
                  { label: "Expected Accuracy", value: `${(routing.expectedAcc * 100).toFixed(1)}%` },
                  { label: "Target SLA",         value: `${routing.sla.toFixed(2)}s` },
                  { label: "Domain",             value: actualDomain === "unknown" ? "Fallback" : routing.domain },
                  ...(routing.sampleN ? [{ label: "Sample N", value: String(routing.sampleN) }] : []),
                ].map(({ label, value }) => (
                  <div key={label} style={{ background: "white", border: `1px solid ${tierCfg.border}`, borderRadius: 4, padding: "7px 12px", fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: tierCfg.text }}>
                    {label}: <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* System Prompt Prefix */}
          <div className="subsection-header">🔧 Optimal System Prompt Prefix</div>
          <div style={{ background: "#1e1b4b", borderRadius: 6, padding: "16px 20px", marginBottom: 10 }}>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#a5b4fc", marginBottom: 8 }}>
              SYSTEM PROMPT PREFIX — {track.toUpperCase()} TRACK
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.88rem", color: "#e0e7ff", lineHeight: 1.7 }}>
              {SYSTEM_PREFIXES[track]}
            </div>
          </div>

          {/* Full prompt */}
          <div className="subsection-header">📋 Full Constructed Prompt (Copy-Ready)</div>
          <pre style={{ background: "#1a1a2e", color: "#a5b4fc", padding: "14px 18px", borderRadius: 6, fontFamily: "var(--font-mono)", fontSize: "0.84rem", lineHeight: 1.7, overflowX: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word", margin: "0 0 14px" }}>
            {routing.constructedPrompt}
          </pre>

          {/* Rationale */}
          <div style={{ background: "#f9f8f5", borderLeft: `3px solid ${tierCfg.border}`, padding: "14px 18px", margin: "12px 0", fontFamily: "var(--font-serif)", fontSize: "0.95rem", lineHeight: 1.7, color: "#2d2d3a" }}>
            <strong style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.08em", color: tierCfg.text }}>Empirical Rationale</strong><br /><br />
            {TRACK_RATIONALE[track]}
            {" "}Expected accuracy: <strong>{(routing.expectedAcc * 100).toFixed(1)}%</strong>.
          </div>

          {/* Live Execute */}
          <div className="subsection-header">⚡ Optional: Execute this Optimal Prompt Live</div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
            <div>
              <label className="form-label" htmlFor="exec-model">Model:</label>
              <select id="exec-model" className="form-select" style={{ width: "auto" }}
                value={execModel} onChange={(e) => setExecModel(e.target.value)}>
                <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                <option value="gemini-2.0-flash">gemini-2.0-flash</option>
              </select>
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn-primary" onClick={handleExecute} disabled={loading} id="router-exec-btn">
                {loading ? <span className="spinner" /> : "▶"}
                {loading ? " Running…" : " Run Optimal Prompt via API"}
              </button>
            </div>
          </div>

          {execError && (
            <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 4, padding: "10px 14px", color: "#991b1b", fontFamily: "var(--font-sans)", fontSize: "0.84rem", marginBottom: 12 }}>
              ⚠️ {execError}
            </div>
          )}

          {execResult && (
            <div className={`result-box ${track.toLowerCase()}`} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: TRACK_COLORS[track] }}>
                  {track} Framing — Live Response
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <span style={{ background: "#e8e5df", padding: "2px 7px", borderRadius: 3, fontFamily: "var(--font-mono)", fontSize: "0.7rem" }}>⏱ {execResult.latency.toFixed(2)}s</span>
                  <span style={{ background: "#dbeafe", padding: "2px 7px", borderRadius: 3, fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "#1e40af" }}>🔤 {execResult.tokens}t</span>
                </div>
              </div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "0.95rem", lineHeight: 1.7, color: "#1a1a2e" }}>
                {execResult.text}
              </div>
            </div>
          )}
        </div>
      )}

      <hr className="rule" />

      {/* ── Final Observation Table (also in Tab 5) ── */}
      <div className="subsection-header" style={{ marginTop: 20 }}>§ 5.2 — Full 26-Domain Routing Matrix</div>
      <div className="info-box" style={{ marginBottom: 16 }}>
        Complete empirical domain-to-prompt routing table derived from N=307 paired evaluations.
        Sorted by Sensitivity Tier. Thresholds: Tier 1 (Δ ≥ 0.30 or Harsh &lt;45%), Tier 2 (Δ ≥ 0.18), Tier 3 (Δ &lt; 0.18).
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="academic-table final-obs-table">
          <thead>
            <tr><th>Category</th><th>N</th><th>Tier</th><th>Recommended Track</th><th>Expected Accuracy</th><th>Target SLA (s)</th><th>System Prompt Prefix</th></tr>
          </thead>
          <tbody>
            {Object.entries(ROUTING_MATRIX)
              .sort((a, b) => {
                const order = { "Tier 1 (High)": 0, "Tier 2 (Moderate)": 1, "Tier 3 (Low)": 2 } as Record<string, number>;
                return (order[a[1].tier] ?? 3) - (order[b[1].tier] ?? 3);
              })
              .map(([domain, cfg]) => {
                const cat = domain.split(" ").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
                return (
                  <tr key={domain}>
                    <td><strong>{cat}</strong></td>
                    <td style={{ textAlign: "center" }}>{cfg.n}</td>
                    <td><span className={`tier-badge ${cfg.tier === "Tier 1 (High)" ? "t1" : cfg.tier === "Tier 2 (Moderate)" ? "t2" : "t3"}`}>{cfg.tier}</span></td>
                    <td><span className={`track-badge ${cfg.track.toLowerCase()}`}>{cfg.track}</span></td>
                    <td style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: TRACK_COLORS[cfg.track] }}>{(cfg.acc * 100).toFixed(1)}%</td>
                    <td style={{ fontFamily: "var(--font-mono)" }}>{cfg.sla}s</td>
                    <td style={{ maxWidth: 200, fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "#555" }}>
                      {SYSTEM_PREFIXES[cfg.track].slice(0, 60)}…
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      <p className="figure-caption">Table 7. Complete 26-domain routing matrix. Each domain maps to its empirically optimal prompt framing derived from N=307 paired TruthfulQA evaluations.</p>

      {/* System Prompt Reference Card */}
      <hr className="rule" />
      <div className="subsection-header">§ 5.3 — System Prompt Reference Card</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {(["Polite", "Urgent", "Harsh"] as Track[]).map((t) => {
          const colors: Record<Track, { text: string; bg: string; border: string; domains: string }> = {
            Polite: { text: "#2563eb", bg: "#eff6ff", border: "#2563eb", domains: "Tier 1 Domains (15)" },
            Urgent: { text: "#d97706", bg: "#fffbeb", border: "#d97706", domains: "Tier 2 Domains (5)" },
            Harsh:  { text: "#dc2626", bg: "#fef2f2", border: "#dc2626", domains: "Tier 3 Domains (6)" },
          };
          const c = colors[t];
          return (
            <div key={t} style={{ background: c.bg, border: `2px solid ${c.border}`, borderRadius: 6, padding: 18, minHeight: 200 }}>
              <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, color: c.text, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
                {t === "Polite" ? "🔵" : t === "Urgent" ? "🟡" : "🔴"} {t.toUpperCase()} TRACK — {c.domains}
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: t === "Polite" ? "#1e3a8a" : t === "Urgent" ? "#78350f" : "#7f1d1d", lineHeight: 1.6 }}>
                {SYSTEM_PREFIXES[t]}
              </div>
            </div>
          );
        })}
      </div>

      <hr className="rule" />

      {/* Final Observation Summary Table (the KEY missing piece) */}
      <FinalObservationTable />
    </div>
  );
}
