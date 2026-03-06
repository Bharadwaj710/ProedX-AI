import React from "react";
import { motion } from "framer-motion";

const EditorialBlock = ({
  index,
  title,
  description,
  children,
  className,
  bgColor = "bg-white",
  isDark = false,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5 }}
    className={`relative border border-slate-200 flex flex-col justify-center p-12 group overflow-hidden ${bgColor} ${className}`}
  >
    {index && (
      <span
        className={`text-sm font-semibold tracking-widest uppercase mb-6 block transition-colors ${
          isDark
            ? "text-white/60 group-hover:text-white"
            : "text-blue-600"
        }`}
      >
        {index}
      </span>
    )}

    {title && (
      <h3
        className={`text-3xl font-semibold tracking-tight mb-5 ${
          isDark ? "text-white" : "text-slate-900"
        }`}
      >
        {title}
      </h3>
    )}

    {description && (
      <p
        className={`leading-relaxed text-lg ${
          isDark ? "text-blue-50/90" : "text-slate-600"
        } max-w-sm`}
      >
        {description}
      </p>
    )}

    {children}
  </motion.div>
);

const ImageBlock = ({ src, className }) => (
  <motion.div
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8 }}
    className={`relative aspect-square md:aspect-auto border border-slate-200 overflow-hidden group ${className}`}
  >
    <img 
      src={src} 
      alt="Proedx Feature" 
      className="w-full h-full object-cover transition-transform duration-700 h-full group-hover:scale-105"
    />
    <div className="absolute inset-0 bg-slate-900/5 group-hover:bg-transparent transition-colors duration-500" />
  </motion.div>
);

const Features = () => {
  return (
    <section className="bg-white pt-28 pb-0 overflow-hidden border-t border-slate-200">
      <div className="container mx-auto max-w-6xl px-6 lg:px-12 mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 mb-6">
  Platform Capabilities
</p>

<h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 leading-tight">
  Built for AI-driven career readiness.
</h2>

<p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
  A structured system that assesses skills, accelerates learning, simulates interviews,
  and surfaces real hiring readiness signals.
</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-b border-slate-200">
        {/* Row 1 */}
        <EditorialBlock
          index="01"
          title="AI Career Assessment"
          description="Students complete structured assessments and video interviews. Our AI analyzes technical depth, communication clarity, and behavioral signals."
          className="lg:h-[500px]"
        />
        
        <ImageBlock 
src="/assets/dashboard1.png"
          className="lg:h-[500px]"
        />

        <EditorialBlock
          index="02"
          title="Adaptive Interview Engine"
description="Mock interviews dynamically adjust based on performance. Questions evolve in real-time to match proficiency and domain focus."
          className="lg:h-[500px]"
        />

        <EditorialBlock
          index="03"
          title="Personalized Course Path"
description="Each learner receives a tailored course roadmap based on AI-detected skill gaps and career goals."
          bgColor="bg-gradient-to-br from-blue-600 to-violet-600"
          isDark={true}
          className="lg:h-[500px]"
        />

        {/* Row 2 */}
        <ImageBlock 
src="/assets/dashboard2.png"
          className="lg:h-[500px]"
        />

        <EditorialBlock
          index="04"
          title="Transcript & Quiz Automation"
description="Video lessons are automatically transcribed, summarized, and converted into quizzes using AI."
          className="lg:h-[500px]"
        />

        <div className="border border-slate-200 aspect-square md:aspect-auto lg:h-[500px] bg-slate-50 flex items-center justify-center">
           <div className="w-16 h-16 rounded-full border border-slate-200 bg-white/50 backdrop-blur-sm" />
        </div>

        <ImageBlock 
src="/assets/dashboard3.png"
          className="lg:h-[500px]"
        />
      </div>
    </section>
  );
};

export default Features;

