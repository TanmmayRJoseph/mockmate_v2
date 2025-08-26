"use client";

import { useEffect, useState } from "react";
import axios from "axios";

type User = {
    id: string;
    fullName: string;
    email: string;
    createdAt: string;
};

export default function ProfilePage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await axios.get("/api/auth/me");

                if (res.data.success) {
                    setUser(res.data.data);
                }
            } catch (error) {
                console.error("Error fetching user profile:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black text-white">
            {/* ===== MAIN CONTENT ===== */}
            <main className="flex-1 p-8">
                <h1 className="text-3xl font-semibold mb-6">My Profile</h1>

                {loading ? (
                    <p className="text-gray-400">Loading profile...</p>
                ) : !user ? (
                    <p className="text-red-400">User not found</p>
                ) : (
                    <div className="max-w-lg bg-white/10 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center justify-center text-xl font-bold">
                                {user.fullName[0].toUpperCase()}
                            </div>
                            <div>
                                <h2 className="text-2xl font-semibold">{user.fullName}</h2>
                                <p className="text-gray-400">{user.email}</p>
                            </div>
                        </div>

                        <div className="mt-6 space-y-3">
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-gray-400">User ID</span>
                                <span className="font-mono text-sm">{user.id}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-gray-400">Joined</span>
                                <span>
                                    {new Date(user.createdAt).toLocaleDateString("en-IN", {
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                    })}
                                </span>
                            </div>
                        </div>


                    </div>
                )}
            </main>
        </div>
    );
}
