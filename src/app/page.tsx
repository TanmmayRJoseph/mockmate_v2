"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Mic, BarChart } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-gray-900 to-black text-white">
      {/* ====== HERO SECTION ====== */}
      <section className="relative flex flex-col items-center justify-center flex-1 text-center px-6 py-24">
        {/* Subtle Motion Background */}
        <motion.div
          className="absolute inset-0 -z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ duration: 2 }}
        >
          <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-indigo-500/30 blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-purple-500/20 blur-3xl animate-pulse" />
        </motion.div>

        <motion.h1
          className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          Ace Your Next Interview with AI
        </motion.h1>

        <motion.p
          className="mt-6 max-w-2xl text-lg text-gray-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Practice real-time voice interviews with an AI coach and get
          personalized feedback to level up your career.
        </motion.p>

        <motion.div
          className="mt-8 flex gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button
            size="lg"
            className="bg-indigo-500 hover:bg-indigo-600 text-white shadow-xl rounded-xl"
            onClick={() => router.push("/pages/schedule")}
          >
            Schedule Interview
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-white/30 text-black hover:bg-white/10 rounded-xl"
            onClick={() => router.push("/pages/signup")}
          >
            Sign Up
          </Button>
        </motion.div>
      </section>

      {/* ====== FEATURES SECTION ====== */}
      <section className="py-20 px-6 bg-black/40 backdrop-blur-xl border-t border-white/10">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-semibold mb-12">Why Choose Us?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="bg-white/5 border-white/10 backdrop-blur-md rounded-2xl shadow-lg">
              <CardHeader>
                <Brain className="w-10 h-10 text-indigo-400 mb-2" />
                <CardTitle className="text-white">AI-Powered Interviews</CardTitle>
              </CardHeader>
              <CardContent className="text-gray-400">
                Train with an advanced AI interviewer that adapts to your role and
                skill level.
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="bg-white/5 border-white/10 backdrop-blur-md rounded-2xl shadow-lg">
              <CardHeader>
                <Mic className="w-10 h-10 text-purple-400 mb-2" />
                <CardTitle className="text-white">Voice Conversations</CardTitle>
              </CardHeader>
              <CardContent className="text-gray-400">
                Experience natural voice interactions just like real interviews.
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="bg-white/5 border-white/10 backdrop-blur-md rounded-2xl shadow-lg">
              <CardHeader>
                <BarChart className="w-10 h-10 text-pink-400 mb-2" />
                <CardTitle className="text-white">Personalized Feedback</CardTitle>
              </CardHeader>
              <CardContent className="text-gray-400">
                Get instant insights on communication, technical skills, and areas
                of improvement.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ====== FOOTER ====== */}
      <footer className="py-6 text-center text-gray-400 text-sm border-t border-white/10">
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <p>© {new Date().getFullYear()} AI Interview Coach. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="/about" className="hover:text-white">About</a>
            <a href="/contact" className="hover:text-white">Contact</a>
            <a href="/privacy" className="hover:text-white">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
