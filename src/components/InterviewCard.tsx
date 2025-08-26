"use client";

import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, CheckCircle2, Clock, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface InterviewCardProps {
  id: string; // ✅ Add interview id
  role: string;
  date: string;
  time: string;
  status: "upcoming" | "completed";
}

export function InterviewCard({ id, role, date, time, status }: InterviewCardProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleStartInterview = async () => {
    try {
      setLoading(true);
      const res = await axios.post(`/api/sessions/start/${id}`);
      if (res.data.success) {
        // ✅ Open the session url
        console.log(res.data.data.session_url);
        router.push(`/pages/interview/${id}`);
      } else {
        alert(res.data.error || "Failed to start interview");
      }
    } catch (error) {
      console.error("Error starting interview:", error);
      alert("Something went wrong while starting the interview.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="bg-white/5 border-white/10 backdrop-blur-md rounded-2xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            {role}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-gray-300 space-y-3">
          <p>
            <span className="font-semibold">Date:</span> {date}
          </p>
          <p>
            <span className="font-semibold">Time:</span> {time}
          </p>
          <p className="flex items-center gap-2">
            <span className="font-semibold">Status:</span>
            {status === "upcoming" ? (
              <span className="flex items-center gap-1 text-yellow-400">
                <Clock className="w-4 h-4" /> Upcoming
              </span>
            ) : (
              <span className="flex items-center gap-1 text-green-400">
                <CheckCircle2 className="w-4 h-4" /> Completed
              </span>
            )}
          </p>

          {/* ✅ Show Start Button only if interview is upcoming */}
          {status === "upcoming" && (
            <Button
              onClick={handleStartInterview}
              disabled={loading}
              className="w-full flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md"
            >
              <PlayCircle className="w-5 h-5" />
              {loading ? "Starting..." : "Start Interview"}
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
