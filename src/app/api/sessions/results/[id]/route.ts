import { NextRequest, NextResponse } from "next/server";
import { interviews, interviewSessions } from "@/db/schema";
import db from "@/db/drizzle";
import jwt from "jsonwebtoken";
import { eq, and } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET!;

// NOTE: it now takes USER ID as params
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // ✅ Verify JWT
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

    const loggedInUserId = decodedToken.id;
    if (!loggedInUserId || loggedInUserId !== params.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // ✅ Fetch all completed interviews for this user
    const userInterviews = await db
      .select()
      .from(interviews)
      .where(and(eq(interviews.userId, params.id), eq(interviews.status, "completed")));

    if (userInterviews.length === 0) {
      return NextResponse.json(
        { success: false, error: "No completed interviews found" },
        { status: 404 }
      );
    }

    // ✅ Fetch sessions for each completed interview
    const results = await Promise.all(
      userInterviews.map(async (interview) => {
        const sessions = await db
          .select({
            id: interviewSessions.id,
            transcript: interviewSessions.transcript,
            technicalScore: interviewSessions.technicalScore,
            communicationScore: interviewSessions.communicationScore,
            overallScore: interviewSessions.overallScore,
            strengths: interviewSessions.strengths,
            improvements: interviewSessions.improvements,
            createdAt: interviewSessions.createdAt,
          })
          .from(interviewSessions)
          .where(eq(interviewSessions.interviewId, interview.id));

        return {
          id: interview.id,
          role: interview.role,
          status: interview.status,
          pastSessions: sessions.map((s) => ({
            id: s.id,
            transcript: s.transcript || [],
            technicalScore: s.technicalScore ?? null,
            communicationScore: s.communicationScore ?? null,
            overallScore: s.overallScore ?? null,
            strengths: s.strengths || [],
            improvements: s.improvements || [],
            createdAt: s.createdAt,
          })),
        };
      })
    );

    return NextResponse.json({ success: true, data: results }, { status: 200 });
  } catch (error) {
    console.error("Error fetching user completed interview results:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
