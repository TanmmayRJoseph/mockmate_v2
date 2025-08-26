import { NextResponse, NextRequest } from "next/server";
import db from "@/db/drizzle";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";


export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, passwordHash } = body;

        if (!email || !passwordHash) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        //finding the user based on email
        const user = await db.query.users.findFirst({
            where: (u, { eq }) => eq(u.email, email),
        });

        if (!user) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        //comparing the password
        const isPasswordValid = await bcryptjs.compare(passwordHash, user.passwordHash);

        if (!isPasswordValid) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET!,
            { expiresIn: "7d" } // Valid for 7 days
        );

        const response = NextResponse.json({
            success: true,
            message: "Login successful",
            data: { id: user.id, fullName: user.fullName, email: user.email },
            token,
            error: null,
        });

        // ✅ Set JWT cookie (HttpOnly for security)
        response.cookies.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });


        return response;


    } catch (error) {
        console.log("Login Error", error);
        return NextResponse.json(
            { "message": "Internal Server Error", "success": false, "data": null, "error": error },
            { status: 500 }
        );
    }
}