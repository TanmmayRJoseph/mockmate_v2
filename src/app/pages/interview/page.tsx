"use client";

import { useState } from "react";
import Webcam from "react-webcam";
import { User, Phone, Video, VideoOff } from "lucide-react";
import Link from "next/link";

export default function InterviewPage() {
  const [inCall, setInCall] = useState(true);
  const [webcamOn, setWebcamOn] = useState(false);

  const endCall = () => {
    setWebcamOn(false);
    setInCall(false);
  };

  // If call is not in progress screen
  if (!inCall) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white px-4 gap-6">
        <h1 className="text-3xl font-bold text-pink-500">Call Ended</h1>
        <p className="text-gray-400">
          You can review your interviews or check your results below.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/pages/dashboard"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition"
          >
            Back to Dashboard
          </Link>
          <Link
            href="/pages/results"
            className="px-6 py-3 bg-pink-500 hover:bg-pink-600 rounded-lg font-semibold transition"
          >
            Check Results
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row gap-6 p-6 min-h-screen bg-gray-900 text-white relative">
      {/* User Video */}
      <div className="flex-1 bg-black rounded-xl overflow-hidden shadow-lg flex items-center justify-center relative">
        {webcamOn ? (
          <Webcam
            mirrored
            audio={true}
            videoConstraints={{ facingMode: "user" }}
            className="w-full h-80 md:h-full object-cover rounded-lg"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-gray-400">
            Webcam Off
          </div>
        )}
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-gray-800/70 px-3 py-1 rounded-full shadow-md">
          <User className="w-5 h-5 text-pink-500" />
          <span className="text-sm font-medium text-white">You</span>
        </div>
      </div>

      {/* AI Interviewer */}
      <div className="flex-1 bg-gray-800 rounded-xl flex flex-col items-center justify-center relative shadow-lg p-6">
        <img
          src="https://imgs.search.brave.com/LH5LLlIJBo8dZwbudPw1c0ikkwvgDOKolhBkC8MDZxs/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93d3cu/aGV5Z2VuLmNvbS9f/bmV4dC9pbWFnZT91/cmw9aHR0cHM6Ly9k/eW5hbWljLmhleWdl/bi5haS93d3cvQXZh/dGFyJTIwSHViJTIw/LSUyMFBhZ2UvUGhv/dG8zTkVUV09SSy5t/cDQvaWstdGh1bWJu/YWlsLmpwZz91cGRh/dGVkQXQ9MTc0Mzc4/NjE3ODE1NCZ3PTE1/MzYmcT03NQ"
          alt="AI Interviewer"
          className="w-36 h-36 rounded-full object-cover shadow-xl"
        />
        <span className="mt-3 text-gray-300 font-semibold text-lg">
          AI Interviewer
        </span>
        <p className="text-gray-400 mt-2 text-center">
          This AI will guide you through the interview process.
        </p>
      </div>

      {/* Controls */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 flex gap-4">
        <button
          onClick={() => setWebcamOn((prev) => !prev)}
          className={`px-6 py-3 rounded-full flex items-center gap-2 font-semibold transition ${webcamOn
            ? "bg-gray-600 hover:bg-gray-500"
            : "bg-green-600 hover:bg-green-700"
            }`}
        >
          {webcamOn ? (
            <VideoOff className="w-5 h-5" />
          ) : (
            <Video className="w-5 h-5" />
          )}
          {webcamOn ? "Stop Webcam" : "Start Webcam"}
        </button>

        <button
          onClick={endCall}
          className="px-6 py-3 bg-red-600 rounded-full flex items-center gap-2 hover:bg-red-700 transition-shadow shadow-xl font-semibold"
        >
          <Phone className="w-5 h-5" />
          End Call
        </button>
      </div>
    </div>
  );
}
