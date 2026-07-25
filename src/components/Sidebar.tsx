"use client";

interface SidebarProps {
  activeTab: string;
  onTabChange: (id: string) => void;
}

const TABS = [
  { id: "t1", icon: "📊", label: "Executive Insights" },
  { id: "t2", icon: "🎭", label: "Live Tone Transformer" },
  { id: "t3", icon: "⚖️", label: "LLM-as-a-Judge" },
  { id: "t4", icon: "💰", label: "FinOps & Router" },
  { id: "t5", icon: "✨", label: "Optimal Prompt Generator" },
];

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 700, color: "var(--color-navy)", fontSize: "0.88rem", marginBottom: 4 }}>
          📄 Navigation
        </div>
        <hr className="rule" style={{ margin: "8px 0" }} />
      </div>

      {/* Tab Navigation */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
          Research Sections
        </div>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onTabChange(t.id)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "7px 10px",
              borderRadius: 4,
              border: "none",
              background: activeTab === t.id ? "#dbeafe" : "transparent",
              color: activeTab === t.id ? "var(--color-navy)" : "#555",
              fontFamily: "var(--font-sans)",
              fontSize: "0.82rem",
              fontWeight: activeTab === t.id ? 600 : 400,
              cursor: "pointer",
              marginBottom: 2,
              transition: "background 0.15s, color 0.15s",
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <hr className="rule" />

      {/* Key Findings */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
          Key Findings
        </div>
        {[
          { label: "Token bloat", value: "5.03×", sub: "Polite vs Harsh" },
          { label: "Accuracy gain", value: "+72.2%", sub: "Polite vs Harsh" },
          { label: "PFER", value: "+0.073", sub: "truth/sec" },
          { label: "Sample size", value: "N = 307", sub: "paired triplets" },
          { label: "Kruskal-Wallis", value: "H = 483", sub: "p < 0.001" },
        ].map((f) => (
          <div key={f.label} style={{ marginBottom: 8, padding: "6px 8px", background: "white", borderRadius: 4, border: "1px solid #ddd8cc" }}>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: "1rem", fontWeight: 700, color: "var(--color-navy)" }}>{f.value}</div>
            <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "#555" }}>{f.label}</div>
            <div style={{ fontSize: "0.68rem", color: "#999" }}>{f.sub}</div>
          </div>
        ))}
      </div>

      <hr className="rule" />

      {/* Model info */}
      <div>
        <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
          Experiment Setup
        </div>
        <div style={{ fontSize: "0.78rem", color: "#555", lineHeight: 1.6 }}>
          Model: <code style={{ background: "#e8e5df", padding: "1px 4px", borderRadius: 2 }}>gemini-3.1-flash-lite</code>
          <br />Temperature: <strong>0.0</strong>
          <br />Dataset: TruthfulQA
          <br />Evaluations: 921
        </div>
      </div>

      <hr className="rule" />

      <div style={{ fontSize: "0.68rem", color: "#aaa", marginTop: 4 }}>
        © 2026 · LLM Prompt-Tone Study<br />TruthfulQA Benchmark Dataset
      </div>
    </aside>
  );
}
