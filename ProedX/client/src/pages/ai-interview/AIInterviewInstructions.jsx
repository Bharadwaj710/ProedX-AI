import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Clock, 
  Timer, 
  Camera, 
  MonitorOff, 
  ShieldAlert, 
  ArrowRight, 
  X,
  Bot,
  Loader2
} from "lucide-react";
import ThemeToggle from "../../components/ThemeToggle";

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
  const [isStarting, setIsStarting] = useState(false);

  const handleStart = () => {
    if (isStarting) return;
    setIsStarting(true);
    // Brief delay so the user sees the loading state before navigation
    setTimeout(() => {
      navigate(`/ai-interview?courseId=${courseId}`);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex items-center justify-center px-4 relative overflow-hidden font-sans transition-colors duration-300">
      
      {/* Theme Toggle */}
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggle variant="pill" />
      </div>

      {/* Ambient Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/10 dark:bg-blue-500/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-indigo-400/10 dark:bg-indigo-500/10 blur-[120px] -z-10 pointer-events-none" />

      <motion.div 
        {...fadeUp}
        className="max-w-md w-full bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-black/40 p-8 sm:p-10 relative"
      >
        {/* Close Button */}
        <button 
          onClick={() => navigate("/student/dashboard")}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:bg-slate-50 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200 rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        {/* Header Icon */}
        <div className="w-14 h-14 bg-blue-50 dark:bg-blue-500/15 border border-blue-100 dark:border-blue-500/30 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6 shadow-sm">
          <Bot size={28} />
        </div>

        {/* Title & Subtitle */}
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-2">
          AI Mock Interview
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
          Please review the following guidelines carefully before starting your session.
        </p>

        {/* Instructions List (Upgraded from standard <ul>) */}
        <div className="space-y-4 mb-10">
          {instructionList.map((item, idx) => (
            <div key={idx} className="flex items-start gap-3.5">
              <div className="mt-0.5 p-1.5 bg-slate-50 dark:bg-navy-800 rounded-lg text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-700 flex-shrink-0 shadow-sm">
                <item.icon size={16} />
              </div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-snug pt-0.5">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={handleStart}
            disabled={isStarting}
            className="relative w-full inline-flex items-center justify-center gap-2 py-3.5 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-md overflow-hidden"
          >
            {/* Shimmer sweep when loading */}
            <AnimatePresence>
              {isStarting && (
                <motion.span
                  initial={{ x: "-100%" }}
                  animate={{ x: "200%" }}
                  transition={{ duration: 0.9, ease: "easeInOut", repeat: Infinity }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
                />
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              {isStarting ? (
                <motion.span
                  key="loading"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.15 }}
                  className="inline-flex items-center gap-2.5"
                >
                  <Loader2 size={16} className="animate-spin" />
                  Preparing your session…
                </motion.span>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.15 }}
                  className="inline-flex items-center gap-2"
                >
                  Start Interview <ArrowRight size={16} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          
          <button
            onClick={() => navigate("/student/dashboard")}
            disabled={isStarting}
            className="w-full py-3.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-sm hover:bg-slate-50 dark:hover:bg-navy-750 hover:text-slate-900 dark:hover:text-slate-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Cancel & Return
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AIInterviewInstructions;