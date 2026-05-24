/**
 * NEW FILE — /api/dreams/[id]
 * GET: single dream
 * PATCH: update dream fields
 * DELETE: remove dream
 */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { mongooseConnect } from "@/lib/mongoose";
import Dream from "@/lib/models/Dream";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const dream = await Dream.findOne({ _id: id, userId: session.user.id }).lean();
    if (!dream) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: dream });
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch dream" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const allowed = ["title", "description", "priority", "deadline", "aiPlanId"];
    const update: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) update[key] = body[key];
    }
    // Scope update to the authenticated user's dream
    const dream = await Dream.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      update,
      { new: true }
    ).lean();
    if (!dream) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: dream });
  } catch (e) {
    return NextResponse.json({ error: "Failed to update dream" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    // Only delete if it belongs to the authenticated user
    await Dream.findOneAndDelete({ _id: id, userId: session.user.id });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Failed to delete dream" }, { status: 500 });
  }
}
