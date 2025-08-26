// /app/interview/[id]/page.tsx  (or /pages/interview/[id].tsx if using pages dir)
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import Webcam from "react-webcam";
import vapi from "@/utils/vapi"; // your `new Vapi(...)` wrapper
import { toast } from "sonner";
import { User, Phone, Video, VideoOff } from "lucide-react";

type TranscriptEntry = { question: string; answer: string };
type TranscriptState = { transcript: TranscriptEntry[] };
type InterviewDetails = {
    id: string;
    role?: string;
    user?: { id?: string; fullName?: string; email?: string };
    // add other fields returned by your API if present
};

export default function InterviewPageClient() {

    
    const { id: rawId } = useParams() as { id?: string };
    const id = useMemo(() => (Array.isArray(rawId) ? rawId[0] : rawId), [rawId]);
    const router = useRouter();

    const [interviewDetails, setInterviewDetails] = useState<InterviewDetails | null>(null);
    const [loadingDetails, setLoadingDetails] = useState(true);

    const [inCall, setInCall] = useState(true);
    const [webcamOn, setWebcamOn] = useState(false);

    const [transcript, setTranscript] = useState<TranscriptState>({ transcript: [] });
    const lastAssistantRef = useRef<string | null>(null); // store last assistant utterance (question)
    const startedRef = useRef(false);

    // fetch interview details
    useEffect(() => {
        if (!id) return;
        let mounted = true;
        setLoadingDetails(true);

        (async () => {
            try {
                const res = await axios.get(`/api/interviews/getInterviewDetailsbyId/${id}`);
                if (res.data?.success) {
                    if (mounted) {
                        setInterviewDetails(res.data.data);
                        toast.success("Interview details loaded");
                    }
                } else {
                    toast.error(res.data?.error ?? "Failed to load interview details");
                }
            } catch (err) {
                console.error("fetch interview details error:", err);
                toast.error("Could not fetch interview details");
            } finally {
                if (mounted) setLoadingDetails(false);
            }
        })();

        return () => {
            mounted = false;
        };
    }, [id]);

    // start/stop webcam (react-webcam shown/hidden)
    useEffect(() => {
        // no direct side effects required; react-webcam handles camera lifecycle.
        return () => {
            // cleanup not strictly necessary for react-webcam,
            // but ensure webcamOn state is false on unmount
            setWebcamOn(false);
        };
    }, []);

    // Initialize Vapi once interview details are available
    useEffect(() => {
        if (!interviewDetails || !id) return;

        if (startedRef.current) return; // only start once
        startedRef.current = true;

        // construct system prompt instructing agent to ask at least 5 questions
        const role = interviewDetails.role ?? "Software Engineer";
        const userName = interviewDetails.user?.fullName ?? "candidate";

        const systemPrompt = `
You are an AI interviewer for the role: "${role}".
Ask at least 5 questions mixing technical and communication/behavioral topics relevant to ${role}.
Begin by greeting the candidate by name: "Hi ${userName}, let's get started".
Ask one question at a time and wait for the candidate's spoken response before continuing.
If appropriate, ask the candidate: "How many questions would you like to answer today?" and adapt to their preference.
After the agreed number (minimum 5) or after 5-7 questions, summarize performance and end the interview politely.
Be friendly, concise, and provide short encouraging comments after answers.
Record each question and the user's answer for transcription purposes.
`.trim();

        // start the vapi assistant with provided config
        try {
            vapi.start({
                name: "AI Interviewer",
                firstMessage: `Hi ${userName}! I'm your AI interviewer for the ${role} role.`,
                model: {
                    provider: "openai",
                    model: "gpt-4",
                    messages: [{ role: "system", content: systemPrompt }],
                },
                transcriber: {
                    provider: "deepgram", // adjust to your provider
                    model: "nova-2",
                    language: "en-US",
                },
                voice: {
                    provider: "playht",
                    voiceId: "jennifer",
                },
                metadata: {
                    interviewId: id,
                    role,
                    userName,
                },
            });

            // message handler - adapt to your vapi message shape
            const onMessage = (msg: any) => {
                // Debug log for dev
                console.log("[vapi message]", msg);

                // 1) Assistant utterance - treat as question if it ends with ? or if role === 'assistant'
                // We push a new question object (answer empty) when assistant asks
                const assistantText =
                    (msg?.role === "assistant" && (msg?.text || msg?.content || msg?.message)) ||
                    (msg?.type === "assistant" && msg?.text);

                if (assistantText && typeof assistantText === "string") {
                    // heuristics: treat as question if contains '?', or begins with 'Q:' etc.
                    const looksLikeQuestion = assistantText.trim().endsWith("?") || /question/i.test(assistantText.slice(0, 30));
                    if (looksLikeQuestion || msg?.role === "assistant") {
                        // append question
                        setTranscript((prev) => {
                            const next = { ...prev, transcript: [...prev.transcript, { question: assistantText.trim(), answer: "" }] };
                            lastAssistantRef.current = assistantText.trim();
                            return next;
                        });
                        return;
                    }
                }

                // 2) User answer events:
                // Many SDKs emit user speech as messages with role === 'user' OR event.type === 'transcript.final'
                const userText =
                    (msg?.role === "user" && (msg?.text || msg?.content || msg?.message)) ||
                    (msg?.type === "transcript" && msg?.final && msg?.text) ||
                    (msg?.event === "transcript" && msg?.isFinal && msg?.text) ||
                    (msg?.text && msg?.source === "user");

                if (userText && typeof userText === "string") {
                    // attach answer to last question
                    setTranscript((prev) => {
                        const copy = [...prev.transcript];
                        if (copy.length === 0) {
                            // No question yet — create a placeholder question
                            copy.push({ question: "User answer (no prior AI question)", answer: userText.trim() });
                        } else {
                            // attach to last empty answer slot
                            const lastIndex = copy.length - 1;
                            // If last question already has answer, push as follow-up Q/A
                            if (copy[lastIndex].answer && copy[lastIndex].answer.trim().length > 0) {
                                copy.push({ question: "Follow-up (user spoke)", answer: userText.trim() });
                            } else {
                                copy[lastIndex].answer = userText.trim();
                            }
                        }
                        return { transcript: copy };
                    });

                    return;
                }

                // 3) Fallback: if msg.text exists and none of above matched, treat based on msg.role
                if (msg?.text && typeof msg.text === "string") {
                    if (msg.role === "assistant") {
                        setTranscript((prev) => ({ transcript: [...prev.transcript, { question: msg.text.trim(), answer: "" }] }));
                        lastAssistantRef.current = msg.text.trim();
                    } else if (msg.role === "user") {
                        setTranscript((prev) => {
                            const copy = [...prev.transcript];
                            if (copy.length === 0) copy.push({ question: "(no Q)", answer: msg.text.trim() });
                            else copy[copy.length - 1].answer = msg.text.trim();
                            return { transcript: copy };
                        });
                    }
                }
            };

            const onSessionEnded = () => {
                console.log("Vapi session ended event");
            };

            // register listeners - adapt to your vapi API (some use vapi.onMessage, vapi.addListener etc.)
            vapi.on?.("message", onMessage);
            vapi.on("call-end", onSessionEnded);


            // cleanup
            return () => {
                vapi.off?.("message", onMessage);
                vapi.off?.("call-end", onSessionEnded);
                try { vapi.stop?.(); } catch (e) { /* ignore */ }
            };
        } catch (err) {
            console.error("vapi start error:", err);
            toast.error("Failed to start AI interviewer");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [interviewDetails, id]);

    // complete and save transcript
    const completeAndSave = async () => {
        try {
          await axios.post(`/api/sessions/complete/${id}`, { 
            interviewId: id, 
            transcript: transcript.transcript   // 👈 send array only
          });
          toast.success("Transcript saved");
        } catch (err) {
          console.error("Failed to save transcript:", err);
          toast.error("Failed to save transcript");
        }
      };
      

    // End call handler
    const handleEndCall = async () => {
        try {
            // stop vapi agent
            vapi.stop?.();
        } catch (err) {
            console.warn("vapi stop warning:", err);
        } finally {
            await completeAndSave();
            setWebcamOn(false);
            setInCall(false);
            // optional redirect after a short delay
            setTimeout(() => router.push("/pages/dashboard"), 700);
        }
    };

    // UI rendering
    if (loadingDetails) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
                Loading interview...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-6">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left: Video area (two columns on desktop) */}
                <div className="md:col-span-2 grid grid-rows-2 gap-6">
                    <div className="bg-black rounded-xl overflow-hidden shadow-lg flex items-center justify-center h-80 relative">
                        {webcamOn ? (
                            <Webcam
                                mirrored
                                audio
                                videoConstraints={{ facingMode: "user" }}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="text-gray-400">Webcam Off</div>
                        )}

                        <div className="absolute top-4 left-4 flex items-center gap-2 bg-gray-800/70 px-3 py-1 rounded-full">
                            <User className="w-5 h-5 text-pink-500" />
                            <span className="text-sm font-medium">{interviewDetails?.user?.fullName ?? "You"}</span>
                        </div>
                    </div>

                    <div className="bg-gray-800 rounded-xl p-4 h-64 overflow-auto">
                        <h3 className="text-lg font-semibold text-pink-400 mb-2">Live Transcript</h3>
                        {transcript.transcript.length === 0 ? (
                            <p className="text-gray-400">No Q&A yet — the AI will start asking questions shortly.</p>
                        ) : (
                            transcript.transcript.map((t, i) => (
                                <div key={i} className="mb-3">
                                    <p className="text-indigo-300 font-medium">Q: {t.question}</p>
                                    <p className="text-green-200 ml-2">A: {t.answer || <span className="text-gray-500 italic">listening…</span>}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Right: AI box & controls */}
                <aside className="flex flex-col gap-6">
                    <div className="bg-gray-800 rounded-xl p-6 flex flex-col items-center gap-4">
                        <img
                            src="/ai-avatar.png"
                            alt="AI"
                            className="w-36 h-36 rounded-full object-cover shadow-xl"
                        />
                        <div className="text-center">
                            <h4 className="text-lg font-semibold">AI Interviewer</h4>
                            <p className="text-gray-400 text-sm">Conducting the interview for <b>{interviewDetails?.role ?? "role"}</b></p>
                        </div>
                    </div>

                    <div className="bg-gray-800 rounded-xl p-4 space-y-3">
                        <div className="flex gap-2">
                            <button
                                onClick={() => setWebcamOn((s) => !s)}
                                className={`flex-1 px-4 py-2 rounded-md font-semibold ${webcamOn ? "bg-gray-600" : "bg-green-600"}`}
                            >
                                {webcamOn ? <span className="flex items-center justify-center gap-2"><VideoOff className="w-4 h-4" /> Stop Webcam</span> : <span className="flex items-center justify-center gap-2"><Video className="w-4 h-4" /> Start Webcam</span>}
                            </button>

                            <button onClick={handleEndCall} className="flex-1 px-4 py-2 rounded-md bg-red-600 font-semibold">
                                <span className="flex items-center justify-center gap-2"><Phone className="w-4 h-4" /> End Interview</span>
                            </button>
                        </div>

                        <div className="text-xs text-gray-400">
                            AI will ask at least 5 questions. If it asks how many you'd like to answer, reply verbally.
                        </div>
                    </div>

                    <div className="bg-gray-800 rounded-xl p-4">
                        <h5 className="text-sm text-gray-300 font-semibold mb-2">Interview details</h5>
                        <dl className="text-sm text-gray-400 space-y-1">
                            <div><span className="text-gray-200 font-medium">Role: </span>{interviewDetails?.role ?? "-"}</div>
                            <div><span className="text-gray-200 font-medium">Candidate: </span>{interviewDetails?.user?.fullName ?? "-"}</div>
                            <div><span className="text-gray-200 font-medium">Interview ID: </span>{id}</div>
                        </dl>
                    </div>
                </aside>
            </div>
        </div>
    );
}
