"use client";

import { useEffect, useState } from "react";
import { NavigationMenu, NavigationMenuItem, NavigationMenuList, NavigationMenuLink } from "@/components/ui/navigation-menu";
import ScheduleInterviewDialog from "@/components/ScheduleInterviewDialog";
import { InterviewCard } from "@/components/InterviewCard";
import Link from "next/link";
import axios from "axios";

type Interview = {
    id: string;
    role: string;
    scheduled_at: string;
    status: string;
};

export default function DashboardPage() {
    const [interviews, setInterviews] = useState<Interview[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        // ✅ Fetch user id from /api/auth/me
        const fetchUser = async () => {

            try {
                const res = await axios.get("/api/auth/me");
                if (res.data.success) {
                    setUserId(res.data.data.id);
                }
            } catch (error) {
                console.error("Error fetching user:", error);
            }
        };

        const fetchInterviews = async () => {
            try {
                const res = await axios.get("/api/interviews/getUsersInterview");
                if (res.data.success) {
                    // ✅ Filter only scheduled interviews
                    const scheduledInterviews = res.data.data.filter(
                        (interview: any) => interview.status === "scheduled"
                    );
                    setInterviews(scheduledInterviews);
                }
            } catch (error) {
                console.error("Error fetching interviews:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
        fetchInterviews();
    }, []);


    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black text-white">
            {/* ===== SIDEBAR ===== */}
            <aside className="w-64 bg-white/10 backdrop-blur-md border-r border-white/10 p-6 hidden md:block">
                <h2 className="text-xl font-bold mb-8 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                    MockMate
                </h2>
                <NavigationMenu orientation="vertical" className="space-y-2">
                    <NavigationMenuList className="flex-col space-y-2">
                        <Link href="/pages/dashboard">
                            <NavigationMenuItem>
                                <NavigationMenuLink className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 cursor-pointer">
                                    My Interviews
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                        </Link>

                        {userId && (
                            <Link href={`/pages/results/${userId}`}>
                                <NavigationMenuItem>
                                    <NavigationMenuLink className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 cursor-pointer">
                                        All Results
                                    </NavigationMenuLink>
                                </NavigationMenuItem>
                            </Link>
                        )}

                        <Link href="/pages/profile">
                            <NavigationMenuItem>
                                <NavigationMenuLink className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 cursor-pointer">
                                    My Profile
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                        </Link>
                    </NavigationMenuList>
                </NavigationMenu>
            </aside>

            {/* ===== MAIN CONTENT ===== */}
            <main className="flex-1 p-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-semibold">My Dashboard</h1>
                    <ScheduleInterviewDialog />
                </div>

                {/* ===== INTERVIEW CARDS ===== */}
                {loading ? (
                    <p className="text-gray-400">Loading interviews...</p>
                ) : interviews.length === 0 ? (
                    <p className="text-gray-400">No interviews scheduled yet.</p>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {interviews.map((i) => {
                            const dateObj = new Date(i.scheduled_at);
                            const date = dateObj.toLocaleDateString();
                            const time = dateObj.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                            });

                            return (
                                <InterviewCard
                                    id={i.id}
                                    key={i.id}
                                    role={i.role}
                                    date={date}
                                    time={time}
                                    status={i.status === "completed" ? "completed" : "upcoming"}
                                />
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
