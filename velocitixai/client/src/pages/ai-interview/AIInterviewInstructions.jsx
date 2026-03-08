import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Clock, 
  Timer, 
  Camera, 
  MonitorOff, 
  ShieldAlert, 
  ArrowRight, 
  X,
  Bot
} from "lucide-react";

// --- Animation Helper ---
const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
};

// --- Structured Instruction Data ---
const instructionList = [
  { icon: Clock, text: "Interview duration is approximately 10 minutes." },
  { icon: Timer, text: "Each question must be answered within 2 minutes." },
  { icon: Camera, text: "Camera and microphone access is strictly required." },
  { icon: MonitorOff, text: "Avoid distractions or switching browser tabs." },
  { icon: ShieldAlert, text: "Do not use external help or secondary devices." }
];

const AIInterviewInstructions = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const courseId = new URLSearchParams(location.search).get("courseId");

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center px-4 relative overflow-hidden font-sans">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-indigo-400/10 blur-[120px] -z-10 pointer-events-none" />

      <motion.div 
        {...fadeUp}
        className="max-w-md w-full bg-white border border-slate-200/80 rounded-3xl shadow-xl shadow-slate-200/40 p-8 sm:p-10 relative"
      >
        {/* Close Button */}
        <button 
          onClick={() => navigate("/student/dashboard")}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-700 rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        {/* Header Icon */}
        <div className="w-14 h-14 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6 shadow-sm">
          <Bot size={28} />
        </div>

        {/* Title & Subtitle */}
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">
          AI Mock Interview
        </h2>
        <p className="text-sm text-slate-500 mb-8">
          Please review the following guidelines carefully before starting your session.
        </p>

        {/* Instructions List (Upgraded from standard <ul>) */}
        <div className="space-y-4 mb-10">
          {instructionList.map((item, idx) => (
            <div key={idx} className="flex items-start gap-3.5">
              <div className="mt-0.5 p-1.5 bg-slate-50 rounded-lg text-slate-500 border border-slate-100 flex-shrink-0 shadow-sm">
                <item.icon size={16} />
              </div>
              <p className="text-sm font-medium text-slate-700 leading-snug pt-0.5">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all"
            onClick={() => navigate(`/ai-interview?courseId=${courseId}`)}
          >
            Start Interview <ArrowRight size={16} />
          </button>
          
          <button
            className="w-full py-3.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 hover:text-slate-900 transition-colors"
            onClick={() => navigate("/student/dashboard")}
          >
            Cancel & Return
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AIInterviewInstructions;