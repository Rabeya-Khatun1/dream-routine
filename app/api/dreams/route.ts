/**
 * NEW FILE — /api/dreams
 * GET: list all dreams
 * POST: create a new dream
 */
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { NextResponse } from "next/server";
import { mongooseConnect } from "@/lib/mongoose";
import Dream from "@/lib/models/Dream";

export async function GET() {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dreams = await Dream.find({
      userId: session.user.id, // ✅ ONLY this user
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ data: dreams });
  } catch (e) {
    console.error("GET /api/dreams error", e);
    return NextResponse.json({ data: [], error: "Failed to fetch dreams" }, { status: 500 });
  }
}


export async function POST(request: Request) {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, priority, deadline } = body;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const dream = await Dream.create({
      userId: session.user.id, // ✅ REAL USER
      title: title.trim(),
      description: description?.trim(),
      priority: priority || "medium",
      deadline: deadline ? new Date(deadline) : undefined,
    });

    return NextResponse.json({ data: dream }, { status: 201 });
  } catch (e) {
    console.error("POST /api/dreams error", e);
    return NextResponse.json({ error: "Failed to create dream" }, { status: 500 });
  }
}

// export async function GET() {
//   try {
//     await mongooseConnect();
//     const dreams = await Dream.find({}).sort({ createdAt: -1 }).lean();
//     return NextResponse.json({ data: dreams });
//   } catch (e) {
//     console.error("GET /api/dreams error", e);
//     return NextResponse.json({ data: [], error: "Failed to fetch dreams" }, { status: 500 });
//   }
// }

// export async function POST(request: Request) {
//   try {
//     await mongooseConnect();
//     const body = await request.json();
//     const { title, description, priority, deadline } = body;

//     if (!title || typeof title !== "string" || title.trim().length === 0) {
//       return NextResponse.json({ error: "Title is required" }, { status: 400 });
//     }

//     const dream = await Dream.create({
//        userId: body.userId || "demo-user-1",
//       title: title.trim(),
//       description: description?.trim(),
//       priority: priority || "medium",
//       deadline: deadline ? new Date(deadline) : undefined,
//     });
// console.log("CREATED DREAM:", dream);
//     return NextResponse.json({ data: dream }, { status: 201 });
//   } catch (e) {
//     console.error("POST /api/dreams error", e);
//     return NextResponse.json({ error: "Failed to create dream" }, { status: 500 });
//   }
// }
