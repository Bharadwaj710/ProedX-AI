import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const CTA = ({ handleNavigation }) => {
  return (
    <section className="relative bg-white dark:bg-navy-950 py-36 overflow-hidden border-t border-slate-200 dark:border-slate-800/80 transition-colors duration-200">
      
      {/* Visible Grid Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, #64748b 1px, transparent 1px), linear-gradient(to bottom, #64748b 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          opacity: 0.08,
        }}
      />

      {/* Radial Spotlight */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <div 
          className="w-[800px] h-[600px] bg-gradient-to-br from-blue-400/20 via-violet-400/10 to-transparent blur-[120px] rounded-full"
          style={{ transform: "translateZ(0)" }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-5xl md:text-6xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.4] mb-8">
            Start building real interview <br className="hidden md:block" />
            <span className="relative inline-block mt-4 pb-2">
              confidence.
              <svg 
                className="absolute -bottom-1 left-0 w-full h-4 overflow-visible pointer-events-none"
                viewBox="0 0 100 12"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="underline-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.3" />
                    <stop offset="50%" stopColor="#7c3aed" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
                {/* Custom organic-feeling path */}
                <motion.path 
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
                  d="M 2 8 Q 45 4 98 10" 
                  stroke="url(#underline-gradient)" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  fill="transparent"
                />
              </svg>
            </span>
          </h2>

          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed mb-14">
            Practice smarter. Improve faster. Track measurable progress —
            all inside one structured AI-powered platform.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
            {/* Primary Button – Square style */}
            <button
              onClick={() => handleNavigation("/register")}
              className="group px-10 py-4 bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-sm font-semibold text-lg shadow-xl shadow-blue-300/30 hover:shadow-blue-400/40 transition-all duration-300 flex items-center"
            >
              Start for free
              <ArrowRight className="ml-3 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;