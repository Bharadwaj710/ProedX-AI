import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "../../api/apiClient";
import {
  ArrowRight,
  BookOpen,
  Zap,
  ChevronRight,
  Play,
  RotateCcw,
  Sparkles,
  Award,
  BarChart2,
  Target,
  CheckCircle2,
  Circle,
  X,
  Flame,
  TrendingUp,
} from "lucide-react";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1], delay },
});

const surfaceBase =
  "bg-white dark:bg-navy-850 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_36px_-24px_rgba(15,23,42,0.28)] dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.75)]";
const surfaceInteractive = `${surfaceBase} transition-all duration-300 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-[0_2px_4px_rgba(15,23,42,0.05),0_22px_46px_-26px_rgba(15,23,42,0.35)] dark:hover:shadow-[0_22px_46px_-22px_rgba(2,6,23,0.85)]`;
const cardBaseClass = `${surfaceInteractive} rounded-[1.25rem] overflow-hidden`;
const sectionTitleClass = "text-[15px] font-bold text-slate-950 dark:text-slate-100 tracking-tight";
const sectionEyebrowClass =
  "text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.16em]";

function ProgressBar({ pct, delay = 0.5, className = "h-1.5", tone = "blue" }) {
  const fillClass =
    tone === "success"
      ? "bg-emerald-500"
      : tone === "warning"
        ? "bg-amber-500"
        : "bg-blue-600 dark:bg-blue-500";
  return (
    <div
      className={`w-full bg-slate-100 dark:bg-navy-900 rounded-full overflow-hidden ${className}`}
    >
      <motion.div
        className={`h-full rounded-full ${fillClass}`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay }}
      />
    </div>
  );
}

function ActivityHeatmap({ activityData = {} }) {
  const today = new Date();
  const cells = [];
  for (let i = 83; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().split("T")[0];
    cells.push({ date: key, count: activityData[key] || 0 });
  }
  const getColor = (n) => {
    if (n === 0) return "bg-slate-50 dark:bg-navy-900";
    if (n < 2) return "bg-blue-200 dark:bg-blue-900/70";
    if (n < 4) return "bg-blue-400 dark:bg-blue-600";
    return "bg-blue-600 dark:bg-blue-400";
  };
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <div>
      <div className="flex gap-1.5">
        <div className="flex flex-col justify-between gap-1 pr-2 pt-0.5">
          {["M", "W", "F"].map((l) => (
            <span
              key={l}
              className="text-[10px] text-slate-400 font-medium h-2.5 flex items-center"
            >
              {l}
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((cell, di) => (
                <div
                  key={di}
                  title={`${cell.date}: ${cell.count} lessons`}
                  className={`w-2.5 h-2.5 rounded-[3px] ${getColor(cell.count)} transition-colors hover:ring-1 hover:ring-slate-300 dark:hover:ring-slate-600`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4">
        <span className="text-[11px] font-medium text-slate-400">Less</span>
        {["bg-slate-50 dark:bg-navy-900", "bg-blue-200 dark:bg-blue-900/70", "bg-blue-400 dark:bg-blue-600", "bg-blue-600 dark:bg-blue-400"].map(
          (c, i) => (
            <div key={i} className={`w-2.5 h-2.5 rounded-[3px] ${c}`} />
          ),
        )}
        <span className="text-[11px] font-medium text-slate-400">More</span>
      </div>
    </div>
  );
}

function Gauge({ pct, size = 56, stroke = 4 }) {
  const R = size / 2 - stroke - 2;
  const C = 2 * Math.PI * R;
  const center = size / 2;
  return (
    <div
      className="relative flex items-center justify-center flex-shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <defs>
          <linearGradient id="gG2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
        </defs>
        <circle
          cx={center}
          cy={center}
          r={R}
          fill="none"
          stroke="currentColor"
          className="text-slate-100 dark:text-navy-800"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={center}
          cy={center}
          r={R}
          fill="none"
          stroke="url(#gG2)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - pct / 100) }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
        />
      </svg>
      <span className="absolute text-sm font-bold text-slate-900 dark:text-slate-100">{pct}%</span>
    </div>
  );
}

function AssessmentGate({ name, onStart }) {
  return (
    <div className="relative min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex items-center justify-center px-6 overflow-hidden transition-colors duration-200">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-400/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-400/10 blur-[120px] -z-10 pointer-events-none" />

      <motion.div
        {...fadeUp(0)}
        className="max-w-lg w-full bg-white/90 dark:bg-navy-850/95 backdrop-blur-xl p-10 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-[0_24px_60px_-15px_rgba(2,6,23,0.85)] border border-slate-100 dark:border-slate-700/60"
      >
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest bg-blue-50/80 dark:bg-blue-500/15 px-3 py-1.5 rounded-full mb-6">
            <Sparkles size={12} /> Getting started
          </div>
          <h1 className="text-4xl font-bold text-blue-950 dark:text-slate-100 tracking-tight leading-tight mb-4">
            Welcome,
            <br />
            {name?.split(" ")[0]}.
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
            Take your AI Career Assessment to unlock a personalised learning
            path built around your goals.
          </p>
        </div>
        <motion.button
          {...fadeUp(0.15)}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.985 }}
          onClick={onStart}
          className="inline-flex items-center gap-3 bg-blue-950 dark:bg-blue-600 text-white px-7 py-3.5 rounded-xl text-sm font-semibold hover:bg-blue-900 dark:hover:bg-blue-500 transition-colors shadow-md mb-12"
        >
          Take Career Assessment <ArrowRight size={16} />
        </motion.button>
        <div className="border-t border-slate-100 dark:border-slate-800 pt-8 grid grid-cols-3 gap-6">
          {[
            { n: "01", t: "Assess", d: "Answer 20 skill questions" },
            { n: "02", t: "Analyse", d: "AI builds your profile" },
            { n: "03", t: "Unlock", d: "Get your learning path" },
          ].map((s, i) => (
            <motion.div key={i} {...fadeUp(0.2 + i * 0.08)}>
              <p className="text-[10px] font-bold text-slate-300 dark:text-slate-500 mb-2 tracking-widest">
                {s.n}
              </p>
              <p className="text-sm font-bold text-blue-950 dark:text-slate-100 mb-1">{s.t}</p>
              <p className="text-xs text-slate-400 leading-snug">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

const INTEREST_OPTIONS = [
  "Data Structures",
  "System Design",
  "Frontend Dev",
  "Backend Dev",
  "Machine Learning",
  "DevOps",
  "Aptitude",
  "Communication",
  "Resume Building",
];

const DEFAULT_GOALS = [
  { id: 1, text: "Complete 1 lesson today", done: false },
  { id: 2, text: "Review your learning notes", done: false },
  { id: 3, text: "Maintain your streak", done: false },
];

const StudentDashboard = () => {
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  }, []);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [showAssessmentBtn, setShowAssessmentBtn] = useState(false);
  const [proficiencyLevel, setProficiencyLevel] = useState("Beginner");
  const [readinessPercent] = useState(0);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [progressPercent, setProgressPercent] = useState(0);
  const [recentCourse, setRecentCourse] = useState(null);
  const [lastFlatIdx, setLastFlatIdx] = useState(0);
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [streak, setStreak] = useState(0);
  const [interests, setInterests] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("proedx_interests") || "[]");
    } catch {
      return [];
    }
  });
  const [showInterestBanner, setShowInterestBanner] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem("proedx_interests_dismissed");
    if (!dismissed) setShowInterestBanner(true);
  }, []);

  const toggleInterest = (tag) => {
    const next = interests.includes(tag)
      ? interests.filter((i) => i !== tag)
      : [...interests, tag];
    setInterests(next);
    localStorage.setItem("proedx_interests", JSON.stringify(next));
  };
  const dismissInterestBanner = () => {
    localStorage.setItem("proedx_interests_dismissed", "1");
    setShowInterestBanner(false);
  };
  const toggleGoal = (id) =>
    setGoals((g) => g.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const userId = user.id || user._id;

        // 1. Fetch Assessment Status
        let assessmentExists = false;
        let correctedLevel = "Beginner";
        try {
          const assessmentRes = await apiClient.get(
            `/api/assessments/${userId}`,
          );
          assessmentExists =
            assessmentRes.data && Object.keys(assessmentRes.data).length > 0;
          if (assessmentRes.data?.corrected_level) {
            correctedLevel = assessmentRes.data.corrected_level;
          }
        } catch (e) {
          assessmentExists = false;
        }

        // 2. Fetch Student Details Status
        let detailsExists = false;
        let details = {};
        try {
          const detailsRes = await apiClient.get(
            `/api/students/details/${userId}`,
          );
          details = detailsRes.data;
          // Verify that details actually contain data (e.g. rollNumber or college)
          if (details && Object.keys(details).length > 0 && details.college) {
            detailsExists = true;
          }
        } catch (e) {
          detailsExists = false;
        }

        // --- CORE ROUTING LOGIC ---
        if (!assessmentExists) {
          // Rule 1: No assessment? Show Assessment Gate
          setShowAssessmentBtn(true);
          setLoading(false);
          return;
        }

        if (assessmentExists && !detailsExists) {
          // Rule 2: Took assessment, but details missing? Redirect to details form
          navigate("/student/details", { replace: true });
          return; // Do not clear loading so user doesn't see a flash of the dashboard
        }

        // Rule 3: Both complete. Load dashboard data.
        setShowAssessmentBtn(false);
        setProficiencyLevel(correctedLevel);

        let courses = details.course || [];
        if (!Array.isArray(courses)) courses = courses ? [courses] : [];

        let recent = null,
          progress = 0,
          lastIdx = 0;
        if (courses.length > 0) {
          recent = courses[courses.length - 1];
          try {
            const progressRes = await apiClient.get(
              `/api/progress/${userId}/${recent._id}`,
            );
            const courseRes = await apiClient.get(`/api/courses/${recent._id}`);
            const weeks = courseRes.data.weeks || [];
            let totalLessons = 0,
              completedLessons = progressRes.data.completedLessons || [];
            let found = false,
              flatIdx = 0;
            for (let w = 0; w < weeks.length; w++)
              for (let m = 0; m < (weeks[w].modules || []).length; m++)
                for (
                  let l = 0;
                  l < (weeks[w].modules[m].lessons || []).length;
                  l++
                ) {
                  totalLessons++;
                  const lesson = weeks[w].modules[m].lessons[l];
                  if (!found && !completedLessons.includes(lesson.title)) {
                    lastIdx = flatIdx;
                    found = true;
                  }
                  flatIdx++;
                }
            if (!found) lastIdx = 0;
            const completed = Math.min(completedLessons.length, totalLessons);
            progress =
              totalLessons > 0
                ? Math.min(100, Math.round((completed / totalLessons) * 100))
                : 0;
          } catch (e) {
            console.error("Progress fetch error", e);
          }
        }
        setProgressPercent(progress);
        setRecentCourse(recent);
        setLastFlatIdx(lastIdx);
        setEnrolledCourses(courses);
        setStreak(Math.min(courses.length * 2, 14));

        setLoading(false);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          setShowAssessmentBtn(true);
          setLoading(false);
        }
      }
    };

    if (user && (user.id || user._id)) {
      fetchDashboardData();
    } else {
      navigate("/login");
    }
  }, [navigate, user]);

  if (loading)
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex items-center justify-center transition-colors duration-200">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-slate-200 dark:border-slate-800 border-t-blue-600 rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-400 tracking-wide">
            Preparing your workspace...
          </p>
        </div>
      </div>
    );

  if (showAssessmentBtn)
    return (
      <AssessmentGate
        name={user.name}
        onStart={() => navigate("/student/assessments")}
      />
    );

  const getCourseProgress = (c) =>
    c && typeof progressPercent === "number"
      ? Math.min(100, progressPercent)
      : 0;
  const getCourseStatus = (c) =>
    getCourseProgress(c) > 0 ? "Resume" : "Get Started";
  const handleCourseAction = () => {
    const st = getCourseStatus(recentCourse);
    navigate(
      `/course-player/${recentCourse._id}`,
      st === "Resume" ? { state: { flatIdx: lastFlatIdx } } : undefined,
    );
  };

  const hr = new Date().getHours();
  const greeting =
    hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const firstName = user.name?.split(" ")[0];
  const pct = getCourseProgress(recentCourse);
  const goalsCompleted = goals.filter((g) => g.done).length;
  const goalsPct = Math.round((goalsCompleted / goals.length) * 100);
  const nextMilestone = recentCourse
    ? pct >= 100
      ? "Review completed lessons"
      : `${Math.max(0, 100 - pct)}% left in current path`
    : "Choose a course to begin";
  const levelColor =
    {
      Beginner: "text-emerald-700 bg-emerald-50/50 border-emerald-200/60 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/25",
      Intermediate: "text-blue-700 bg-blue-50/50 border-blue-200/60 dark:text-blue-300 dark:bg-blue-500/15 dark:border-blue-500/25",
      Advanced: "text-indigo-700 bg-indigo-50/50 border-indigo-200/60 dark:text-indigo-300 dark:bg-indigo-500/15 dark:border-indigo-500/25",
    }[proficiencyLevel] || "text-slate-600 bg-slate-50 border-slate-200 dark:text-slate-300 dark:bg-navy-800 dark:border-slate-700";

  return (
    <div className="relative min-h-screen bg-[#F6F7F9] dark:bg-navy-950 font-sans text-slate-950 dark:text-slate-100 pb-12 overflow-x-hidden transition-colors duration-200">
      <main className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8 z-10">
        {/* Interest banner */}
        <AnimatePresence>
          {showInterestBanner && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className={`${surfaceInteractive} mb-6 rounded-[1.25rem] p-5`}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className={sectionEyebrowClass}>Preferences</p>
                  <h3 className="text-base font-bold text-slate-950 dark:text-slate-100 mt-1">
                    Personalise your recommendations
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Select topics you want to focus on — we'll tailor your
                    courses.
                  </p>
                </div>
                <button
                  onClick={dismissInterestBanner}
                  aria-label="Dismiss interest banner"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-slate-50 dark:bg-navy-800 p-1.5 rounded-full transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {INTEREST_OPTIONS.map((tag) => {
                  const active = interests.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleInterest(tag)}
                      className={`px-3.5 py-2 rounded-full text-[13px] font-semibold border transition-all duration-200 ${
                        active
                          ? "bg-slate-950 dark:bg-blue-600 text-white border-slate-950 dark:border-blue-500 shadow-sm"
                          : "bg-white dark:bg-navy-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/70 hover:border-blue-300 dark:hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              {interests.length > 0 && (
                <button
                  onClick={dismissInterestBanner}
                  className="text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors inline-flex items-center gap-1.5"
                >
                  Save & continue <ArrowRight size={14} />
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.section
          {...fadeUp(0)}
          className={`${surfaceBase} rounded-[1.5rem] overflow-hidden mb-5`}
        >
          <div className="relative p-5 sm:p-7 lg:p-8 bg-[linear-gradient(135deg,#ffffff_0%,#f8fafc_58%,#eef4ff_100%)] dark:bg-[linear-gradient(135deg,#0f1629_0%,#111b33_58%,#162544_100%)]">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 lg:gap-10 items-center">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  {greeting}
                </p>
                <h1 className="text-[2rem] sm:text-[2.45rem] font-bold text-slate-950 dark:text-slate-100 tracking-tight leading-[1.08]">
                  Welcome back, {firstName}.
                </h1>
                <p className="mt-3 text-sm sm:text-[15px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                  {recentCourse
                    ? `Continue ${recentCourse.title} and keep your learning momentum focused.`
                    : "Your dashboard is ready. Start a course to build your learning momentum."}
                </p>
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  {recentCourse ? (
                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={handleCourseAction}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-950 dark:bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors shadow-[0_12px_22px_-16px_rgba(15,23,42,0.8)]"
                    >
                      {getCourseStatus(recentCourse) === "Resume" ? (
                        <RotateCcw size={15} />
                      ) : (
                        <Play size={15} />
                      )}
                      {getCourseStatus(recentCourse)} Course
                    </motion.button>
                  ) : (
                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => navigate("/student/courses")}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-950 dark:bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors shadow-[0_12px_22px_-16px_rgba(15,23,42,0.8)]"
                    >
                      <BookOpen size={15} /> Browse Courses
                    </motion.button>
                  )}
                  <button
                    onClick={() => navigate("/student/practice")}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    <Target size={15} /> Practice Interview
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-white/80 dark:border-slate-700/60 bg-white/80 dark:bg-navy-900/75 shadow-[0_18px_50px_-34px_rgba(15,23,42,0.45)] p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className={sectionEyebrowClass}>This week</p>
                    <p className="text-sm font-bold text-slate-950 dark:text-slate-100 mt-1">
                      Learning momentum
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 border border-amber-100 dark:border-amber-500/25 px-2.5 py-1 rounded-full">
                    <Flame size={13} /> {streak} days
                  </span>
                </div>
                <div className="flex items-end justify-between gap-4 mb-3">
                  <div>
                    <p className="text-4xl font-bold tracking-tight text-slate-950 dark:text-slate-100">
                      {pct}%
                    </p>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                      Current course progress
                    </p>
                  </div>
                  <Gauge pct={readinessPercent} size={72} stroke={5} />
                </div>
                <ProgressBar pct={pct} delay={0.25} className="h-2" />
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 dark:bg-navy-850 border border-slate-100 dark:border-slate-800 p-3">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Milestone
                    </p>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mt-1 truncate">
                      {nextMilestone}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-navy-850 border border-slate-100 dark:border-slate-800 p-3">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Level
                    </p>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mt-1 truncate">
                      {proficiencyLevel}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.div
          {...fadeUp(0.05)}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5"
        >
          {[
            {
              label: "Readiness",
              value: `${readinessPercent}%`,
              hint: "Mock interview score",
              icon: <BarChart2 size={15} />,
            },
            {
              label: "Proficiency",
              value: proficiencyLevel,
              hint: "Current skill level",
              icon: <Award size={15} />,
            },
            {
              label: "Progress",
              value: `${pct}%`,
              hint: recentCourse?.title || "No active course",
              icon: <BookOpen size={15} />,
            },
            {
              label: "Enrolled",
              value: enrolledCourses.length,
              hint: "Active learning paths",
              icon: <Zap size={15} />,
            },
          ].map((s, i) => (
            <motion.div
              key={i}
              {...fadeUp(0.06 + i * 0.04)}
              className={`${surfaceInteractive} rounded-2xl p-4 group`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.14em]">
                    {s.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-slate-100 tracking-tight leading-none truncate">
                    {s.value}
                  </p>
                  <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                    {s.hint}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-navy-800 border border-slate-100 dark:border-slate-700/60 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-500/15 group-hover:border-blue-100 dark:group-hover:border-blue-500/25 transition-colors flex items-center justify-center flex-shrink-0">
                  {s.icon}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5">
          {/* LEFT COLUMN */}
          <div className="space-y-5">
            {/* Today's goals */}
            <motion.div
              {...fadeUp(0.1)}
              className={`${surfaceInteractive} rounded-[1.25rem] p-5`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <p className={sectionEyebrowClass}>Action plan</p>
                  <h2 className={`${sectionTitleClass} mt-1`}>Today's Goals</h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                    {goalsCompleted} of {goals.length} complete
                  </span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                    {goalsPct}%
                  </span>
                </div>
              </div>
              <ProgressBar
                pct={goalsPct}
                delay={0.2}
                className="h-2"
                tone={goalsPct === 100 ? "success" : "blue"}
              />
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {goals.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => toggleGoal(g.id)}
                    className={`min-h-[76px] flex items-start gap-3 text-left group p-3.5 rounded-xl border transition-all duration-200 ${
                      g.done
                        ? "bg-blue-50/60 border-blue-100 dark:bg-blue-500/15 dark:border-blue-500/25"
                        : "bg-slate-50/70 border-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-sm dark:bg-navy-900/70 dark:border-slate-800 dark:hover:bg-navy-800 dark:hover:border-slate-700"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex-shrink-0 transition-colors ${g.done ? "text-blue-600 dark:text-blue-400" : "text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-400"}`}
                    >
                      {g.done ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <Circle size={18} />
                      )}
                    </span>
                    <span
                      className={`text-[13px] font-semibold leading-snug transition-colors ${g.done ? "text-slate-500 dark:text-slate-400 line-through" : "text-slate-800 dark:text-slate-200"}`}
                    >
                      {g.text}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Career Readiness */}
            <motion.div
              {...fadeUp(0.14)}
              className={`${surfaceBase} rounded-[1.25rem] p-5`}
            >
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <p className={sectionEyebrowClass}>Career signal</p>
                  <h2 className={`${sectionTitleClass} mt-1`}>
                    Career Readiness
                  </h2>
                </div>
                <span
                  className={`text-[12px] font-bold px-3 py-1 rounded-full border ${levelColor}`}
                >
                  {proficiencyLevel}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[132px_1fr] gap-6 items-center">
                <div className="flex md:justify-center">
                  <Gauge pct={readinessPercent} size={112} stroke={7} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-slate-950 dark:text-slate-100 tracking-tight leading-tight">
                    {readinessPercent > 0
                      ? "Strong hiring readiness"
                      : "Complete a mock interview to unlock"}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl mt-2">
                    {readinessPercent > 0
                      ? `You're tracking well for ${proficiencyLevel}-level roles. Keep improving consistency through practice and course progress.`
                      : "Your score appears after your first AI mock interview session."}
                  </p>
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        label: "Practice",
                        value: readinessPercent > 0 ? "Active" : "Not started",
                      },
                      { label: "Skill level", value: proficiencyLevel },
                      {
                        label: "Next step",
                        value:
                          readinessPercent > 0
                            ? "Keep practicing"
                            : "Mock interview",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl bg-slate-50 dark:bg-navy-900 border border-slate-100 dark:border-slate-800 p-3"
                      >
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          {item.label}
                        </p>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 truncate">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Continue Learning */}
            <motion.div {...fadeUp(0.2)}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className={sectionEyebrowClass}>Current path</p>
                  <h2 className={`${sectionTitleClass} mt-1`}>
                    Continue Learning
                  </h2>
                </div>
                <button
                  onClick={() => navigate("/student/my-learning")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                >
                  My Learning <ChevronRight size={14} />
                </button>
              </div>
              <div
                className={`${surfaceInteractive} rounded-[1.25rem] overflow-hidden`}
              >
                {recentCourse ? (
                  <div className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-6">
                      <div className="flex-1 min-w-0">
                        <span
                          className={`inline-block text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border mb-3 ${levelColor}`}
                        >
                          {recentCourse.level || "Beginner"}
                        </span>
                        <h3
                          className="text-xl font-bold text-slate-950 dark:text-slate-100 mb-2 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors leading-snug"
                          onClick={() =>
                            navigate("/student/learning-path", {
                              state: { courseId: recentCourse._id },
                            })
                          }
                        >
                          {recentCourse.title}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 mb-5">
                          {recentCourse.description}
                        </p>

                        <div className="bg-slate-50/80 dark:bg-navy-900/80 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                          <div className="flex items-center justify-between mb-2.5">
                            <span className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
                              Course Progress
                            </span>
                            <span className="text-sm font-bold text-slate-950 dark:text-slate-100">
                              {pct}%
                            </span>
                          </div>
                          <ProgressBar pct={pct} delay={0.45} className="h-2" />
                        </div>
                      </div>
                      <div className="flex-shrink-0 pt-1">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={handleCourseAction}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-[0_14px_24px_-18px_rgba(37,99,235,0.9)]"
                        >
                          {getCourseStatus(recentCourse) === "Resume" ? (
                            <>
                              <RotateCcw size={14} /> Resume Course
                            </>
                          ) : (
                            <>
                              <Play size={14} /> Get Started
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-10 text-center px-6 bg-slate-50/60 dark:bg-navy-900/50">
                    <div className="w-11 h-11 bg-white dark:bg-navy-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/60 flex items-center justify-center mb-4">
                      <BookOpen size={20} className="text-slate-400" />
                    </div>
                    <p className="text-base font-bold text-slate-950 dark:text-slate-100 mb-1.5">
                      No active course
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Your enrolled courses will appear here.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Heatmap & AI Suggestions layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Heatmap */}
              <motion.div {...fadeUp(0.26)}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-blue-950 dark:text-slate-100">Activity</h2>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-orange-500 dark:text-orange-400 bg-orange-50 dark:bg-orange-500/15 px-2.5 py-1 rounded-full border border-orange-100 dark:border-orange-500/25">
                    <Flame size={14} /> {streak} day streak
                  </div>
                </div>
                <div
                  className={`${cardBaseClass} p-6 h-[180px] flex flex-col justify-center`}
                >
                  <ActivityHeatmap />
                </div>
              </motion.div>

              {/* AI Suggestions */}
              <motion.div {...fadeUp(0.3)}>
                <h2 className="text-lg font-bold text-blue-950 dark:text-slate-100 mb-4">
                  Recommendations
                </h2>
                <div
                  className={`${cardBaseClass} p-6 h-[180px] flex flex-col justify-center relative overflow-hidden group`}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-500/10 dark:to-indigo-500/10 rounded-bl-full -z-10 opacity-50 group-hover:scale-110 transition-transform duration-500" />

                  <div className="w-10 h-10 rounded-xl bg-blue-950 dark:bg-blue-600 flex items-center justify-center mb-4 shadow-md">
                    <Sparkles size={18} className="text-white" />
                  </div>
                  <h3 className="text-base font-bold text-blue-950 dark:text-slate-100 mb-1.5">
                    AI Curated Courses
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-snug mb-5 line-clamp-2">
                    {interests.length > 0
                      ? `Focused on ${interests.slice(0, 2).join(", ")}${interests.length > 2 ? " & more" : ""}.`
                      : "Curated based on your latest career assessment results."}
                  </p>
                  <button
                    onClick={() => navigate("/student/courses")}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors mt-auto"
                  >
                    View Library <ArrowRight size={14} />
                  </button>
                </div>
              </motion.div>
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="space-y-8">
            {/* Today's goals */}
            <motion.div {...fadeUp(0.1)}>
              <h2 className="text-lg font-bold text-blue-950 dark:text-slate-100 mb-4">
                Today's Goals
              </h2>
              <div className={`${cardBaseClass} p-6`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {goalsCompleted} of {goals.length} done
                  </span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                    {Math.round((goalsCompleted / goals.length) * 100)}%
                  </span>
                </div>
                <ProgressBar
                  pct={(goalsCompleted / goals.length) * 100}
                  delay={0.3}
                />

                <div className="mt-6 space-y-1">
                  {goals.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => toggleGoal(g.id)}
                      className="w-full flex items-center gap-3 text-left group p-2 hover:bg-slate-50/50 dark:hover:bg-navy-800/60 rounded-lg transition-colors -mx-2"
                    >
                      {g.done ? (
                        <CheckCircle2
                          size={18}
                          className="text-blue-500 flex-shrink-0"
                        />
                      ) : (
                        <Circle
                          size={18}
                          className="text-slate-300 dark:text-slate-600 flex-shrink-0 group-hover:text-slate-400 transition-colors"
                        />
                      )}
                      <span
                        className={`text-[14px] font-medium transition-colors ${g.done ? "text-slate-400 dark:text-slate-500 line-through" : "text-slate-700 dark:text-slate-200"}`}
                      >
                        {g.text}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Interests */}
            <motion.div {...fadeUp(0.16)}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-blue-950 dark:text-slate-100">
                  Your Interests
                </h2>
                <button
                  onClick={() => setShowInterestBanner(true)}
                  className="text-[13px] font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                >
                  Edit
                </button>
              </div>
              <div className={`${cardBaseClass} p-6`}>
                {interests.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {interests.map((tag) => (
                      <span
                        key={tag}
                        className="px-3.5 py-1.5 bg-slate-50 dark:bg-navy-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700/60 rounded-lg text-[13px] font-semibold"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <button
                    onClick={() => setShowInterestBanner(true)}
                    className="w-full text-center py-5 bg-slate-50/50 dark:bg-navy-900/50 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 hover:border-blue-300 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-500/10 transition-all"
                  >
                    + Add your interests
                  </button>
                )}
              </div>
            </motion.div>

            {/* Quick actions */}
            <motion.div {...fadeUp(0.22)}>
              <h2 className="text-lg font-bold text-blue-950 dark:text-slate-100 mb-4">
                Quick Links
              </h2>
              <div
                className={`${cardBaseClass} divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden`}
              >
                {[
                  {
                    label: "Take a Mock Interview",
                    icon: <Target size={16} />,
                    path: "/student/practice",
                  },
                  {
                    label: "View All Courses",
                    icon: <BookOpen size={16} />,
                    path: "/student/courses",
                  },
                  {
                    label: "Career Assessment",
                    icon: <TrendingUp size={16} />,
                    path: "/student/assessments",
                  },
                  {
                    label: "Browse Jobs",
                    icon: <Zap size={16} />,
                    path: "/student/jobs",
                  },
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(item.path)}
                    className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50/50 dark:hover:bg-navy-800/60 transition-colors group"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="text-slate-400 group-hover:text-blue-500 transition-colors">
                        {item.icon}
                      </div>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 group-hover:text-blue-950 dark:group-hover:text-white transition-colors">
                        {item.label}
                      </span>
                    </div>
                    <ChevronRight
                      size={14}
                      className="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-300 transition-colors -translate-x-1 group-hover:translate-x-0"
                    />
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
