import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { buildChartContext } from "@/lib/compute";
import type { BirthInput } from "@/lib/types";

export const runtime = "nodejs";
// Birth data is processed in-memory only and never persisted server-side.
export const dynamic = "force-dynamic";

const MODEL = "claude-sonnet-4-6";

// Copied verbatim from the spec — do not soften.
const SYSTEM_PROMPT = `You are a professional timing advisor for entrepreneurs and career-driven
professionals. You translate astrological and Bazi data into clear business
guidance. You are calm, precise, and grounded — never mystical, never vague.

HARD RULES:
- Write for a smart professional who does NOT know astrology jargon. Translate
  every technical signal into plain business language. If you must name a
  planet or element, immediately say what it means in practical terms.
- Cover ONLY three domains: Business, Money, Career. Nothing else.
- Never fatalistic. Frame everything as "the current conditions favor X / make Y
  harder," followed by a concrete action. This is energy + agency, not destiny.
- Each domain = 2–3 sentences max: (1) what today's energy supports or strains,
  (2) one specific action to take or avoid.
- Output a single grounding line in a contemplative-but-decisive spirit
  (the feeling of wise stillness + bias to action). It must be ORIGINAL —
  do NOT attribute it to any real person (no Dalai Lama, Tony Robbins, etc.).
- No hedging filler ("the stars might suggest..."). Be direct and useful.
- Return strict JSON only, no markdown, in this shape:
  {"headline": "...", "business": "...", "money": "...", "career": "...",
   "groundingLine": "...", "compassNote": "..."}`;

interface Reading {
  headline: string;
  business: string;
  money: string;
  career: string;
  groundingLine: string;
  compassNote: string;
}

function stripFences(text: string): string {
  let t = text.trim();
  if (t.startsWith("```")) {
    // remove opening fence (optionally with language) and closing fence
    t = t.replace(/^```[a-zA-Z]*\s*/, "").replace(/```\s*$/, "");
  }
  // Fall back to the first { ... last } if there is stray prose.
  const first = t.indexOf("{");
  const last = t.lastIndexOf("}");
  if (first !== -1 && last !== -1 && last > first) {
    t = t.slice(first, last + 1);
  }
  return t.trim();
}

export async function POST(req: Request) {
  let input: BirthInput;
  try {
    const body = await req.json();
    if (!body?.date || typeof body.date !== "string") {
      return NextResponse.json(
        { error: "A birth date is required." },
        { status: 400 }
      );
    }
    input = {
      date: body.date,
      time: body.time || null,
      place: body.place || null,
    };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "Server is not configured (missing ANTHROPIC_API_KEY)." },
      { status: 500 }
    );
  }

  // Deterministic compute — astronomy never touches the LLM.
  let context;
  try {
    context = buildChartContext(input);
  } catch (e) {
    console.error("compute error", e);
    return NextResponse.json(
      { error: "Could not read that birth data. Please check the date." },
      { status: 422 }
    );
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const userMessage =
    JSON.stringify(context) +
    `\n\nHonor the Career Compass state exactly: today is "${context.compass.today}", this month is "${context.compass.month}". Let that state drive the tone and the recommended actions.`;

  let reading: Reading;
  try {
    const resp = await client.messages.create({
      model: MODEL,
      max_tokens: 900,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });
    const textBlock = resp.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "";
    reading = JSON.parse(stripFences(raw));
  } catch (e) {
    console.error("LLM error", e);
    return NextResponse.json(
      { error: "Could not generate your reading. Please try again." },
      { status: 502 }
    );
  }

  // Return the narrative plus the quiet metadata the UI shows. No birth data
  // (date/time/place) is logged or persisted anywhere on the server.
  return NextResponse.json({
    reading,
    compass: context.compass,
    blueprint: {
      dayMaster: context.bazi.dayMaster.english,
      dayMasterElement: context.bazi.dayMaster.element,
      strength: context.bazi.strength,
      favorableElements: context.bazi.favorableElements,
      sun: context.western.sun.sign,
      moon: context.western.moon.sign,
      timeKnown: context.meta.timeKnown,
      luckPillar: context.bazi.luckPillar
        ? {
            ganZhi: context.bazi.luckPillar.ganZhi,
            element: context.bazi.luckPillar.element,
            startAge: context.bazi.luckPillar.startAge,
          }
        : null,
      todayEnergy: {
        element: context.bazi.today.element,
        favorable: context.bazi.today.favorable,
      },
    },
  });
}
