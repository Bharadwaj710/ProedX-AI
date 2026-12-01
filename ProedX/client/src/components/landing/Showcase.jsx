import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const roles = [
  {
    id: "students",
    label: "Students",
    heading: "Your Career Growth Center",
    description: "Track assessments, mock interview scores, skill gaps, and personalized learning paths in one place.",
    image: "/assets/Student-dash.png"
  },
  {
    id: "colleges",
    label: "Colleges",
    heading: "Institution-Wide Readiness Insights",
    description: "Monitor cohort performance, identify skill gaps, and track placement readiness across departments.",
    image: "/assets/College-dash.png"
  },
  {
    id: "recruiters",
    label: "Recruiters",
    heading: "Structured Hiring Signals",
    description: "Access candidate readiness scores, interview performance summaries, and AI-driven evaluation insights.",
    image: "/assets/Hr-dash.png"
  },
  {
    id: "admin",
    label: "Admin",
    heading: "Platform Control & Analytics",
    description: "Manage users, courses, system data, and performance metrics from a unified control layer.",
    image: "/assets/Admin-dash.png"
  }
];

const Showcase = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const activeRole = roles[activeIndex];

  React.useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % roles.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [activeIndex, isPaused]);

  return (
    <section className="bg-white dark:bg-navy-950 py-24 md:py-32 relative overflow-hidden transition-colors duration-200">
      {/* Subtle Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 lg:px-12 relative z-10">
        
        {/* Top Content (Centered) */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16">
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-blue-600/80 dark:text-blue-400 mb-4">
            Platform Experience
          </span>
          
          <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-slate-800 dark:text-slate-100 leading-tight mb-6">
            Built for every role in the hiring ecosystem.
          </h2>
          
          <p className="text-[17px] font-light text-slate-500 dark:text-slate-400 leading-relaxed mb-10 max-w-2xl mx-auto">
            From students preparing for interviews to recruiters evaluating readiness — Proedx delivers tailored dashboards for every stakeholder.
          </p>

          {/* Role Tabs */}
          <div className="w-full border-b border-slate-200 dark:border-slate-800 mb-10 overflow-x-auto hide-scrollbar">
            <div className="flex justify-start md:justify-center gap-4 md:gap-8 px-4 sm:px-2 min-w-max md:min-w-0 pb-px">
              {roles.map((role, index) => (
                <button
                  key={role.id}
                  onClick={() => setActiveIndex(index)}
                  className={`px-4 py-3 text-[15px] font-medium transition-colors relative whitespace-nowrap shrink-0 ${
                    activeIndex === index
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                  }`}
                >
                  {role.label}
                  {activeIndex === index && (
                    <motion.div
                      layoutId="activeTabShowcase"
                      className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-blue-600 dark:bg-blue-500"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Role Specific Content (Animated) */}
          <div className="min-h-[100px] flex flex-col items-center justify-center">
             <AnimatePresence mode="wait">
               <motion.div
                 key={activeRole.id}
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -10 }}
                 transition={{ duration: 0.4 }}
                 className="flex flex-col items-center"
               >
                 <h3 className="text-2xl font-medium tracking-tight text-slate-800 dark:text-slate-100 mb-3">
                   {activeRole.heading}
                 </h3>
                 <p className="text-[15px] font-light text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                   {activeRole.description}
                 </p>
               </motion.div>
             </AnimatePresence>
          </div>
        </div>

        {/* Bottom Dashboard Preview (Full Width) */}
        <div className="w-full relative group/image mx-auto">
          {/* Subtle Depth Layers */}
          <div className="absolute -inset-4 bg-slate-50/80 dark:bg-navy-900/70 border border-slate-100 dark:border-slate-800/80 rounded-[2rem] -z-10 translate-y-3 transition-transform duration-700 md:group-hover/image:translate-y-4" />
          
          <div className="relative rounded-2xl md:rounded-[1.25rem] overflow-hidden border border-slate-200 dark:border-slate-700/70 shadow-2xl shadow-slate-900/10 dark:shadow-[0_24px_60px_-15px_rgba(2,6,23,0.85)] bg-slate-50 dark:bg-navy-900 flex flex-col aspect-[4/3] md:aspect-[16/10] lg:aspect-video">
            {/* SaaS Browser Header */}
            <div className="h-10 shrink-0 bg-white/80 dark:bg-navy-850/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center px-4 gap-2 relative z-20">
              <div className="w-3 h-3 rounded-full bg-rose-400 border border-rose-500/20" />
              <div className="w-3 h-3 rounded-full bg-amber-400 border border-amber-500/20" />
              <div className="w-3 h-3 rounded-full bg-emerald-400 border border-emerald-500/20" />
              <div className="flex-1 flex justify-center">
                 <div className="h-6 px-4 bg-slate-100/70 dark:bg-navy-900 border border-slate-200/80 dark:border-slate-700/60 rounded-md flex items-center justify-center">
                    <span className="text-[10px] font-bold tracking-[0.15em] text-slate-400 dark:text-slate-400 uppercase">
                       {activeRole.id === "recruiters" ? "HR" : activeRole.label.replace(/s$/, '')} Dashboard
                    </span>
                 </div>
              </div>
            </div>
            
            <div className="relative flex-grow overflow-hidden bg-slate-50 dark:bg-navy-900">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRole.id}
                  initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 1.02, filter: "blur(4px)" }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 w-full h-full p-0 md:p-0"
                >
                   {/* object-contain ensures the entire image fits gracefully without cropping 
                       bg-slate-50 matches the container so if it's narrower, there's no harsh cutoff */}
                   <img 
                      src={activeRole.image}
                      alt={activeRole.label}
                      className="w-full h-full object-contain object-top"
                      draggable={false}
                   />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Showcase;

