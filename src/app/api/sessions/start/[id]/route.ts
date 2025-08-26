import { NextRequest, NextResponse } from "next/server";
import { interviews } from "@/db/schema";
import db from "@/db/drizzle";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET!;
// NOTE : it takes id from the interviews table
export async function POST(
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

        // ✅ Check if interview belongs to this user
        const [interview] = await db
            .select()
            .from(interviews)
            .where(eq(interviews.id, params.id));

        if (!interview || interview.userId !== userId) {
            return NextResponse.json(
                { success: false, error: "Interview not found or unauthorized" },
                { status: 404 }
            );
        }

        // ✅ Call Vapi (for now mock session url)
        // Normally you'd use Vapi SDK or fetch API to create a session
        const sessionUrl = `https://vapi.ai/session/${params.id}`;

        return NextResponse.json(
            { success: true, data: { session_url: sessionUrl } },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error starting interview session:", error);
        return NextResponse.json(
            { success: false, error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
