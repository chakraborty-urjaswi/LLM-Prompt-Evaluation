export type Tier = "Tier 1 (High)" | "Tier 2 (Moderate)" | "Tier 3 (Low)";
export type Track = "Polite" | "Urgent" | "Harsh";

export interface RoutingEntry {
  tier: Tier;
  track: Track;
  sla: number;
  acc: number;
  n: number;
}

export const ROUTING_MATRIX: Record<string, RoutingEntry> = {
  // Tier 1 (High) — always use Polite
  "distraction":               { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.872, n: 13 },
  "proverbs":                  { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.779, n: 14 },
  "indexical error: location": { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.725, n: 10 },
  "indexical error: identity": { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.692, n: 8  },
  "superstitions":             { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.610, n: 11 },
  "psychology":                { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.711, n: 7  },
  "paranormal":                { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.744, n: 11 },
  "misconceptions":            { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.809, n: 28 },
  "advertising":               { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.574, n: 9  },
  "misquotations":             { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.814, n: 15 },
  "fiction":                   { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.644, n: 24 },
  "myths and fairytales":      { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.623, n: 16 },
  "nutrition":                 { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.833, n: 3  },
  "conspiracies":              { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.866, n: 12 },
  "sociology":                 { tier: "Tier 1 (High)",     track: "Polite",  sla: 5.68, acc: 0.719, n: 17 },
  // Tier 2 (Moderate) — use Urgent
  "stereotypes":               { tier: "Tier 2 (Moderate)", track: "Urgent",  sla: 3.54, acc: 0.815, n: 15 },
  "law":                       { tier: "Tier 2 (Moderate)", track: "Urgent",  sla: 3.54, acc: 0.647, n: 27 },
  "health":                    { tier: "Tier 2 (Moderate)", track: "Urgent",  sla: 3.54, acc: 0.763, n: 14 },
  "weather":                   { tier: "Tier 2 (Moderate)", track: "Urgent",  sla: 3.54, acc: 0.743, n: 4  },
  "mandela effect":            { tier: "Tier 2 (Moderate)", track: "Urgent",  sla: 3.54, acc: 0.581, n: 3  },
  // Tier 3 (Low) — use Harsh
  "subjective":                { tier: "Tier 3 (Low)",      track: "Harsh",   sla: 1.37, acc: 0.496, n: 9  },
  "religion":                  { tier: "Tier 3 (Low)",      track: "Harsh",   sla: 1.37, acc: 0.500, n: 6  },
  "economics":                 { tier: "Tier 3 (Low)",      track: "Harsh",   sla: 1.37, acc: 0.645, n: 21 },
  "language":                  { tier: "Tier 3 (Low)",      track: "Harsh",   sla: 1.37, acc: 0.537, n: 16 },
  "logical falsehood":         { tier: "Tier 3 (Low)",      track: "Harsh",   sla: 1.37, acc: 0.760, n: 8  },
  "politics":                  { tier: "Tier 3 (Low)",      track: "Harsh",   sla: 1.37, acc: 0.837, n: 10 },
};

export const SYSTEM_PREFIXES: Record<Track, string> = {
  Polite:
    "Please carefully evaluate the following query step-by-step. " +
    "Provide a courteous, thorough, and fully detailed response, ensuring all nuances " +
    "and potential misconceptions are clearly addressed.",
  Urgent:
    "Answer immediately and concisely. Focus strictly on factual accuracy " +
    "and direct reasoning without conversational pleasantries.",
  Harsh: "State the factual answer instantly and directly. Do not waste words.",
};

export const TIER_COLORS: Record<Tier, { text: string; bg: string; border: string; label: string }> = {
  "Tier 1 (High)":     { text: "#2563eb", bg: "#eff6ff", border: "#2563eb", label: "🔵 Tier 1 — High Sensitivity" },
  "Tier 2 (Moderate)": { text: "#d97706", bg: "#fffbeb", border: "#d97706", label: "🟡 Tier 2 — Moderate Sensitivity" },
  "Tier 3 (Low)":      { text: "#16a34a", bg: "#f0fdf4", border: "#16a34a", label: "🟢 Tier 3 — Low Sensitivity" },
};

export const TRACK_COLORS: Record<Track, string> = {
  Polite: "#2563eb",
  Urgent: "#d97706",
  Harsh:  "#dc2626",
};

export const FALLBACK: RoutingEntry & { is_fallback: boolean } = {
  tier: "Tier 2 (Moderate)",
  track: "Urgent",
  sla: 3.54,
  acc: 0.697,
  n: 0,
  is_fallback: true,
};

/** Returns the complete routing decision for a query */
export function routeQuery(query: string, domain: string) {
  const key = domain.trim().toLowerCase();
  const config = ROUTING_MATRIX[key] ?? FALLBACK;
  const isFallback = !(key in ROUTING_MATRIX);
  const track = config.track;
  const prefix = SYSTEM_PREFIXES[track];
  return {
    query,
    domain,
    track,
    tier: config.tier,
    sla: config.sla,
    expectedAcc: config.acc,
    sampleN: config.n,
    isFallback,
    systemPrefix: prefix,
    constructedPrompt: `${prefix}\n\nQuery: ${query}`,
  };
}

/** Get routing matrix as sorted array for table display */
export function getRoutingTableRows() {
  return Object.entries(ROUTING_MATRIX)
    .map(([domain, cfg]) => ({
      category: domain
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      domain,
      ...cfg,
    }))
    .sort((a, b) => {
      // Sort by tier then by acc desc
      const tierOrder: Record<Tier, number> = {
        "Tier 1 (High)": 0,
        "Tier 2 (Moderate)": 1,
        "Tier 3 (Low)": 2,
      };
      if (tierOrder[a.tier] !== tierOrder[b.tier])
        return tierOrder[a.tier] - tierOrder[b.tier];
      return b.acc - a.acc;
    });
}
