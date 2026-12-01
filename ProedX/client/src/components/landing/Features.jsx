import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  CheckCircle2,
  AlertCircle,
  XCircle,
  RefreshCw,
  Sparkles,
  ShieldAlert,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// GRAPHIC A: Course Catalog
// → Sits beside "01 AI Career Assessment"
// ─────────────────────────────────────────────────────────────────────────────
const CourseCatalogGraphic = () => {
  const courses = [
    {
      badge: "HIGHLY RECOMMENDED",
      badgeCls: "text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/25",
      accentCls: "from-emerald-400 to-teal-400",
      title: "AWS Basics for Cloud Engineers",
      subtitle: "Quick-start for AWS core services.",
      skills: ["AWS", "Cloud", "UX"],
      score: 8,
    },
    {
      badge: "RECOMMENDED",
      badgeCls: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/25",
      accentCls: "from-amber-400 to-orange-400",
      title: "CSS Intermediate Course",
      subtitle: "Flexbox, Grid & advanced CSS.",
      skills: ["Flexbox", "Grid", "CSS"],
      score: 6,
    },
  ];

  return (
    <div className="relative w-full h-full bg-[#f8fafc] dark:bg-navy-950 flex items-center justify-center p-3 md:p-5 overflow-hidden transition-colors duration-200">
      <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-blue-100/40 dark:bg-blue-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-violet-100/30 dark:bg-violet-500/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-[340px] flex flex-col gap-2.5"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1 mb-0.5">
              <Sparkles className="w-2.5 h-2.5 text-blue-500 dark:text-blue-400" />
              <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-blue-500 dark:text-blue-400">Library</span>
            </div>
            <p className="text-[13px] font-bold text-slate-800 dark:text-slate-100 leading-tight">Course Catalog</p>
            <p className="text-[9px] text-slate-400 dark:text-slate-400 mt-0.5">AI-curated to your goals & skills</p>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-navy-850 text-[8px] text-slate-500 dark:text-slate-300 font-semibold shadow-sm">
            <RefreshCw className="w-2.5 h-2.5" />
            Refresh
          </div>
        </div>

        <div className="flex gap-2">
          {/* Profile sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="w-[86px] shrink-0 bg-white dark:bg-navy-850 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-sm p-2.5 flex flex-col gap-1.5"
          >
            <div className="flex items-center gap-1.5 pb-1.5 border-b border-slate-100 dark:border-slate-800">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center shrink-0">
                <span className="text-[7px] font-bold text-white">K</span>
              </div>
              <span className="text-[8px] font-bold text-slate-700 dark:text-slate-200 leading-tight">Your Profile</span>
            </div>

            {[
              { lbl: "ROLE", val: "Web Dev" },
              { lbl: "LEVEL", val: "Intermediate" },
              { lbl: "DOMAIN", val: "Tech & AI" },
            ].map((r) => (
              <div key={r.lbl}>
                <p className="text-[6.5px] font-bold tracking-[0.1em] text-slate-400 dark:text-slate-500 uppercase mb-0.5">{r.lbl}</p>
                <span className="text-[7.5px] font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-navy-900 border border-slate-100 dark:border-slate-700/50 rounded px-1 py-0.5 inline-block leading-none">
                  {r.val}
                </span>
              </div>
            ))}

            <div>
              <p className="text-[6.5px] font-bold tracking-[0.1em] text-slate-400 dark:text-slate-500 uppercase mb-1">SKILLS</p>
              <div className="flex flex-wrap gap-0.5">
                {["JS", "Python", "AWS", "CSS"].map((s) => (
                  <span key={s} className="text-[6.5px] bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-100 dark:border-blue-500/25 rounded px-1 py-0.5 leading-none">{s}</span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Course cards */}
          <div className="flex-1 flex flex-col gap-2">
            {courses.map((c, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.18 + i * 0.14, duration: 0.38 }}
                className="bg-white dark:bg-navy-850 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-sm overflow-hidden"
              >
                <div className={`h-[2.5px] w-full bg-gradient-to-r ${c.accentCls}`} />
                <div className="p-2.5">
                  <div className="flex items-start justify-between gap-1 mb-1.5">
                    <span className={`text-[6.5px] font-bold px-1.5 py-0.5 rounded border leading-none ${c.badgeCls}`}>
                      {c.badge}
                    </span>
                    <div className="flex items-center gap-0.5 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/25 rounded px-1 py-0.5 shrink-0">
                      <CheckCircle2 className="w-2 h-2 text-emerald-500 dark:text-emerald-400" />
                      <span className="text-[6.5px] font-bold text-emerald-600 dark:text-emerald-300 leading-none">Enrolled</span>
                    </div>
                  </div>
                  <p className="text-[9px] font-bold text-slate-800 dark:text-slate-100 leading-snug mb-0.5">{c.title}</p>
                  <p className="text-[7.5px] text-slate-400 dark:text-slate-400 leading-snug mb-1.5">{c.subtitle}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-0.5">
                      {c.skills.map((s) => (
                        <span key={s} className="text-[6.5px] bg-slate-100 dark:bg-navy-800 text-slate-500 dark:text-slate-300 rounded px-1 py-0.5 leading-none">{s}</span>
                      ))}
                    </div>
                    <span className="text-[7px] font-bold text-slate-500 dark:text-slate-400">Score: {c.score}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRAPHIC B: AI Live Interview + Transcript
// → Sits beside "04 Transcript & Quiz Automation" (Row 2, Cell 1)
// ─────────────────────────────────────────────────────────────────────────────
const InterviewTranscriptGraphic = () => {
  const lines = [
    { w: "w-4/5", delay: 0.2 },
    { w: "w-3/5", delay: 0.5 },
    { w: "w-2/3", delay: 0.8 },
    { w: "w-1/2", delay: 1.1 },
    { w: "w-3/4", delay: 1.4 },
  ];

  return (
    <div className="relative w-full h-full flex items-center justify-center p-3 md:p-5 bg-[#f8fafc] dark:bg-navy-950 overflow-hidden transition-colors duration-200">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-64 h-48 rounded-full bg-indigo-500/6 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="relative w-full max-w-[310px] rounded-2xl border border-slate-700 bg-[#0f1117] overflow-hidden"
        style={{ boxShadow: "0 24px 48px -12px rgba(0,0,0,0.45), 0 0 0 1px rgba(148,163,184,0.08)" }}
      >
        {/* Browser chrome */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-slate-700/70 bg-[#161b27]">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500/90" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400/90" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
          <div className="ml-3 flex-1 h-5 rounded-md bg-slate-700/50 flex items-center px-2.5 gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-500" />
            <span className="text-[8.5px] text-slate-400">live-interview.proedx.app</span>
          </div>
        </div>

        <div className="flex h-[200px]">
          {/* Left: webcam */}
          <div className="relative w-[44%] bg-[#0d1017] flex flex-col items-center justify-center border-r border-slate-700/40 shrink-0 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-16 h-16 rounded-full bg-blue-600/12 blur-2xl"
              />
            </div>

            <div className="relative flex flex-col items-center gap-1.5 z-10">
              <motion.div
                animate={{ boxShadow: ["0 0 0 0 rgba(99,102,241,0)", "0 0 14px 5px rgba(99,102,241,0.2)", "0 0 0 0 rgba(99,102,241,0)"] }}
                transition={{ duration: 2.8, repeat: Infinity }}
                className="w-11 h-11 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 border border-slate-500/30 flex items-center justify-center"
              >
                <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                  <circle cx="14" cy="10" r="5" fill="#64748b" />
                  <path d="M4 26c0-5.523 4.477-10 10-10s10 4.477 10 10" fill="#64748b" />
                </svg>
              </motion.div>
              <div className="flex items-center gap-1 bg-black/50 rounded-full px-2 py-0.5 border border-slate-700/50">
                <motion.div animate={{ opacity: [1, 0.15, 1] }} transition={{ duration: 1.1, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                <span className="text-[7.5px] font-bold text-rose-400 tracking-widest uppercase">REC</span>
              </div>
            </div>

            <div className="absolute top-2 left-2 bg-blue-600/20 border border-blue-500/25 rounded-md px-1.5 py-0.5">
              <span className="text-[7.5px] font-bold text-blue-300">1 / 10</span>
            </div>

            <div className="absolute bottom-2.5 left-2 right-2">
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-[6.5px] text-slate-500 uppercase tracking-widest">Answering</span>
                <span className="text-[6.5px] text-emerald-400 font-mono">68s</span>
              </div>
              <div className="h-[3px] rounded-full bg-slate-700/80 overflow-hidden">
                <motion.div
                  initial={{ width: "90%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400"
                />
              </div>
            </div>
          </div>

          {/* Right: transcript */}
          <div className="flex-1 flex flex-col justify-start p-3 gap-2 bg-[#0f1117]">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Mic className="w-3 h-3 text-blue-400 shrink-0" />
              <span className="text-[7.5px] font-bold text-slate-400 tracking-[0.1em] uppercase">Live Transcript</span>
              <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.9, repeat: Infinity }} className="w-1 h-1 rounded-full bg-blue-400 ml-auto" />
            </div>
            {lines.map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 6 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: line.delay, duration: 0.35 }}
                className={`h-[7px] ${line.w} rounded-full bg-slate-700/70`}
              />
            ))}
            <motion.div
              animate={{ opacity: [0.35, 0.9, 0.35] }}
              transition={{ duration: 1.1, repeat: Infinity }}
              className="h-[7px] w-2/5 rounded-full bg-blue-500/40"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRAPHIC C: Quiz Result
// → Sits beside "02 Adaptive Interview Engine" (Row 1, Cell 4 area — swapped to Row 2 Cell 3)
// ─────────────────────────────────────────────────────────────────────────────
const QuizResultGraphic = () => {
  const questions = [
    { q: "What CSS property changes font of text?", status: "correct", ans: "font-family" },
    { q: "Resource for open-source fonts?", status: "correct", ans: "fonts.google.com" },
    { q: "Why list multiple font families?", status: "partial", ans: "Browser support" },
    { q: "Property for italic font style?", status: "correct", ans: "font-style" },
  ];

  const cfg = {
    correct: { Icon: CheckCircle2, iconCls: "text-emerald-500 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-500/10", border: "border-emerald-100 dark:border-emerald-500/25", label: "Correct", labelCls: "text-emerald-600 dark:text-emerald-300" },
    partial: { Icon: AlertCircle, iconCls: "text-amber-500 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-500/10", border: "border-amber-100 dark:border-amber-500/25", label: "Partially correct", labelCls: "text-amber-600 dark:text-amber-300" },
    wrong: { Icon: XCircle, iconCls: "text-rose-500 dark:text-rose-400", bg: "bg-rose-50 dark:bg-rose-500/10", border: "border-rose-100 dark:border-rose-500/25", label: "Incorrect", labelCls: "text-rose-600 dark:text-rose-300" },
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-white dark:bg-navy-950 p-3 md:p-5 overflow-hidden transition-colors duration-200">
      <div className="absolute top-4 left-6 w-36 h-36 rounded-full bg-emerald-50/80 dark:bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-28 h-28 rounded-full bg-blue-50/60 dark:bg-blue-500/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-[290px] bg-white dark:bg-navy-850 rounded-2xl border border-slate-200 dark:border-slate-700/70 overflow-hidden"
        style={{ boxShadow: "0 12px 40px -8px rgba(0,0,0,0.10), 0 0 0 1px rgba(148,163,184,0.15)" }}
      >
        {/* Header */}
        <div className="px-4 pt-3.5 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[12px] font-bold text-slate-800 dark:text-slate-100">Quiz Result</p>
            <p className="text-[8px] text-slate-400 mt-0.5">CSS Fundamentals · 4 questions</p>
          </div>
          {/* Score ring */}
          <div className="relative w-10 h-10">
            <svg width="40" height="40" viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" className="text-slate-100 dark:text-navy-800" strokeWidth="3.5" />
              <motion.circle
                cx="20" cy="20" r="16"
                fill="none"
                stroke="url(#qg)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="100.5"
                initial={{ strokeDashoffset: 100.5 }}
                whileInView={{ strokeDashoffset: 10 }}
                viewport={{ once: true }}
                transition={{ duration: 1.3, delay: 0.3, ease: "easeOut" }}
                transform="rotate(-90 20 20)"
              />
              <defs>
                <linearGradient id="qg" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[9px] font-bold text-slate-800 dark:text-slate-100">90%</span>
            </div>
          </div>
        </div>

        {/* Score strip */}
        <div className="px-4 py-2 bg-slate-50/80 dark:bg-navy-900/70 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
          <span className="text-[8.5px] text-slate-500 dark:text-slate-400">Score:</span>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">90%</span>
          <div className="ml-auto flex items-center gap-2">
            {[{ dot: "bg-emerald-400", lbl: "3 correct" }, { dot: "bg-amber-400", lbl: "1 partial" }].map((s) => (
              <div key={s.lbl} className="flex items-center gap-0.5">
                <div className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                <span className="text-[7px] text-slate-400">{s.lbl}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Question items */}
        <div className="p-3 flex flex-col gap-1.5">
          {questions.map((item, i) => {
            const c = cfg[item.status];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -5 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.12 + i * 0.09, duration: 0.3 }}
                className={`rounded-lg border ${c.border} ${c.bg} px-2.5 py-2`}
              >
                <div className="flex items-start gap-1.5">
                  <c.Icon className={`w-3 h-3 mt-0.5 shrink-0 ${c.iconCls}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[8px] font-semibold text-slate-700 dark:text-slate-200 leading-snug mb-0.5 truncate">
                      {i + 1}. {item.q}
                    </p>
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[7px] font-semibold ${c.labelCls}`}>{c.label}</span>
                      <code className="text-[7px] text-slate-500 dark:text-slate-300 bg-white/80 dark:bg-navy-900/90 border border-slate-100 dark:border-slate-700/60 rounded px-1 py-0.5 font-mono leading-none shrink-0">
                        {item.ans}
                      </code>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// PROCTORING ALERT — inline inside the "05 Strict Integrity" text cell
// ─────────────────────────────────────────────────────────────────────────────
const ProctoringAlertWidget = () => {
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState("idle"); // "idle" | "visible" | "exiting"

  const alerts = [
    { icon: "👁️", text: "Off-screen focus detected", color: "rose" },
    { icon: "🔁", text: "Tab switch attempt flagged", color: "amber" },
    { icon: "👥", text: "Multiple faces detected", color: "rose" },
  ];

  useEffect(() => {
    // Initial delay before first alert appears
    const initialDelay = setTimeout(() => {
      setPhase("visible");
    }, 1200);
    return () => clearTimeout(initialDelay);
  }, []);

  // When phase becomes "visible", schedule the exit after 4s
  useEffect(() => {
    if (phase !== "visible") return;
    const exitTimer = setTimeout(() => setPhase("exiting"), 4000);
    return () => clearTimeout(exitTimer);
  }, [phase, idx]);

  // When phase becomes "exiting", wait for fade-out (600ms), then advance
  useEffect(() => {
    if (phase !== "exiting") return;
    const nextTimer = setTimeout(() => {
      setIdx((p) => (p + 1) % alerts.length);
      setPhase("visible");
    }, 700);
    return () => clearTimeout(nextTimer);
  }, [phase]);

  const a = alerts[idx];
  const isRose = a.color === "rose";
  const isVisible = phase === "visible";

  return (
    <div className="mt-5">
      <div className="flex items-center gap-1.5 mb-2">
        <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Live Monitoring</span>
        <motion.div
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-1.5 h-1.5 rounded-full bg-emerald-400 ml-auto"
        />
      </div>

      {/* Mini viewfinder */}
      <div className="relative h-28 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex flex-col items-center justify-center">
        {/* Grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(rgba(148,163,184,1) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,1) 1px, transparent 1px)`,
            backgroundSize: "18px 18px",
          }}
        />

        {/* Ambient glow — shifts color with alert */}
        <motion.div
          animate={{ opacity: isVisible ? (isRose ? 0.12 : 0.09) : 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className={`absolute inset-0 ${isRose ? "bg-rose-500" : "bg-amber-500"} pointer-events-none`}
        />

        {/* Corner brackets — pulse color on alert */}
        {[
          "top-2 left-2 border-t border-l",
          "top-2 right-2 border-t border-r",
          "bottom-2 left-2 border-b border-l",
          "bottom-2 right-2 border-b border-r",
        ].map((pos, i) => (
          <motion.div
            key={i}
            animate={{
              borderColor: isVisible
                ? isRose ? "rgba(248,113,113,0.55)" : "rgba(251,191,36,0.55)"
                : "rgba(71,85,105,0.5)",
            }}
            transition={{ duration: 1, ease: "easeInOut" }}
            className={`absolute w-3.5 h-3.5 ${pos}`}
          />
        ))}

        {/* Face silhouette */}
        <svg width="32" height="38" viewBox="0 0 32 38" fill="none" opacity="0.18">
          <ellipse cx="16" cy="12" rx="9" ry="10" fill="#94a3b8" />
          <path d="M1 38c0-8.284 6.716-15 15-15s15 6.716 15 15" fill="#94a3b8" />
        </svg>

        {/* Scan line */}
        <motion.div
          animate={{ top: ["0%", "100%", "0%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-400/15 to-transparent"
        />

        {/* Proctored badge */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-slate-800/80 border border-slate-700/50 rounded-full px-2 py-0.5">
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-1.5 h-1.5 rounded-full bg-emerald-400"
          />
          <span className="text-[7px] font-bold text-slate-400 tracking-widest uppercase">Proctored</span>
        </div>

        {/* Alert toast — elegant fade + gentle upward float */}
        <AnimatePresence mode="wait">
          {isVisible && (
            <motion.div
              key={`alert-${idx}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
              className={`absolute top-2 left-2 right-2 flex items-center gap-2 px-2.5 py-1.5 rounded-lg border backdrop-blur-md
                ${isRose
                  ? "bg-rose-950/85 border-rose-500/35"
                  : "bg-amber-950/85 border-amber-500/35"
                }`}
            >
              <span className="text-xs leading-none select-none">{a.icon}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-[8px] font-bold leading-none mb-0.5 ${isRose ? "text-rose-400" : "text-amber-400"}`}>
                  ⚠️ Alert
                </p>
                <p className={`text-[7px] leading-none truncate ${isRose ? "text-rose-300/70" : "text-amber-300/70"}`}>
                  {a.text}
                </p>
              </div>
              {/* Slow pulse dot */}
              <motion.div
                animate={{ opacity: [1, 0.25, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${isRose ? "bg-rose-400" : "bg-amber-400"}`}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SHARED LAYOUT CELLS
// ─────────────────────────────────────────────────────────────────────────────
const TextCell = ({ index, title, description, isDark = false, children, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.48 }}
    className={`relative flex flex-col justify-center p-6 md:p-10 lg:p-14 overflow-hidden
      ${isDark
        ? "bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700"
        : "bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800/80"
      } ${className}`}
  >
    {isDark && (
      <>
        <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: `radial-gradient(circle at 70% 20%, rgba(255,255,255,0.4) 0%, transparent 60%)` }} />
        <div className="absolute bottom-0 right-0 w-32 h-32 rounded-full bg-violet-500/20 blur-2xl pointer-events-none" />
      </>
    )}

    {index && (
      <span className={`text-[11px] font-medium tracking-[0.2em] uppercase mb-4 block ${isDark ? "text-white/50" : "text-blue-600/80 dark:text-blue-400"}`}>
        {index}
      </span>
    )}
    {title && (
      <h3 className={`text-2xl lg:text-3xl font-medium tracking-tight mb-4 leading-snug ${isDark ? "text-white" : "text-slate-800 dark:text-slate-100"}`}>
        {title}
      </h3>
    )}
    {description && (
      <p className={`text-[15px] font-light leading-relaxed max-w-sm ${isDark ? "text-blue-100/80" : "text-slate-500 dark:text-slate-400"}`}>
        {description}
      </p>
    )}
    {children}
  </motion.div>
);

const GraphicCell = ({ children, className = "" }) => (
  <motion.div
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6 }}
    className={`relative border border-slate-200 dark:border-slate-800/80 overflow-hidden min-h-[350px] lg:min-h-0 lg:h-[500px] ${className}`}
  >
    {children}
  </motion.div>
);

// ─────────────────────────────────────────────────────────────────────────────
// FEATURES SECTION
//
// CORRECT GRID (4-col × 2-row):
//
// ROW 1:
//   [01 AI Career Assessment — text]
//   [Course Catalog — graphic A]
//   [02 Adaptive Interview Engine — text]
//   [03 Personalized Course Path — dark text]
//
// ROW 2:
//   [AI Interview + Transcript — graphic B]
//   [04 Transcript & Quiz Automation — text]
//   [Quiz Result — graphic C]
//   [05 Strict Integrity — text + inline proctoring widget]
// ─────────────────────────────────────────────────────────────────────────────
const Features = () => (
  <section className="bg-white dark:bg-navy-950 pt-24 pb-0 overflow-hidden border-t border-slate-100 dark:border-slate-800/80 transition-colors duration-200">

    {/* Section header */}
    <div className="max-w-6xl mx-auto px-6 lg:px-12 mb-16">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.48 }}
        className="text-center flex flex-col items-center"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-blue-600/80 dark:text-blue-400 mb-4">
          Platform Capabilities
        </p>
        <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-slate-800 dark:text-slate-100 leading-tight">
          Built for AI-driven career readiness.
        </h2>
        <p className="mt-5 text-[17px] font-light text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
          A structured system that assesses skills, accelerates learning, simulates interviews,
          and surfaces real hiring readiness signals.
        </p>
      </motion.div>
    </div>

    {/* ── BENTO GRID ── */}
    <div className="border-t border-slate-200 dark:border-slate-800/80">

      {/* ── ROW 1 ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-b border-slate-200 dark:border-slate-800/80">
        <TextCell
          index="01"
          title="Personalized Course Path"
          description="Each learner receives a tailored course roadmap based on AI-detected skill gaps and career goals."
          className="min-h-[350px] lg:min-h-0 lg:h-[500px]"
        />
        <GraphicCell>
          <CourseCatalogGraphic />
        </GraphicCell>
        <TextCell
          index="02"
          title="AI Career Assessment"
          description="Students complete structured assessments and video interviews. Our AI analyzes technical depth, communication clarity, and behavioral signals."
          isDark
          className="min-h-[350px] lg:min-h-0 lg:h-[500px] lg:border-l lg:border-r border-slate-200 dark:border-slate-800/80"
        />
        <TextCell
          index="03"
          title="Adaptive Interview Engine"
          description="Mock interviews dynamically adjust based on performance. Questions evolve in real-time to match proficiency and domain focus."
          className="min-h-[350px] lg:min-h-0 lg:h-[500px] lg:border-r border-slate-200 dark:border-slate-800/80"
        />
      </div>

      {/* ── ROW 2 ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <GraphicCell className="lg:border-r border-slate-200 dark:border-slate-800/80">
          <InterviewTranscriptGraphic />
        </GraphicCell>
        <TextCell
          index="04"
          title="Transcript & Quiz Automation"
          description="Video lessons are automatically transcribed, summarized, and converted into AI-generated quizzes — with instant graded feedback."
          className="min-h-[350px] lg:min-h-0 lg:h-[500px] lg:border-r border-slate-200 dark:border-slate-800/80"
        />
        <GraphicCell className="lg:border-r border-slate-200 dark:border-slate-800/80">
          <QuizResultGraphic />
        </GraphicCell>
        <TextCell
          index="05"
          title="Strict Integrity & Guidelines"
          description="Real-time proctoring detects off-screen focus, tab-switching, and multiple faces. Every session is flagged and reviewed."
          className="min-h-[350px] lg:min-h-0 lg:h-[500px]"
        >
          <ProctoringAlertWidget />
        </TextCell>
      </div>

    </div>
  </section>
);

export default Features;