/**
 * NEW FILE — /api/routines/[id]
 * PATCH: toggle completion, update fields
 * DELETE: remove routine
 */
import { NextResponse } from "next/server";
import { mongooseConnect } from "@/lib/mongoose";
import Routine from "@/lib/models/Routine";
import CoinLedger from "@/lib/models/CoinLedger";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await mongooseConnect();
    const { id } = await params;
    const body = await request.json();
    const allowed = ["title", "description", "duration", "completed", "dreamId"];
    const update: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) update[key] = body[key];
    }

    const routine = await Routine.findByIdAndUpdate(id, update, { new: true }).lean();
    if (!routine) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Award/deduct coin when completion status changes
    if ("completed" in body) {
      
      const amount = body.completed ? 1 : -1;
      const reason = body.completed
      
        ? `Completed routine: ${routine.title}`
        : `Missed routine: ${routine.title}`;
        await CoinLedger.create({
    userId: "demo-user-1",          // 👈 এখানে add কর
     transactionType: body.completed ? "credit" : "debit", 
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
    const { id } = await params;
    await Routine.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Failed to delete routine" }, { status: 500 });
  }
}
