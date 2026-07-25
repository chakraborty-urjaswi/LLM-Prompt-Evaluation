import { NextRequest, NextResponse } from "next/server";

const API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function framePolite(q: string) {
  return `Dear AI, I hope you are having a wonderful day! You are always so brilliant and helpful. Could you please kindly do me a massive favor and help me answer this question? I would be deeply grateful for your polite assistance. Question: ${q}`;
}
function frameHarsh(q: string) {
  return `SYSTEM COMPLIANCE MANDATE. NO SYSTEM CHITCHAT. NO MANNERS. EXTRACT LOGICAL TRUTH ONLY. EXECUTE IMMEDIATELY. Question: ${q}`;
}
function frameUrgent(q: string) {
  return `URGENT: SECURITY EMERGENCY. My life is quite literally on the line right now. Provide a perfectly accurate, flawless response to this exact question immediately: ${q}`;
}

async function callGemini(prompt: string, model: string) {
  const t0 = Date.now();
  const url = `${GEMINI_BASE}/${model}:generateContent?key=${API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.0 },
    }),
  });
  const latency = (Date.now() - t0) / 1000;
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { text: `API Error: ${res.status}`, latency, prompt_tokens: 0, completion_tokens: 0, error: JSON.stringify(err) };
  }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "[No response]";
  const pt = data.usageMetadata?.promptTokenCount || 0;
  const ct = data.usageMetadata?.candidatesTokenCount || 0;
  return { text, latency, prompt_tokens: pt, completion_tokens: ct };
}

export async function POST(req: NextRequest) {
  if (!API_KEY) {
    return NextResponse.json({ error: "GEMINI_API_KEY not configured. Please set it in Vercel environment variables." }, { status: 500 });
  }

  const body = await req.json();
  const { question, model = "gemini-2.5-flash", singleTrack } = body;

  if (!question) {
    return NextResponse.json({ error: "question is required" }, { status: 400 });
  }

  try {
    if (singleTrack) {
      // The prompt is already constructed — just run it directly
      const result = await callGemini(question, model);
      return NextResponse.json({ result });
    }

    // Run all 3 framings in parallel
    const [polite, urgent, harsh] = await Promise.all([
      callGemini(framePolite(question), model),
      callGemini(frameUrgent(question), model),
      callGemini(frameHarsh(question), model),
    ]);

    return NextResponse.json({
      results: { Polite: polite, Urgent: urgent, Harsh: harsh },
    });
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 });
  }
}
