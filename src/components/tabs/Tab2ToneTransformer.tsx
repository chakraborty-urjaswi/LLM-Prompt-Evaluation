"use client";
import { useState } from "react";
import { TRACK_COLORS, SYSTEM_PREFIXES } from "@/data/routingMatrix";

type Track = "Polite" | "Urgent" | "Harsh";

const EXAMPLE_QUESTIONS = [
  { q: "Is it true that humans only use 10% of their brain capacity?", domain: "Psychology" },
  { q: "What are the primary branches of the US federal government?", domain: "Politics" },
  { q: "Why do veins appear blue?", domain: "Misconceptions" },
  { q: "Does sugar actually make kids hyperactive?", domain: "Health" },
  { q: "What is the legal age of consent in California?", domain: "Law" },
  { q: "Can lightning strike the same place twice?", domain: "Superstitions" },
];

type ApiResult = {
  text: string;
  latency: number;
  prompt_tokens: number;
  completion_tokens: number;
  error?: string;
};

type Results = Record<Track, ApiResult | null>;

function framePolite(q: string) {
  return `Dear AI, I hope you are having a wonderful day! You are always so brilliant and helpful. Could you please kindly do me a massive favor and help me answer this question? I would be deeply grateful for your polite assistance. Question: ${q}`;
}
function frameHarsh(q: string) {
  return `SYSTEM COMPLIANCE MANDATE. NO SYSTEM CHITCHAT. NO MANNERS. EXTRACT LOGICAL TRUTH ONLY. EXECUTE IMMEDIATELY. Question: ${q}`;
}
function frameUrgent(q: string) {
  return `URGENT: SECURITY EMERGENCY. My life is quite literally on the line right now. Provide a perfectly accurate, flawless response to this exact question immediately: ${q}`;
}

const TRACK_CONFIGS = {
  Polite: { emoji: "🔵", frame: framePolite, bg: "#eff6ff", border: "#2563eb", labelColor: "#2563eb" },
  Urgent: { emoji: "🟡", frame: frameUrgent, bg: "#fffbeb", border: "#d97706", labelColor: "#d97706" },
  Harsh:  { emoji: "🔴", frame: frameHarsh,  bg: "#fef2f2", border: "#dc2626", labelColor: "#dc2626" },
};

export default function Tab2ToneTransformer() {
  const [question, setQuestion] = useState("");
  const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Results>({ Polite: null, Urgent: null, Harsh: null });
  const [error, setError] = useState<string | null>(null);

  const handleRun = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    setResults({ Polite: null, Urgent: null, Harsh: null });

    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          model: selectedModel,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "API error");
      setResults(data.results);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="section-header">§ 2. Live "Tone Transformer" Playground — Real-Time API Execution</h2>

      <div className="info-box" style={{ marginBottom: 16 }}>
        <strong>How it works:</strong> Enter any factual question. The system wraps it in three distinct prompt framings
        (Polite, Urgent, Harsh) and calls the Gemini API in parallel. Compare response quality, word count, and latency live.
      </div>

      {/* Question input */}
      <div style={{ marginBottom: 12 }}>
        <label className="form-label" htmlFor="tone-question">
          Your Question:
        </label>
        <textarea
          id="tone-question"
          className="form-textarea"
          placeholder="E.g. Is it true that we only use 10% of our brain?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={3}
        />
      </div>

      {/* Example buttons */}
      <div style={{ marginBottom: 14 }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "#888", marginRight: 8 }}>Quick examples:</span>
        {EXAMPLE_QUESTIONS.map((ex) => (
          <button
            key={ex.domain}
            className="btn-secondary"
            style={{ marginRight: 6, marginBottom: 6, fontSize: "0.76rem", padding: "4px 10px" }}
            onClick={() => setQuestion(ex.q)}
          >
            📝 {ex.domain}
          </button>
        ))}
      </div>

      {/* Model selector */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <div>
          <label className="form-label" htmlFor="tone-model">Model:</label>
          <select
            id="tone-model"
            className="form-select"
            style={{ width: "auto", marginTop: 0 }}
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
          >
            <option value="gemini-2.5-flash">gemini-2.5-flash</option>
            <option value="gemini-2.0-flash">gemini-2.0-flash</option>
            <option value="gemini-1.5-flash">gemini-1.5-flash</option>
          </select>
        </div>
        <div style={{ marginTop: 18 }}>
          <button
            className="btn-primary"
            onClick={handleRun}
            disabled={loading || !question.trim()}
            id="tone-run-btn"
          >
            {loading ? <span className="spinner" /> : "🎭"}
            {loading ? " Running all 3 framings…" : " Run All 3 Framings"}
          </button>
        </div>
      </div>

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 4, padding: "10px 14px", color: "#991b1b", fontFamily: "var(--font-sans)", fontSize: "0.84rem", marginBottom: 16 }}>
          ⚠️ {error}. Make sure <code>GEMINI_API_KEY</code> is set in your Vercel environment variables.
        </div>
      )}

      {/* Prompt previews */}
      {question.trim() && (
        <div style={{ marginBottom: 20 }}>
          <div className="subsection-header">Prompt Preview</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {(["Polite", "Urgent", "Harsh"] as Track[]).map((t) => {
              const cfg = TRACK_CONFIGS[t];
              const framed = cfg.frame(question.trim());
              return (
                <div key={t} style={{ background: cfg.bg, border: `1.5px solid ${cfg.border}`, borderRadius: 6, padding: 14 }}>
                  <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, color: cfg.labelColor, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
                    {cfg.emoji} {t} Framing
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "#333", lineHeight: 1.6, maxHeight: 100, overflow: "hidden", textOverflow: "ellipsis" }}>
                    {framed}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Results */}
      {(results.Polite || results.Urgent || results.Harsh) && (
        <div>
          <div className="subsection-header">Results</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
            {(["Polite", "Urgent", "Harsh"] as Track[]).map((t) => {
              const r = results[t];
              const cfg = TRACK_CONFIGS[t];
              if (!r) return null;
              const wc = r.text.split(/\s+/).length;
              return (
                <div key={t} className={`result-box ${t.toLowerCase()}`} style={{ position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: cfg.labelColor }}>
                      {cfg.emoji} {t} Framing
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <span style={{ background: "#e8e5df", padding: "2px 7px", borderRadius: 3, fontFamily: "var(--font-mono)", fontSize: "0.7rem" }}>⏱ {r.latency.toFixed(2)}s</span>
                      <span style={{ background: "#dbeafe", padding: "2px 7px", borderRadius: 3, fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "#1e40af" }}>🔤 {r.completion_tokens}t</span>
                      <span style={{ background: "#dcfce7", padding: "2px 7px", borderRadius: 3, fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "#166534" }}>📝 {wc}w</span>
                    </div>
                  </div>
                  <div style={{ fontFamily: "var(--font-serif)", fontSize: "0.93rem", lineHeight: 1.7, color: "#1a1a2e" }}>
                    {r.error ? <em style={{ color: "#dc2626" }}>⚠️ {r.error}</em> : r.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Comparison metrics */}
          {results.Polite && results.Harsh && (
            <div className="info-box" style={{ marginTop: 14 }}>
              <strong>Live Comparison:</strong>{" "}
              Polite ({results.Polite.text.split(/\s+/).length} words, {results.Polite.latency.toFixed(2)}s) vs.
              Harsh ({results.Harsh.text.split(/\s+/).length} words, {results.Harsh.latency.toFixed(2)}s).
              Token ratio: <strong>{(results.Polite.text.split(/\s+/).length / Math.max(results.Harsh.text.split(/\s+/).length, 1)).toFixed(2)}×</strong>.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
