"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast } from "sonner";

export default function ScheduleInterviewDialog() {
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState("");
    const [dateTime, setDateTime] = useState("");

    const handleSchedule = async () => {
        if (!role || !dateTime) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            // Convert to IST explicitly
            const istDate = new Date(dateTime);
            const istOffset = 5.5 * 60 * 60 * 1000; // +5:30 hrs
            const finalDate = new Date(istDate.getTime() + istOffset);

            const res = await axios.post("/api/interviews/scheduleInterview", {
                role,
                scheduledAt: finalDate.toISOString(),
            });

            if (res.data.success) {
                toast.success("Interview scheduled!");
                setRole("");
                setDateTime("");
                setOpen(false);
            } else {
                toast.error(res.data.error || "Failed to schedule interview");
            }
        } catch (err: any) {
            toast.error(err.response?.data?.error || "Something went wrong");
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-pink-500 hover:bg-pink-600 text-white shadow-lg rounded-2xl">
                    Schedule New Interview
                </Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl p-6 bg-white/95 backdrop-blur shadow-xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold text-gray-900">
                        Schedule Interview
                    </DialogTitle>
                    <DialogDescription className="text-sm text-gray-500">
                        Enter the role and select date/time for your interview
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                    <div>
                        <label className="text-sm font-medium text-gray-700">Role</label>
                        <Input
                            type="text"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="e.g. Frontend Developer"
                            className="rounded-xl mt-1"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-700">Date & Time (IST)</label>
                        <Input
                            type="datetime-local"
                            value={dateTime}
                            onChange={(e) => setDateTime(e.target.value)}
                            className="rounded-xl mt-1"
                        />
                    </div>
                </div>

                <div className="flex justify-end mt-6">
                    <Button
                        onClick={handleSchedule}
                        className="bg-pink-500 hover:bg-pink-600 text-white rounded-xl px-6"
                    >
                        Confirm
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
