/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { interviews, interviewSessions } from "@/db/schema";
import db from "@/db/drizzle";
import jwt from "jsonwebtoken";
import ai from "@/utils/gemini";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET!;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { transcript } = body;

    if (!transcript || !Array.isArray(transcript)) {
      return NextResponse.json(
        {
          success: false,
          error: "Transcript is required and must be an array",
        },
        { status: 400 }
      );
    }

    // ✅ Verify JWT

    let decodedToken: any;
    try {
      decodedToken = jwt.verify(
        req.cookies.get("token")?.value || "",
        JWT_SECRET
      );
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    const userId = decodedToken.id;

    // ✅ Check interview ownership
    const interview = await db.query.interviews.findFirst({
      where: (i, { eq, and }) => and(eq(i.id, id), eq(i.userId, userId)),
    });

    if (!interview) {
      return NextResponse.json(
        { success: false, error: "Interview not found or unauthorized" },
        { status: 404 }
      );
    }

    // ✅ Prompt Gemini
    const prompt = `
You are an interview evaluator. Analyze the following transcript of a candidate's interview.
Score them in three categories from 0 to 100:
- technical_score
- communication_score
- overall_score (average of technical and communication)

Also return:
- strengths: list of short bullet points
- improvements: list of short bullet points

Return ONLY valid JSON in the schema below:

{
  "technical_score": number,
  "communication_score": number,
  "overall_score": number,
  "strengths": [string],
  "improvements": [string]
}

Transcript:
${JSON.stringify(transcript, null, 2)}
    `;

    const model = ai.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
    const response = await model.generateContent(prompt);
    let feedbackText = response.response.text();
    console.log("🧩 Gemini raw text:", feedbackText);

    // ✅ Clean response (strip ```json and code fences)
    feedbackText = feedbackText.replace(/```json|```/g, "").trim();

    // ✅ Extract first JSON object if extra text exists
    const match = feedbackText.match(/\{[\s\S]*\}/);
    if (!match) {
      console.error("Gemini did not return valid JSON:", feedbackText);
      return NextResponse.json(
        { success: false, error: "Gemini did not return valid JSON" },
        { status: 500 }
      );
    }

    let feedback;
    try {
      feedback = JSON.parse(match[0]);
    } catch (err) {
      console.log(err);
      console.error("Failed to parse JSON:", feedbackText);
      return NextResponse.json(
        { success: false, error: "Failed to parse feedback" },
        { status: 500 }
      );
    }

    // ✅ Update interview status
    await db
      .update(interviews)
      .set({ status: "completed" })
      .where(eq(interviews.id, id));

    // ✅ Save transcript + feedback into interview_sessions
    try {
      await db.insert(interviewSessions).values({
        interviewId: id,
        transcript: JSON.stringify(transcript), // store as string if `text` column
        technicalScore: Math.round(feedback.technical_score),
        communicationScore: Math.round(feedback.communication_score),
        overallScore: Math.round(feedback.overall_score),
        strengths: JSON.stringify(feedback.strengths),
        improvements: JSON.stringify(feedback.improvements),
      });

      return NextResponse.json(
        { success: true, data: feedback, error: null },
        { status: 200 }
      );
    } catch (dbError: any) {
      console.error("DB insert failed:", dbError); // 🔴 show actual issue
      return NextResponse.json(
        { success: false, error: dbError.message },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error completing interview:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
