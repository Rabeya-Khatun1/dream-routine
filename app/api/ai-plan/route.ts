/**
 * NEW FILE — /api/ai-plan
 * POST: generate an AI plan for a dream.
 * Uses OPENAI_API_KEY if set, otherwise returns a deterministic mock plan.
 * Saves the plan to the AIPlan collection and links it to the dream.
 */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { mongooseConnect } from "@/lib/mongoose";
import AIPlan from "@/lib/models/AIPlan";
import Dream from "@/lib/models/Dream";
import mongoose from "mongoose";

function generateMockPlan(dreamTitle: string) {
  const t = dreamTitle.toLowerCase();
  return {
    dailyRoutine: [
      `Spend 30 minutes studying or practicing ${t}`,
      "Review your progress notes for 10 minutes",
      "Do one small action that moves you closer to your dream",
      "Reflect on what went well and what to improve",
    ],
    weeklyGoals: [
      `Complete at least 5 focused sessions on ${t}`,
      "Identify one obstacle and create a plan to overcome it",
      "Connect with one person who has achieved a similar dream",
      "Measure your progress against last week",
    ],
    monthlyMilestones: [
      `Reach a measurable checkpoint in your ${t} journey`,
      "Build a consistent daily habit around your dream",
      "Document your learnings and adjust your strategy",
      "Celebrate progress and set the next month's target",
    ],
  };
}

async function callOpenAI(dreamTitle: string, apiKey: string) {
  const prompt = `You are a life coach AI. Generate a structured plan for someone whose dream is: "${dreamTitle}".
Return ONLY valid JSON with this exact shape:
{
  "dailyRoutine": ["...", "...", "...", "..."],
  "weeklyGoals": ["...", "...", "...", "..."],
  "monthlyMilestones": ["...", "...", "...", "..."]
}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 600,
    }),
  });

  if (!res.ok) throw new Error(`OpenAI error: ${res.status}`);
  const json = await res.json();
  const content = json.choices?.[0]?.message?.content || "";
  return JSON.parse(content);
}
export async function POST(request: Request) {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { dreamId, dreamTitle } = body;

    if (!dreamTitle || typeof dreamTitle !== "string") {
      return NextResponse.json({ error: "dreamTitle is required" }, { status: 400 });
    }

    let planData: { dailyRoutine: string[]; weeklyGoals: string[]; monthlyMilestones: string[] };

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      try {
        planData = await callOpenAI(dreamTitle, apiKey);
      } catch (aiErr) {
        console.warn("OpenAI call failed, falling back to mock plan", aiErr);
        planData = generateMockPlan(dreamTitle);
      }
    } else {
      planData = generateMockPlan(dreamTitle);
    }

    const plan = await AIPlan.create({
      userId: session.user.id, // ✅ real user ID from session
      dreamId: dreamId || new (await import("mongoose")).default.Types.ObjectId(),
      dreamTitle,
      ...planData,
      rawPrompt: dreamTitle,
    });

    // Link plan back to dream if dreamId provided
    if (dreamId) {
      await Dream.findOneAndUpdate(
        { _id: dreamId, userId: session.user.id },
        { aiPlanId: plan._id }
      );
    }

    return NextResponse.json({ data: plan }, { status: 201 });
  } catch (e) {
    console.error("POST /api/ai-plan error", e);
    return NextResponse.json({ error: "Failed to generate plan" }, { status: 500 });
  }
}
