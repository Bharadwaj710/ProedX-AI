import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";

// ─── Cards ───────────────────────────────────────────
const CARDS = [
  { src: "/assets/Student-dash.png", alt: "Student Dashboard" },
  { src: "/assets/image_8369b8.png", alt: "Ai-Interview-report" },
  { src: "/assets/Hr-dash.png", alt: "Recruiter Dashboard" },
];

// ─── Stack slots: back cards are offset UP and rotated for depth ─
// slotIdx 0 = backmost, 2 = front
const SLOT = [
  {
    y: -130, x: 0, rotate: -4, scale: 0.82,
    z: 10, shadow: "0 8px 32px rgba(0,0,0,0.10)",
    opacity: 1,
  },
  {
    y: -65, x: 0, rotate: -2, scale: 0.91,
    z: 20, shadow: "0 12px 36px rgba(0,0,0,0.11)",
    opacity: 1,
  },
  {
    y: 0, x: 0, rotate: 0, scale: 1.00,
    z: 30, shadow: "0 24px 56px rgba(0,0,0,0.14)",
    opacity: 1,
  },
];

const EASE_SPRING = [0.34, 1.1, 0.64, 1];
const EASE_IN     = [0.32, 0.72, 0, 1];
const EASE_FALL   = [0.5, 0, 0.8, 0];

const HOLD_MS  = 2600;
const FALL_MS  = 580;
const PAUSE_MS = 280;
const ENTRY_MS = 680;

export default function StackedDashboardPreview() {
  const [order,    setOrder]    = useState([2, 1, 0]); // [back, mid, front]
  const [phase,    setPhase]    = useState("entry");
  const [exitKey,  setExitKey]  = useState(null);
  const [versions, setVersions] = useState({ 0: 0, 1: 0, 2: 0 });
  const timerRef = useRef(null);

  const clear = () => clearTimeout(timerRef.current);
  const later = (fn, ms) => { clear(); timerRef.current = setTimeout(fn, ms); };

  // Entry → idle
  useEffect(() => {
    later(() => setPhase("idle"), 1900);
    return clear;
  }, []);

  // Idle → falling
  useEffect(() => {
    if (phase !== "idle") return;
    later(() => {
      setExitKey(order[2]);
      setPhase("falling");
    }, HOLD_MS);
    return clear;
  }, [phase, order]);

  // Falling → swap (rotate order AFTER card has fully exited)
  useEffect(() => {
    if (phase !== "falling") return;
    later(() => {
      setOrder(prev => {
        const fallen = prev[2];
        setVersions(v => ({ ...v, [fallen]: v[fallen] + 1 }));
        // fallen goes to back, others shift forward
        return [fallen, prev[0], prev[1]];
      });
      setExitKey(null);
      setPhase("swap");
    }, FALL_MS + PAUSE_MS);
    return clear;
  }, [phase]);

  // Swap → idle
  useEffect(() => {
    if (phase !== "swap") return;
    later(() => setPhase("idle"), ENTRY_MS);
    return clear;
  }, [phase]);

  return (
    // Responsive wrapper: scales down the fixed 3D perspective context for mobile & tablet
    <div className="relative w-full flex items-center justify-center h-[300px] sm:h-[400px] md:h-[480px] lg:h-[520px]">
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full flex items-center justify-center scale-[0.55] sm:scale-[0.75] md:scale-90 lg:scale-100"
        style={{ height: 520, perspective: "1200px" }}
      >
        {order.map((cardIdx, slotIdx) => {
        const slot      = SLOT[slotIdx];
        const card      = CARDS[cardIdx];
        const isFalling = exitKey === cardIdx && phase === "falling";
        const isNewBack = slotIdx === 0 && phase === "swap";
        const isEntry   = phase === "entry";

        return (
          <motion.div
            key={`card-${cardIdx}-v${versions[cardIdx]}`}
            className="absolute rounded-2xl bg-white dark:bg-navy-850 overflow-hidden border border-slate-300/80 dark:border-slate-700/60"
            style={{
              width: 620,
              zIndex: isFalling ? 50 : slot.z,
            }}

            animate={
              isFalling
                ? {
                    y: 320,
                    x: slot.x,
                    rotate: slot.rotate + 3,
                    scale: slot.scale * 0.88,
                    opacity: 0,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  }
                : {
                    y: slot.y,
                    x: slot.x,
                    rotate: slot.rotate,
                    scale: slot.scale,
                    opacity: slot.opacity,
                    boxShadow: slot.shadow,
                  }
            }

            initial={
              isNewBack
                ? {
                    y: 160,
                    x: 0,
                    rotate: -6,
                    scale: SLOT[0].scale * 0.78,
                    opacity: 0,
                  }
                : isEntry
                  ? {
                      y: 140,
                      x: 0,
                      rotate: slot.rotate - 2,
                      scale: slot.scale * 0.80,
                      opacity: 0,
                    }
                  : false
            }

            transition={
              isFalling
                ? { duration: FALL_MS / 1000, ease: EASE_FALL }
                : isNewBack
                  ? { duration: ENTRY_MS / 1000, ease: EASE_SPRING }
                  : isEntry
                    ? { delay: 0.1 + slotIdx * 0.16, duration: 0.72, ease: EASE_SPRING }
                    : { duration: 0.48, ease: EASE_IN }
            }
          >
            {/* Front card top accent */}
            {slotIdx === 2 && !isFalling && (
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 z-10" />
            )}

            <div className="flex flex-col h-full bg-slate-50 w-full aspect-[4/3] sm:aspect-[16/10]">
              {/* SaaS Browser Header (Mac Style) */}
              <div className="h-8 sm:h-10 shrink-0 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center px-4 gap-2 relative z-20">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-400 border border-rose-500/20" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-400 border border-amber-500/20" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400 border border-emerald-500/20" />
                
                {/* Optional subtle URL bar placeholder */}
                <div className="flex-1 flex justify-center ml-4 mr-12 opacity-0 sm:opacity-100 transition-opacity">
                   <div className="h-5 sm:h-6 w-3/4 max-w-[200px] bg-slate-100/70 border border-slate-200/80 rounded flex items-center justify-center">
                     <span className="text-[9px] font-bold tracking-[0.1em] text-slate-400 uppercase">
                        {card.alt}
                     </span>
                   </div>
                </div>
              </div>
              
              {/* Image Container */}
              <div className="relative flex-grow overflow-hidden w-full bg-white flex items-start justify-center">
                <img
                  src={card.src}
                  alt={card.alt}
                  className="w-full h-full object-cover object-top sm:object-contain sm:object-top"
                  draggable={false}
                />
              </div>
            </div>
          </motion.div>
        );
      })}
      </div>
    </div>
  );
}