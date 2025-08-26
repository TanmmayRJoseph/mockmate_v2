"use client";

import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Mail, Lock, User } from "lucide-react";
import { toast } from "sonner";

export default function SignupPage() {
    const router = useRouter();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [passwordHash, setPasswordHash] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg(null);

        try {
            const res = await axios.post("/api/auth/signup", {
                fullName,
                email,
                passwordHash,
            });

            if (res.data.success) {
                toast.success("User registered successfully");
                router.push("/pages/login");
            }
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Something went wrong!");
            setErrorMsg(error.response?.data?.error || "Something went wrong!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black p-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="w-full max-w-md"
            >
                <Card className="backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-center text-white text-2xl font-semibold">
                            Create an Account
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Full Name */}
                            <div className="relative">
                                <User className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                                <Input
                                    type="text"
                                    placeholder="Full Name"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                                />
                            </div>

                            {/* Email */}
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                                <Input
                                    type="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                                />
                            </div>

                            {/* Password */}
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                                <Input
                                    type="password"
                                    placeholder="Password"
                                    value={passwordHash}
                                    onChange={(e) => setPasswordHash(e.target.value)}
                                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                                />
                            </div>

                            {/* Error Message */}
                            {errorMsg && (
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-red-400 text-sm text-center"
                                >
                                    {errorMsg}
                                </motion.p>
                            )}

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                className="w-full bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl shadow-lg"
                                disabled={loading}
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                                ) : null}
                                {loading ? "Signing up..." : "Sign Up"}
                            </Button>
                        </form>

                        <p className="text-center text-gray-400 text-sm mt-4">
                            Already have an account?{" "}
                            <span
                                className="text-indigo-400 hover:underline cursor-pointer"
                                onClick={() => router.push("/pages/login")}
                            >
                                Log in
                            </span>
                        </p>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
