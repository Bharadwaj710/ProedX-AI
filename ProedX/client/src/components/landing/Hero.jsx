import React from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import StackedDashboardPreview from "./StackedDashboardPreview";

const Hero = ({ handleNavigation }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };
  
  return (
    
<section className="relative overflow-x-hidden overflow-y-clip bg-white dark:bg-navy-950 min-h-[90vh] flex items-center pt-20 lg:pt-0 transition-colors duration-200">
      {/* Architectural Grid Background */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, #e5e7eb 1px, transparent 1px),
            linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
          opacity: 0.05,
        }}
      />

      {/* Large Abstract Gradient Shape (Stripe-inspired) */}
      <div 
        className="absolute top-[-200px] right-[-300px] w-[900px] h-[900px] bg-gradient-to-br from-blue-500 via-violet-500 to-indigo-400 opacity-30 blur-[120px] rounded-full z-0 pointer-events-none"
      />

      {/* Ambient Glow Accent */}
      <div 
        className="absolute top-[20%] left-[40%] w-[600px] h-[600px] bg-blue-500/10 blur-3xl rounded-full z-0 pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-16 lg:gap-24 items-center">
          
          {/* Left Column: Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-start text-left"
          >
            {/* Micro Label */}
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center px-4 py-1.5 rounded-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700/60 mb-6 lg:mb-8"
            >
              <span className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-blue-600 dark:text-blue-400">
                AI Career Platform
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.1] lg:leading-[1.05] mb-6 lg:mb-8"
            >
              Prepare smarter. <br className="hidden md:block" />
              <span className="bg-gradient-to-r from-blue-600 to-violet-600 dark:from-blue-400 dark:to-violet-400 bg-clip-text text-transparent">
                Get hired faster.
              </span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mb-10 lg:mb-12"
            >
              Proedx helps students assess their skills, practice real interview scenarios,
              and track job readiness — all in one structured AI-powered platform.
            </motion.p>

            {/* Buttons */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
            >
              <button
                onClick={() => handleNavigation("/register")}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-xl font-semibold hover:opacity-90 transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center group"
              >
                Get Started
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={() => handleNavigation("/login")}
                className="w-full sm:w-auto px-10 py-4 bg-white dark:bg-navy-850 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700/70 rounded-xl font-semibold hover:bg-slate-50 dark:hover:bg-navy-800 transition-all shadow-sm"
              >
                Sign In
              </button>
            </motion.div>
          </motion.div>

          {/* Right Column: Interactive Stacked Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative lg:block"
          >
            <StackedDashboardPreview />
          </motion.div>

        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center z-10"
      >
        <div className="relative w-[22px] h-[38px] border border-slate-300 dark:border-slate-700 rounded-full flex items-start justify-center p-1">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-1.5 h-1.5 rounded-full bg-gradient-to-b from-blue-600 to-violet-600"
          />
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;