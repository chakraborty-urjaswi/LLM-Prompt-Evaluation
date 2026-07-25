import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Politeness Paradox | LLM Prompt-Tone Research Dashboard",
  description:
    "An interactive research dashboard exploring how interpersonal prompt framing — Polite, Urgent, and Harsh — governs the factual accuracy of Large Language Models. Based on TruthfulQA benchmark (N=307 paired triplets).",
  keywords: [
    "LLM",
    "prompt engineering",
    "TruthfulQA",
    "politeness",
    "factual accuracy",
    "Gemini",
    "research",
  ],
  openGraph: {
    title: "The Politeness Paradox | LLM Prompt-Tone Research",
    description:
      "Empirical analysis of how prompt framing affects LLM factual accuracy — +72.2% truthfulness gain with Polite vs Harsh framing.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
