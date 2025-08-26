import { NextResponse } from "next/server";
import { users } from "@/db/schema";
import db from "@/db/drizzle";
import { eq } from "drizzle-orm";
import bcryptjs from "bcryptjs";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { fullName, email, passwordHash } = body;

        if (!fullName || !email || !passwordHash) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        //// Check if user already exists
        const existingUser = await db.select().from(users).where(eq(users.email, email));

        if (existingUser.length > 0) {
            return NextResponse.json(
                { error: "User already exists" },
                { status: 400 }
            );
        }

        //// Hash password
        const hashedPassword = await bcryptjs.hash(passwordHash, 10);

        const [user] = await db.insert(users).values({
            fullName,
            email,
            passwordHash: hashedPassword,
        }).returning();

        return NextResponse.json({
            "message": "User registered successfully",
            "success": true,
            "data": user,
            "error": null,
        }, {
            status: 201,
        });

    } catch (error) {
        console.log("Register Error", error);
        return NextResponse.json(
            { "message": "Internal Server Error", "success": false, "data": null, "error": error },
            { status: 500 }
        );
    }


}