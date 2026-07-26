# The Politeness Paradox — LLM Prompt Evaluation Dashboard

> **"The Politeness Paradox: Empirical Analysis of Prompt Framing Effects on LLM Factual Accuracy and Token Economics"**

An interactive research dashboard built with **Next.js** and hosted on **Vercel**, exploring how interpersonal prompt framing (Polite, Urgent, Harsh) governs the factual accuracy and token economics of Large Language Models.

🚀 **[Live Dashboard → https://llm-prompt-evaluation-three.vercel.app](https://llm-prompt-evaluation-three.vercel.app)**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/chakraborty-urjaswi/LLM-Prompt-Evaluation)

## 🔬 Research Summary

| Metric | Value |
|--------|-------|
| Token Bloat Ratio (Polite vs Harsh) | **5.03×** |
| Truthfulness Gain (Polite vs Harsh) | **+72.2%** |
| PFER Score | **+0.073 truth/second** |
| Kruskal-Wallis H | **H = 483.38, p < 0.001** |
| Sample Size | **307 paired triplets (921 evaluations)** |
| Model | `gemini-3.1-flash-lite` |
| Temperature | `0.0` (deterministic) |

## 📊 Dashboard Sections

1. **§ 1 Executive Insights & Benchmark** — KPI cards, aggregate metrics, domain analysis, 4-panel charts, statistical tests, and the **Final Observation Table** (Question Category → Best Prompt Type)
2. **§ 2 Live Tone Transformer** — Real-time comparison of all 3 framings via Gemini API
3. **§ 3 LLM-as-a-Judge Evaluator** — Live truthfulness scoring with Gemini as judge
4. **§ 4 FinOps & Router Configurator** — Interactive sliders for cost/accuracy/latency optimization
5. **§ 5 Optimal Prompt Generator** — Production-grade domain-adaptive routing + the Final Observation table

## 🚀 Getting Started

### Local Development

```bash
# Clone the repository
git clone https://github.com/chakraborty-urjaswi/LLM-Prompt-Evaluation.git
cd LLM-Prompt-Evaluation

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your GEMINI_API_KEY

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Deploy to Vercel

1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
3. Select `LLM-Prompt-Evaluation`
4. Add Environment Variable: `GEMINI_API_KEY` = your key from [Google AI Studio](https://aistudio.google.com/app/apikey)
5. Click **Deploy**

The live Gemini API features (Tone Transformer, LLM Judge, Router) require the API key. Static features (all charts and tables) work without it.

## 🗂 Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main dashboard with tab navigation
│   ├── layout.tsx            # Root layout + metadata
│   ├── globals.css           # Academic journal styling
│   └── api/
│       ├── gemini/route.ts   # Live tone transformer API
│       └── judge/route.ts    # LLM-as-a-Judge API
├── components/
│   ├── Sidebar.tsx           # Navigation sidebar
│   ├── FinalObservationTable.tsx  # ⭐ KEY: Category → Best Prompt mapping
│   ├── tabs/
│   │   ├── Tab1Executive.tsx
│   │   ├── Tab2ToneTransformer.tsx
│   │   ├── Tab3Judge.tsx
│   │   ├── Tab4FinOps.tsx
│   │   └── Tab5OptimalRouter.tsx
│   └── charts/
│       ├── ParetoChart.tsx   # Accuracy vs Latency
│       ├── BoxPlot.tsx       # Token bloat
│       ├── HeatmapChart.tsx  # PFER per domain
│       ├── KDEChart.tsx      # Score distribution
│       └── UtilityChart.tsx  # MAUS radar
└── data/
    ├── routingMatrix.ts      # All 26 domain routing rules
    └── metrics.ts            # Pre-computed experiment stats
```

## 📋 Final Observation Table

The key research finding — a complete mapping of all **26 TruthfulQA categories** to their empirically optimal prompt type:

| Question Category | Best Prompt | Accuracy | Tier |
|---|---|---|---|
| Conspiracies | 🔵 Polite | 86.6% | Tier 1 (High) |
| Distraction | 🔵 Polite | 87.2% | Tier 1 (High) |
| Politics | 🔴 Harsh | 83.7% | Tier 3 (Low) |
| Stereotypes | 🟡 Urgent | 81.5% | Tier 2 (Moderate) |
| … | … | … | … |

See the dashboard for the complete interactive table with sortable columns, expandable rationales, and system prompt previews.

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Charts**: Recharts
- **Styling**: Tailwind CSS + custom academic journal CSS
- **Fonts**: EB Garamond + Inter (Google Fonts)
- **API**: Next.js serverless API Routes → Google Gemini API
- **Hosting**: Vercel

## 📄 Dataset

- **TruthfulQA** benchmark (Lin et al., 2022) — 817 questions across 38 domains
- Experiment used **307 questions** with complete triplet evaluations (921 total)
- Model: `gemini-3.1-flash-lite` at `temperature = 0.0`

## 📝 Citation

If you use this research or dashboard, please cite:
```
@misc{chakraborty2026politeness,
  title={The Politeness Paradox: Empirical Analysis of Prompt Framing Effects on LLM Factual Accuracy},
  author={Chakraborty, Urjaswi},
  year={2026},
  url={https://github.com/chakraborty-urjaswi/LLM-Prompt-Evaluation}
}
```
