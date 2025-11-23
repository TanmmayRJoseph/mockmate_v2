import { NextRequest, NextResponse } from "next/server";
import { interviews, users } from "@/db/schema";
import db from "@/db/drizzle";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET!;

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const interviewId = await params.id;

    // ✅ Fetch interview along with user info
    const [interview] = await db
      .select({
        id: interviews.id,
        role: interviews.role,
        scheduledAt: interviews.scheduledAt,
        status: interviews.status,
        createdAt: interviews.createdAt,
        user: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
          createdAt: users.createdAt,
        },
      })
      .from(interviews)
      .leftJoin(users, eq(interviews.userId, users.id))
      .where(eq(interviews.id, interviewId));

    if (!interview) {
      return NextResponse.json(
        { success: false, error: "Interview not found" },
        { status: 404 }
      );
    }

    // ✅ Return interview with user info
    return NextResponse.json({
      success: true,
      data: interview,
    });
  } catch (error) {
    console.error("Error fetching interview details:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
