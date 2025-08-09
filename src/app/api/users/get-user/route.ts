import User from "@/models/users.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { serializeDoc } from "@/utils/mongodb.util";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();

    const user = await User.findOne({
      userId: new mongoose.Types.ObjectId(userId),
    })
      .select("name email mobile designation") // fetch required fields
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Serialize the MongoDB document to convert ObjectIds to strings
    const serializedUser = serializeDoc(user);

    return NextResponse.json({ user: serializedUser });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
