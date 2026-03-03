import React from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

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
    
<section className="relative overflow-hidden bg-white min-h-[90vh] flex items-center">      {/* Subtle Background Grid */}
      <div
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[500px] pointer-events-none z-0">
        <div className="absolute top-[-10%] left-1/4 w-[500px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full" />
        <div className="absolute top-[0%] right-1/4 w-[400px] h-[400px] bg-violet-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-12 text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-3xl mx-auto"
        >
          {/* Micro Label */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center px-4 py-1.5 rounded-full bg-slate-50 border border-slate-200 mb-8"
          >
            <span className="text-xs font-medium tracking-widest uppercase text-blue-600">
              AI Career Platform
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={itemVariants}
            className="text-5xl md:text-7xl font-semibold tracking-tight text-slate-900 leading-[1.05] mb-8"
          >
            Prepare smarter. <br className="hidden md:block" />
            <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
              Get hired faster.
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            variants={itemVariants}
            className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto mb-12"
          >
            Proedx helps students assess their skills, practice real interview scenarios,
            and track job readiness — all in one structured AI-powered platform.
          </motion.p>

          {/* Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => handleNavigation("/register")}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-xl font-semibold hover:opacity-90 transition-all shadow-xl shadow-blue-200 flex items-center justify-center group"
            >
              Get Started
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => handleNavigation("/login")}
              className="w-full sm:w-auto px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-xl font-semibold hover:bg-slate-50 transition-all"
            >
              Already a user? Sign In
            </button>
          </motion.div>
        </motion.div>
      </div>
      <motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ delay: 1.2, duration: 0.8 }}
  className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center z-10"
>
  {/* Outer Capsule */}
  <div className="relative w-[22px] h-[38px] border border-slate-300 rounded-full flex items-start justify-center p-1">
    
    {/* Animated Dot */}
    <motion.div
      animate={{ y: [0, 12, 0] }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="w-1.5 h-1.5 rounded-full bg-gradient-to-b from-blue-600 to-violet-600"
    />
  </div>

  {/* Subtle Label */}
  <span className="mt-3 text-xs tracking-widest uppercase text-slate-400">
    Scroll To Explore
  </span>
</motion.div>
    </section>
  );
};

export default Hero;