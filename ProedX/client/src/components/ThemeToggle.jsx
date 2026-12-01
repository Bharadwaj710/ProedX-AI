import React from "react";
import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";

/**
 * Accessible Light / Midnight-Navy Dark mode toggle.
 * Supports `variant="icon"` (compact header button) and `variant="pill"` (labeled control).
 */
const ThemeToggle = ({ variant = "icon", className = "" }) => {
  const { isDark, toggleTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  const shortLabel = isDark ? "Light mode" : "Dark mode";

  const iconMotionProps = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, rotate: -45, scale: 0.75 },
        animate: { opacity: 1, rotate: 0, scale: 1 },
        exit: { opacity: 0, rotate: 45, scale: 0.75 },
        transition: { duration: 0.18, ease: "easeOut" },
      };

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        aria-pressed={isDark}
        title={label}
        className={`inline-flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold
          bg-surface-subtle hover:bg-surface-elevated text-content-primary
          border border-line transition-colors duration-200
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-navy-850
          ${className}`}
      >
        <span className="flex items-center gap-2.5">
          {isDark ? (
            <Sun size={16} className="text-amber-400" aria-hidden="true" />
          ) : (
            <Moon size={16} className="text-slate-600" aria-hidden="true" />
          )}
          <span>{shortLabel}</span>
        </span>
        <span
          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 flex items-center ${
            isDark ? "bg-blue-600 justify-end" : "bg-slate-300 justify-start"
          }`}
          aria-hidden="true"
        >
          <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`relative inline-flex items-center justify-center w-9 h-9 rounded-xl
        bg-slate-100/80 hover:bg-slate-200/80 text-slate-600 hover:text-slate-900
        dark:bg-navy-800/90 dark:hover:bg-navy-750 dark:text-slate-300 dark:hover:text-white
        border border-slate-200/80 dark:border-slate-700/60
        transition-colors duration-200 shadow-sm
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-navy-850
        ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            {...iconMotionProps}
            className="flex items-center justify-center text-amber-400"
          >
            <Sun size={17} strokeWidth={2.1} aria-hidden="true" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            {...iconMotionProps}
            className="flex items-center justify-center text-slate-700"
          >
            <Moon size={17} strokeWidth={2.1} aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
};

export default ThemeToggle;

