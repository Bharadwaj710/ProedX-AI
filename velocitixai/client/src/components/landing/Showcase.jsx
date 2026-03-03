import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const roles = [
  {
    id: "students",
    label: "Students",
    heading: "Your Career Growth Center",
    description: "Track assessments, mock interview scores, skill gaps, and personalized learning paths in one place.",
    image: "/assets/student-dashboard.png"
  },
  {
    id: "colleges",
    label: "Colleges",
    heading: "Institution-Wide Readiness Insights",
    description: "Monitor cohort performance, identify skill gaps, and track placement readiness across departments.",
    image: "/assets/college-dashboard.png"
  },
  {
    id: "recruiters",
    label: "Recruiters",
    heading: "Structured Hiring Signals",
    description: "Access candidate readiness scores, interview performance summaries, and AI-driven evaluation insights.",
    image: "/assets/hr-dashboard.png"
  },
  {
    id: "admin",
    label: "Admin",
    heading: "Platform Control & Analytics",
    description: "Manage users, courses, system data, and performance metrics from a unified control layer.",
    image: "/assets/admin-dashboard.png"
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
    <section className="bg-white py-28 relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          
          {/* Left Content */}
          <div className="md:col-span-5 flex flex-col items-start text-left">
            <span className="text-sm font-semibold uppercase tracking-widest text-blue-600 mb-6">
              Platform Experience
            </span>
            
            <h2 className="text-4xl font-semibold tracking-tight text-slate-900 leading-tight mb-6">
              Built for every role in the hiring ecosystem.
            </h2>
            
            <p className="text-lg text-slate-600 leading-relaxed mb-10">
              From students preparing for interviews to recruiters evaluating readiness — Proedx delivers tailored dashboards for every stakeholder.
            </p>

            {/* Role Tabs */}
            <div className="flex border-b border-slate-200 w-full mb-10">
              {roles.map((role, index) => (
                <button
                  key={role.id}
                  onClick={() => setActiveIndex(index)}
                  className={`px-4 py-3 text-sm font-medium transition-all relative ${
                    activeIndex === index ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {role.label}
                  {activeIndex === index && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-blue-600"
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Role Specific Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeRole.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="min-h-[140px]"
              >
                <h3 className="text-2xl font-semibold text-slate-900 mb-4">
                  {activeRole.heading}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {activeRole.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Dashboard Preview */}
          <div 
            className="md:col-span-7 relative group/image"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Subtle Depth Layers */}
            <div className="absolute -inset-4 bg-slate-50 border border-slate-100 rounded-[2.5rem] -z-10 translate-x-2 translate-y-2 transition-transform duration-500 group-hover/image:translate-x-3 group-hover/image:translate-y-3" />
            
            <div className="relative bg-white border border-slate-200 rounded-[2rem] shadow-2xl overflow-hidden aspect-[4/3] md:aspect-auto">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeRole.id}
                  src={activeRole.image}
                  alt={activeRole.heading}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Showcase;

