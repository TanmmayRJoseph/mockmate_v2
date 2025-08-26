import { NextRequest, NextResponse } from "next/server";
import { interviews } from "@/db/schema";
import db from "@/db/drizzle";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET!;

export async function GET(req: NextRequest) {
  try {
    // ✅ Verify JWT from cookies
    let decodedToken: any;
    try {
      decodedToken = jwt.verify(
        req.cookies.get("token")?.value || "",
        JWT_SECRET
      );
    } catch (error) {
      console.error("Error verifying token:", error);
      return NextResponse.json(
        { success: false, error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    const userId = decodedToken.id;
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // ✅ Fetch all interviews for the user
    const allInterviews = await db
      .select({
        id: interviews.id,
        role: interviews.role,
        scheduled_at: interviews.scheduledAt,
        status: interviews.status,
      })
      .from(interviews)
      .where(eq(interviews.userId, userId));

    return NextResponse.json(
      { success: true, data: allInterviews },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching interviews:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
