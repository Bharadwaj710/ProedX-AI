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
    <section className="bg-slate-50 py-28 relative">
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-20"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 mb-6">
            Platform Workflow
          </p>
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 leading-tight">
            How Proedx Works
          </h2>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            A simple three-step system that helps students grow, prepare, and get hired with confidence.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 relative border border-slate-200 rounded-3xl bg-white overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-200 transition-all duration-300">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-12 text-center flex flex-col items-center hover:bg-slate-50 transition-colors duration-300 group"
              >
                <div className="relative w-24 h-24 flex items-center justify-center rounded-2xl bg-slate-50 mb-10 transition-all duration-300 group-hover:bg-blue-600/5 group-hover:scale-105">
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
                    className="relative z-10 text-blue-600"
                  >
                    <Icon size={40} strokeWidth={1.5} />
                  </motion.div>
                </div>

                <h3 className="text-2xl md:text-3xl font-semibold tracking-tight mb-5 text-slate-900 transition-colors group-hover:text-blue-600">
                  {step.title}
                </h3>

                <p className="text-base text-slate-600 leading-relaxed max-w-sm mx-auto">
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