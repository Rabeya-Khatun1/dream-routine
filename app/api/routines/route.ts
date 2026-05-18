/**
 * NEW FILE — /api/routines
 * GET: list all routines
 * POST: create a routine
 */
import { NextResponse } from "next/server";
import { mongooseConnect } from "@/lib/mongoose";
import Routine from "@/lib/models/Routine";

export async function GET() {
  try {
    await mongooseConnect();
    const routines = await Routine.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ data: routines });
  } catch (e) {
    console.error("GET /api/routines error", e);
    return NextResponse.json({ data: [], error: "Failed to fetch routines" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await mongooseConnect();
    const body = await request.json();
    const { title, description, duration, dreamId } = body;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const routine = await Routine.create({
       userId: "demo-user-1",
      title: title.trim(),
      description: description?.trim(),
      duration: duration ? Number(duration) : undefined,
      dreamId: dreamId || undefined,
      completed: false,
    });

    return NextResponse.json({ data: routine }, { status: 201 });
  } catch (e) {
    console.error("POST /api/routines error", e);
    return NextResponse.json({ error: "Failed to create routine" }, { status: 500 });
  }
}
