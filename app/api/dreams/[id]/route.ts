/**
 * NEW FILE — /api/dreams/[id]
 * GET: single dream
 * PATCH: update dream fields
 * DELETE: remove dream
 */
import { NextResponse } from "next/server";
import { mongooseConnect } from "@/lib/mongoose";
import Dream from "@/lib/models/Dream";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await mongooseConnect();
    const { id } = await params;
    const dream = await Dream.findById(id).lean();
    if (!dream) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: dream });
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch dream" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await mongooseConnect();
    const { id } = await params;
    const body = await request.json();
    const allowed = ["title", "description", "priority", "deadline", "aiPlanId"];
    const update: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) update[key] = body[key];
    }
    const dream = await Dream.findByIdAndUpdate(id, update, { new: true }).lean();
    if (!dream) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: dream });
  } catch (e) {
    return NextResponse.json({ error: "Failed to update dream" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await mongooseConnect();
    const { id } = await params;
    await Dream.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Failed to delete dream" }, { status: 500 });
  }
}
