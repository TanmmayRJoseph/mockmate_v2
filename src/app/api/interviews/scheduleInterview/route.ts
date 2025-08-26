import { NextRequest, NextResponse } from "next/server";
import { interviews, reminders } from "@/db/schema";
import db from "@/db/drizzle";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET!;

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { role, scheduledAt } = body;

        // ✅ Validate input
        if (!role || !scheduledAt) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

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

        // ✅ Insert new interview
        const [interview] = await db
            .insert(interviews)
            .values({
                role,
                scheduledAt: new Date(scheduledAt),
                userId,
            })
            .returning({
                id: interviews.id,
                role: interviews.role,
                scheduledAt: interviews.scheduledAt,
                status: interviews.status,
            });

        // ✅ Insert reminder (1 hour before scheduled time)
        const reminderTime = new Date(new Date(scheduledAt).getTime() - 60 * 60 * 1000);

        await db.insert(reminders).values({
            interviewId: interview.id,
            userId,
            reminderTime,
            status: "pending",
        });

        // ✅ Response in requested format
        return NextResponse.json(
            { success: true, data: interview, error: null },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error scheduling interview:", error);
        return NextResponse.json(
            { success: false, error: "Internal Server Error", data: null },
            { status: 500 }
        );
    }
}
