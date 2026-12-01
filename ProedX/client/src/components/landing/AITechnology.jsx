import React from "react";
import { motion } from "framer-motion";
import { Cpu, Mic, Video, MessageSquare } from "lucide-react";

const techStack = [
  {
    name: "Gemini AI",
    description:
      "Structured reasoning and feedback generation across assessments and interviews.",
    icon: Cpu,
  },
  {
    name: "Whisper",
    description:
      "Accurate speech-to-text transcription for interview and lesson analysis.",
    icon: Mic,
  },
  {
    name: "MediaPipe",
    description:
      "Vision-based behavioral signal detection for integrity and engagement insights.",
    icon: Video,
  },
  {
    name: "AI Course Chatbot",
    description:
      "Context-aware assistant trained on course content to answer student questions instantly.",
    icon: MessageSquare,
  },
];

const AITechnology = () => {
  return (
    <section className="relative bg-white dark:bg-navy-950 py-28 overflow-hidden border-t border-slate-200 dark:border-slate-800/80 transition-colors duration-200">
      
      {/* Premium Background Grid */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, #e2e8f0 1px, transparent 1px),
            linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
          opacity: 0.05,
        }}
      />

      {/* Ambient Glow */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute right-[-10%] top-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-blue-500/10 via-violet-500/5 to-transparent blur-3xl rounded-full" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-6">
              How Our AI Works
            </p>

            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight mb-8">
              Smart technology. Clear results.
            </h2>

            <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-10 max-w-xl">
              Proedx uses AI to analyze interviews, understand speech, detect key
              behavioral signals, and answer course-related questions instantly.
              Everything works together to give students real, measurable progress —
              not just generic feedback.
            </p>

            <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-300">
              <span className="flex items-center">
                <div className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 mr-2" />
                Real Interview Analysis
              </span>
              <span className="flex items-center">
                <div className="w-2 h-2 rounded-full bg-violet-600 dark:bg-violet-400 mr-2" />
                Instant Course Support
              </span>
              <span className="flex items-center">
                <div className="w-2 h-2 rounded-full bg-slate-900 dark:bg-slate-200 mr-2" />
                Clear Progress Insights
              </span>
            </div>
          </motion.div>

          {/* Right Column */}
          <div className="relative grid grid-cols-2 gap-6">
            
            {/* Subtle Connecting Lines (Desktop Only) */}
            <div className="hidden lg:block absolute inset-0 pointer-events-none">
              <div className="absolute top-1/2 left-1/2 w-[1px] h-full bg-slate-200/40 dark:bg-slate-800/70 -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute top-1/2 left-1/2 h-[1px] w-full bg-slate-200/40 dark:bg-slate-800/70 -translate-x-1/2 -translate-y-1/2" />
            </div>

            {techStack.map((tech, index) => {
              const Icon = tech.icon;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className="relative bg-white dark:bg-navy-850 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 hover:shadow-lg dark:hover:border-slate-700 dark:hover:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.85)] hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-navy-800 border border-slate-100 dark:border-slate-700/60 flex items-center justify-center mb-5 group-hover:bg-blue-600 transition-colors duration-300">
                    <Icon size={20} className="text-blue-600 dark:text-blue-400 group-hover:text-white transition-colors duration-300" />
                  </div>

                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3 tracking-tight">
                    {tech.name}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tech.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AITechnology;