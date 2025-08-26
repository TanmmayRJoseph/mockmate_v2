"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

interface Session {
  id: string;
  technicalScore: number | null;
  communicationScore: number | null;
  overallScore: number | null;
  strengths: string[];
  improvements: string[];
  createdAt: string;
}

interface InterviewResult {
  id: string;
  role: string;
  status: string;
  pastSessions: Session[];
}

export default function AllResultsPage() {
  const { id } = useParams();
  const [results, setResults] = useState<InterviewResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchResults = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await axios.get(`/api/sessions/results/${id}`);
        if (res.data.success) {
          setResults(res.data.data);
        } else {
          setError(res.data.error || "Failed to fetch results.");
        }
      } catch (err: any) {
        setError(err.response?.data?.error || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[80vh] text-pink-500">
        Loading results...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-[80vh] text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-pink-500">All Results</h1>

      {results.map((interview) => (
        <motion.div
          key={interview.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gray-900 border border-pink-500 shadow-lg">
            <CardContent className="p-6 space-y-4">
              <h2 className="text-xl font-semibold text-white">
                Role: {interview.role}
              </h2>
              <p className="text-gray-400">Status: {interview.status}</p>

              {interview.pastSessions.map((session) => (
                <div
                  key={session.id}
                  className="bg-gray-800 p-4 rounded-xl space-y-3"
                >
                  <p className="text-sm text-gray-400">
                    Date: {new Date(session.createdAt).toLocaleString()}
                  </p>

                  {/* Scores */}
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-gray-900 rounded-lg">
                      <p className="text-pink-400 font-bold">Tech</p>
                      <p className="text-white">
                        {session.technicalScore ?? "N/A"}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-900 rounded-lg">
                      <p className="text-pink-400 font-bold">Comm</p>
                      <p className="text-white">
                        {session.communicationScore ?? "N/A"}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-900 rounded-lg">
                      <p className="text-pink-400 font-bold">Overall</p>
                      <p className="text-white">
                        {session.overallScore ?? "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Strengths */}
                  {session.strengths.length > 0 && (
                    <div>
                      <h3 className="text-pink-400 font-semibold">
                        Strengths
                      </h3>
                      <ul className="list-disc list-inside text-gray-300 text-sm">
                        {session.strengths.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Improvements */}
                  {session.improvements.length > 0 && (
                    <div>
                      <h3 className="text-pink-400 font-semibold">
                        Improvements
                      </h3>
                      <ul className="list-disc list-inside text-gray-300 text-sm">
                        {session.improvements.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
