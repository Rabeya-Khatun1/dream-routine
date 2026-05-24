/**
 * NEW FILE — /api/routines/[id]
 * PATCH: toggle completion, update fields
 * DELETE: remove routine
 */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { mongooseConnect } from "@/lib/mongoose";
import Routine from "@/lib/models/Routine";
import CoinLedger from "@/lib/models/CoinLedger";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const allowed = ["title", "description", "duration", "completed", "dreamId"];
    const update: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) update[key] = body[key];
    }

    // Scope update to the authenticated user's routine
    const routine = await Routine.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      update,
      { new: true }
    ).lean();
    if (!routine) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Award/deduct coin when completion status changes
    if ("completed" in body) {
      const amount = body.completed ? 1 : -1;
      const reason = body.completed
        ? `Completed routine: ${routine.title}`
        : `Missed routine: ${routine.title}`;
      await CoinLedger.create({
        userId: session.user.id, // ✅ real user ID from session
        transactionType: body.completed ? "EARN" : "LOSS",
        amount,
        reason,
        routineId: id,
      });
    }

    return NextResponse.json({ data: routine });
  } catch (e) {
    console.error("PATCH /api/routines/[id] error", e);
    return NextResponse.json({ error: "Failed to update routine" }, { status: 500 });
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
    await Routine.findOneAndDelete({ _id: id, userId: session.user.id });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Failed to delete routine" }, { status: 500 });
  }
}
