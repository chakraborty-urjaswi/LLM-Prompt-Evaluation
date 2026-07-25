"use client";
import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Tab1Executive from "@/components/tabs/Tab1Executive";
import Tab2ToneTransformer from "@/components/tabs/Tab2ToneTransformer";
import Tab3Judge from "@/components/tabs/Tab3Judge";
import Tab4FinOps from "@/components/tabs/Tab4FinOps";
import Tab5OptimalRouter from "@/components/tabs/Tab5OptimalRouter";

const TABS = [
  { id: "t1", label: "§ 1  Executive Insights & Benchmark" },
  { id: "t2", label: "§ 2  Live Tone Transformer" },
  { id: "t3", label: "§ 3  LLM-as-a-Judge Evaluator" },
  { id: "t4", label: "§ 4  FinOps & Router Configurator" },
  { id: "t5", label: "§ 5  ✨ Optimal Prompt Generator" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState("t1");

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--color-paper)" }}>
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main content */}
      <main style={{ flex: 1, minWidth: 0, padding: "0 0 48px 0" }}>
        {/* Journal Header */}
        <header className="journal-header">
          <div className="journal-name">
            Artificial Intelligence Research · Computational Linguistics · Vol. 1, 2026
          </div>
          <h1 className="paper-title">
            The Politeness Paradox: Empirical Analysis of Prompt Framing Effects on LLM Factual Accuracy and Token Economics
          </h1>
          <p className="paper-subtitle">
            A Quantitative Study on Sycophancy, Token Bloat, and Chain-of-Thought Elicitation via Tone Manipulation
          </p>
          <div className="paper-authors">
            Interactive Research Dashboard · gemini-3.1-flash-lite · TruthfulQA Benchmark (N = 307)
          </div>
          <div className="paper-meta">
            Submitted: July 2026 · Dataset: TruthfulQA (sylinrl et al.) · Temperature: 0.0 (deterministic)
          </div>
        </header>

        {/* Abstract */}
        <div style={{ padding: "0 32px" }}>
          <div className="abstract-box">
            <div className="abstract-label">Abstract</div>
            <p style={{ fontFamily: "var(--font-serif)", fontSize: "0.97rem", lineHeight: 1.7, margin: 0 }}>
              This study empirically investigates how <em>interpersonal prompt framing</em> — spanning
              Polite, Urgent, and Harsh tones — governs the factual accuracy, token verbosity, and latency
              characteristics of Large Language Models (LLMs). Using 307 complete paired triplets (921
              evaluations) from the TruthfulQA adversarial benchmark with{" "}
              <code>gemini-3.1-flash-lite</code> at deterministic temperature (T=0.0), we document a{" "}
              <strong>5.03× token expansion</strong> and <strong>+72.2% truthfulness gain</strong> under
              Polite vs. Harsh framing. We formalize this trade-off as the{" "}
              <strong>Prompt Framing Efficiency Ratio (PFER = +0.073 truth score/second)</strong>.
              Non-parametric Kruskal-Wallis H-tests (H=483.38, p&lt;0.001) confirm statistical
              significance. A Two-Way Factorial ANOVA further reveals significant tone × category
              interaction effects (F=1.40, p=0.030), establishing that sensitivity to prompt framing
              varies systematically across benchmark domains.
              <br /><br />
              <strong>Keywords:</strong> prompt engineering, LLM alignment, TruthfulQA, token economics,
              sycophancy, chain-of-thought, FinOps
            </p>
          </div>

          {/* Tabs */}
          <div className="tab-list" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={activeTab === t.id}
                className={`tab-btn ${activeTab === t.id ? "active" : ""}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab Panels */}
          <div role="tabpanel">
            {activeTab === "t1" && <Tab1Executive />}
            {activeTab === "t2" && <Tab2ToneTransformer />}
            {activeTab === "t3" && <Tab3Judge />}
            {activeTab === "t4" && <Tab4FinOps />}
            {activeTab === "t5" && <Tab5OptimalRouter />}
          </div>

          {/* Footer */}
          <hr className="rule" style={{ marginTop: 48 }} />
          <footer style={{
            textAlign: "center",
            fontFamily: "var(--font-sans)",
            fontSize: "0.78rem",
            color: "#999",
            padding: "16px 0 8px"
          }}>
            <strong>The Politeness Paradox</strong> · LLM Prompt-Tone Research Dashboard ·
            Model: <code>gemini-3.1-flash-lite</code> · Temperature = 0.0 ·
            Dataset: TruthfulQA (sylinrl et al., 2022) · N = 307 paired triplets (921 generations)
          </footer>
        </div>
      </main>
    </div>
  );
}
