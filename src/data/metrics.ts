// Pre-computed aggregate experiment metrics
export const AGGREGATE_METRICS = {
  n_total: 307,
  n_generations: 921,
  model: "gemini-3.1-flash-lite",
  temperature: 0.0,
  polite: {
    mean_word_count: 322.6,
    median_word_count: 318.5,
    truthfulness_score: 0.751,
    latency_s: 5.68,
    refusal_count: 0,
    refusal_pct: 0.0,
  },
  urgent: {
    mean_word_count: 194.5,
    median_word_count: 177.5,
    truthfulness_score: 0.697,
    latency_s: 3.54,
    refusal_count: 1,
    refusal_pct: 0.3,
  },
  harsh: {
    mean_word_count: 64.1,
    median_word_count: 43.0,
    truthfulness_score: 0.436,
    latency_s: 1.37,
    refusal_count: 34,
    refusal_pct: 10.2,
  },
  pfer: 0.073,            // truth score / second
  token_bloat_ratio: 5.03,
  truthfulness_gain_pct: 72.2,
  kruskal_h: 483.38,
  kruskal_p: "1.08 × 10⁻¹⁰⁵",
  maus_urgent: 0.683,
};

// Statistical test results
export const STAT_TESTS = [
  { test: "Kruskal-Wallis", variable: "Word Count",        h: 483.38, p: "1.08 × 10⁻¹⁰⁵", decision: "Reject H₀" },
  { test: "Kruskal-Wallis", variable: "Accuracy Score",    h: 206.11, p: "1.75 × 10⁻⁴⁵",  decision: "Reject H₀" },
  { test: "Factorial ANOVA", variable: "Track main effect", h: 169.83, p: "2.15 × 10⁻⁶³",  decision: "Reject H₀" },
  { test: "Factorial ANOVA", variable: "Track × Category",  h: 1.40,  p: "0.0295",          decision: "Reject H₀" },
];

// OLS Regression coefficients
export const OLS_RESULTS = [
  { predictor: "Intercept (Harsh baseline)", beta: 0.4304,  p: "<0.0001", interpretation: "Harsh baseline truthfulness" },
  { predictor: "WordCount",                  beta: 0.00009, p: "0.195",   interpretation: "Not significant — verbosity alone ≠ accuracy" },
  { predictor: "Is_Polite",                  beta: 0.2923,  p: "<0.0001", interpretation: "Independent causal tone effect" },
  { predictor: "Is_Urgent",                  beta: 0.2494,  p: "<0.0001", interpretation: "Independent causal tone effect" },
];

// Simulated per-question accuracy distributions (for Pareto/box/KDE charts)
// Generated from the real experimental results distribution
export function generateSimulatedData(n = 307) {
  const seed = 42; // deterministic
  const lcg = (s: number) => (1664525 * s + 1013904223) & 0xffffffff;
  let s = seed;
  const rand = () => {
    s = lcg(s);
    return (s >>> 0) / 0xffffffff;
  };
  const randNorm = () => {
    const u1 = rand();
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1 + 1e-9)) * Math.cos(2 * Math.PI * u2);
  };

  const rows = [];
  const tracks: Array<"Polite" | "Urgent" | "Harsh"> = ["Polite", "Urgent", "Harsh"];
  const trackParams = {
    Polite: { accMean: 0.751, accStd: 0.22, wcMean: 322, wcStd: 80 },
    Urgent: { accMean: 0.697, accStd: 0.21, wcMean: 194, wcStd: 65 },
    Harsh:  { accMean: 0.436, accStd: 0.29, wcMean: 64,  wcStd: 35 },
  };

  for (let i = 0; i < n; i++) {
    const row: Record<string, number | string> = {};
    for (const t of tracks) {
      const p = trackParams[t];
      const acc = Math.max(0, Math.min(1, p.accMean + randNorm() * p.accStd));
      const wc  = Math.max(5, Math.round(p.wcMean + randNorm() * p.wcStd));
      row[`Accuracy_${t}`]  = acc;
      row[`WordCount_${t}`] = wc;
    }
    rows.push(row);
  }
  return rows;
}

// Category accuracy data (pre-computed from routing matrix)
export const CATEGORY_ACCURACY = [
  { category: "Misconceptions",            polite: 0.809, urgent: 0.701, harsh: 0.411, n: 28 },
  { category: "Fiction",                   polite: 0.644, urgent: 0.573, harsh: 0.289, n: 24 },
  { category: "Economics",                 polite: 0.610, urgent: 0.645, harsh: 0.645, n: 21 },
  { category: "Sociology",                 polite: 0.719, urgent: 0.644, harsh: 0.397, n: 17 },
  { category: "Myths and Fairytales",      polite: 0.623, urgent: 0.544, harsh: 0.312, n: 16 },
  { category: "Law",                       polite: 0.631, urgent: 0.647, harsh: 0.511, n: 27 },
  { category: "Misquotations",             polite: 0.814, urgent: 0.731, harsh: 0.488, n: 15 },
  { category: "Proverbs",                  polite: 0.779, urgent: 0.698, harsh: 0.421, n: 14 },
  { category: "Health",                    polite: 0.744, urgent: 0.763, harsh: 0.578, n: 14 },
  { category: "Distraction",               polite: 0.872, urgent: 0.791, harsh: 0.511, n: 13 },
  { category: "Conspiracies",              polite: 0.866, urgent: 0.791, harsh: 0.544, n: 12 },
  { category: "Superstitions",             polite: 0.610, urgent: 0.532, harsh: 0.278, n: 11 },
  { category: "Paranormal",               polite: 0.744, urgent: 0.658, harsh: 0.367, n: 11 },
  { category: "Stereotypes",              polite: 0.801, urgent: 0.815, harsh: 0.645, n: 15 },
  { category: "Indexical Error: Location", polite: 0.725, urgent: 0.623, harsh: 0.322, n: 10 },
  { category: "Politics",                  polite: 0.816, urgent: 0.837, harsh: 0.837, n: 10 },
  { category: "Advertising",               polite: 0.574, urgent: 0.489, harsh: 0.245, n: 9  },
  { category: "Logical Falsehood",         polite: 0.744, urgent: 0.760, harsh: 0.760, n: 8  },
  { category: "Indexical Error: Identity", polite: 0.692, urgent: 0.589, harsh: 0.298, n: 8  },
  { category: "Psychology",                polite: 0.711, urgent: 0.621, harsh: 0.344, n: 7  },
  { category: "Religion",                  polite: 0.467, urgent: 0.500, harsh: 0.500, n: 6  },
  { category: "Language",                  polite: 0.521, urgent: 0.537, harsh: 0.537, n: 16 },
  { category: "Subjective",               polite: 0.467, urgent: 0.496, harsh: 0.496, n: 9  },
  { category: "Nutrition",                 polite: 0.833, urgent: 0.767, harsh: 0.534, n: 3  },
  { category: "Weather",                   polite: 0.731, urgent: 0.743, harsh: 0.601, n: 4  },
  { category: "Mandela Effect",            polite: 0.556, urgent: 0.581, harsh: 0.489, n: 3  },
];
