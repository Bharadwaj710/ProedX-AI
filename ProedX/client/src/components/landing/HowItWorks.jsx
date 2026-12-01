import React from "react";
import { motion } from "framer-motion";
import { Brain, TrendingUp, Handshake } from "lucide-react";

const steps = [
  {
    icon: Brain,
    title: "Assess Skills",
    description:
      "Students complete AI-powered assessments and video interviews to identify strengths and skill gaps.",
  },
  {
    icon: TrendingUp,
    title: "Improve with AI Guidance",
    description:
      "Adaptive mock interviews, personalized course recommendations, and instant feedback accelerate growth.",
  },
  {
    icon: Handshake,
    title: "Get Matched & Placed",
    description:
      "Recruiters access structured readiness insights and connect with candidates who meet role requirements.",
  },
];

const HowItWorks = () => {
  return (
    <section className="bg-slate-50 dark:bg-navy-900 py-28 relative transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-20"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-6">
            Platform Workflow
          </p>
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
            How Proedx Works
          </h2>
          <p className="mt-6 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            A simple three-step system that helps students grow, prepare, and get hired with confidence.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 relative border border-slate-200 dark:border-slate-800 rounded-3xl bg-white dark:bg-navy-850 overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.75)]">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-12 text-center flex flex-col items-center hover:bg-slate-50/50 dark:hover:bg-navy-800/50 transition-colors duration-300 group"
              >
                <div className="relative w-24 h-24 flex items-center justify-center rounded-2xl bg-slate-50 dark:bg-navy-800 border border-transparent dark:border-slate-700/50 mb-10 transition-all duration-300 group-hover:bg-blue-600/5 dark:group-hover:bg-blue-500/10">
                  {/* Subtle Glow */}
                  <div className="absolute inset-0 bg-blue-500/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {/* Floating Icon */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: index * 0.5,
                    }}
                    className="relative z-10 text-blue-600 dark:text-blue-400"
                  >
                    <Icon size={40} strokeWidth={1.5} />
                  </motion.div>
                </div>

                <h3 className="text-2xl md:text-3xl font-semibold tracking-tight mb-5 text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {step.title}
                </h3>

                <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;