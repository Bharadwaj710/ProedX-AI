import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "../../api/apiClient";
import {
  ArrowRight, BookOpen, Zap, ChevronRight,
  Play, RotateCcw, Sparkles, Award, BarChart2,
  Target, CheckCircle2, Circle, X, Flame, TrendingUp
} from "lucide-react";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1], delay },
});

const cardBaseClass = "bg-white border border-slate-200/60 rounded-2xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] bg-opacity-80 backdrop-blur-sm";

function ProgressBar({ pct, delay = 0.5 }) {
  return (
    <div className="w-full h-[4px] bg-slate-100 rounded-full overflow-hidden">
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-800"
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
    if (n === 0) return "bg-slate-50";
    if (n < 2)  return "bg-blue-200";
    if (n < 4)  return "bg-blue-400";
    return "bg-blue-600";
  };
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  
  return (
    <div>
      <div className="flex gap-1.5">
        <div className="flex flex-col justify-between gap-1 pr-2 pt-0.5">
          {["M","W","F"].map(l => (
            <span key={l} className="text-[10px] text-slate-400 font-medium h-2.5 flex items-center">{l}</span>
          ))}
        </div>
        <div className="flex gap-1">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((cell, di) => (
                <div key={di} title={`${cell.date}: ${cell.count} lessons`}
                  className={`w-2.5 h-2.5 rounded-[3px] ${getColor(cell.count)} transition-colors hover:ring-1 hover:ring-slate-300`}/>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4">
        <span className="text-[11px] font-medium text-slate-400">Less</span>
        {["bg-slate-50","bg-blue-200","bg-blue-400","bg-blue-600"].map((c,i)=>(
          <div key={i} className={`w-2.5 h-2.5 rounded-[3px] ${c}`}/>
        ))}
        <span className="text-[11px] font-medium text-slate-400">More</span>
      </div>
    </div>
  );
}

function Gauge({ pct }) {
  const R = 22, C = 2 * Math.PI * R;
  return (
    <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
      <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90">
        <defs>
          <linearGradient id="gG2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3b82f6"/>
           <stop offset="100%" stopColor="#1e3a8a"/>
          </linearGradient>
        </defs>
        <circle cx="28" cy="28" r={R} fill="none" stroke="#f1f5f9" strokeWidth="4"/>
        <motion.circle cx="28" cy="28" r={R} fill="none"
          stroke="url(#gG2)" strokeWidth="4" strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - pct / 100) }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
        />
      </svg>
      <span className="absolute text-[12px] font-bold text-slate-700">{pct}%</span>
    </div>
  );
}

function AssessmentGate({ name, onStart }) {
  return (
    <div className="relative min-h-screen bg-[#F8F9FA] flex items-center justify-center px-6 overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-400/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-400/10 blur-[120px] -z-10 pointer-events-none" />

      <motion.div {...fadeUp(0)} className="max-w-lg w-full bg-white/90 backdrop-blur-xl p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50/80 px-3 py-1.5 rounded-full mb-6">
            <Sparkles size={12}/> Getting started
          </div>
          <h1 className="text-4xl font-bold text-blue-950 tracking-tight leading-tight mb-4">
            Welcome,<br/>{name?.split(" ")[0]}.
          </h1>
          <p className="text-base text-slate-500 leading-relaxed max-w-sm">
            Take your AI Career Assessment to unlock a personalised learning path built around your goals.
          </p>
        </div>
        <motion.button {...fadeUp(0.15)} whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.985 }}
          onClick={onStart}
          className="inline-flex items-center gap-3 bg-blue-950 text-white px-7 py-3.5 rounded-xl text-sm font-semibold hover:bg-blue-900 transition-colors shadow-md mb-12"
        >
          Take Career Assessment <ArrowRight size={16}/>
        </motion.button>
        <div className="border-t border-slate-100 pt-8 grid grid-cols-3 gap-6">
          {[
            { n:"01", t:"Assess",  d:"Answer 20 skill questions" },
            { n:"02", t:"Analyse", d:"AI builds your profile"    },
            { n:"03", t:"Unlock",  d:"Get your learning path"    },
          ].map((s,i) => (
            <motion.div key={i} {...fadeUp(0.2 + i * 0.08)}>
              <p className="text-[10px] font-bold text-slate-300 mb-2 tracking-widest">{s.n}</p>
              <p className="text-sm font-bold text-blue-950 mb-1">{s.t}</p>
              <p className="text-xs text-slate-400 leading-snug">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

const INTEREST_OPTIONS = [
  "Data Structures","System Design","Frontend Dev","Backend Dev",
  "Machine Learning","DevOps","Aptitude","Communication","Resume Building",
];

const DEFAULT_GOALS = [
  { id:1, text:"Complete 1 lesson today",    done:false },
  { id:2, text:"Review your learning notes", done:false },
  { id:3, text:"Maintain your streak",       done:false },
];

const StudentDashboard = () => {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const navigate = useNavigate();

  const [loading,            setLoading]           = useState(true);
  const [showAssessmentBtn,  setShowAssessmentBtn]  = useState(false);
  const [proficiencyLevel,   setProficiencyLevel]   = useState("Beginner");
  const [readinessPercent,   setReadinessPercent]   = useState(0);
  const [enrolledCourses,    setEnrolledCourses]    = useState([]);
  const [progressPercent,    setProgressPercent]    = useState(0);
  const [recentCourse,       setRecentCourse]       = useState(null);
  const [lastFlatIdx,        setLastFlatIdx]        = useState(0);
  const [goals,              setGoals]              = useState(DEFAULT_GOALS);
  const [streak,             setStreak]             = useState(0);
  const [interests,          setInterests]          = useState(() => {
    try { return JSON.parse(localStorage.getItem("proedx_interests") || "[]"); } catch { return []; }
  });
  const [showInterestBanner, setShowInterestBanner] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem("proedx_interests_dismissed");
    if (!dismissed) setShowInterestBanner(true);
  }, []);

  const toggleInterest = (tag) => {
    const next = interests.includes(tag) ? interests.filter(i => i !== tag) : [...interests, tag];
    setInterests(next);
    localStorage.setItem("proedx_interests", JSON.stringify(next));
  };
  const dismissInterestBanner = () => {
    localStorage.setItem("proedx_interests_dismissed", "1");
    setShowInterestBanner(false);
  };
  const toggleGoal = (id) =>
    setGoals(g => g.map(x => x.id === id ? { ...x, done: !x.done } : x));

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const userId = user.id || user._id;

        // 1. Fetch Assessment Status
        let assessmentExists = false;
        let correctedLevel = "Beginner";
        try {
          const assessmentRes = await apiClient.get(`/api/assessments/${userId}`);
          assessmentExists = assessmentRes.data && Object.keys(assessmentRes.data).length > 0;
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
          const detailsRes = await apiClient.get(`/api/students/details/${userId}`);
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

        let recent = null, progress = 0, lastIdx = 0;
        if (courses.length > 0) {
          recent = courses[courses.length - 1];
          try {
            const progressRes = await apiClient.get(`/api/progress/${userId}/${recent._id}`);
            const courseRes   = await apiClient.get(`/api/courses/${recent._id}`);
            const weeks = courseRes.data.weeks || [];
            let totalLessons = 0, completedLessons = progressRes.data.completedLessons || [];
            let found = false, flatIdx = 0;
            for (let w = 0; w < weeks.length; w++)
              for (let m = 0; m < (weeks[w].modules||[]).length; m++)
                for (let l = 0; l < (weeks[w].modules[m].lessons||[]).length; l++) {
                  totalLessons++;
                  const lesson = weeks[w].modules[m].lessons[l];
                  if (!found && !completedLessons.includes(lesson.title)) { lastIdx = flatIdx; found = true; }
                  flatIdx++;
                }
            if (!found) lastIdx = 0;
            const completed = Math.min(completedLessons.length, totalLessons);
            progress = totalLessons > 0 ? Math.min(100, Math.round((completed / totalLessons) * 100)) : 0;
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
          localStorage.removeItem("user"); localStorage.removeItem("token"); navigate("/login");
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

  if (loading) return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin"/>
        <p className="text-sm font-medium text-slate-400 tracking-wide">Preparing your workspace...</p>
      </div>
    </div>
  );

  if (showAssessmentBtn)
    return <AssessmentGate name={user.name} onStart={() => navigate("/student/assessments")}/>;

  const getCourseProgress = (c) => c && typeof progressPercent === "number" ? Math.min(100, progressPercent) : 0;
  const getCourseStatus   = (c) => getCourseProgress(c) > 0 ? "Resume" : "Get Started";
  const handleCourseAction = () => {
    const st = getCourseStatus(recentCourse);
    navigate(`/course-player/${recentCourse._id}`, st === "Resume" ? { state: { flatIdx: lastFlatIdx } } : undefined);
  };

  const hr = new Date().getHours();
  const greeting  = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const firstName = user.name?.split(" ")[0];
  const pct = getCourseProgress(recentCourse);
  const goalsCompleted = goals.filter(g => g.done).length;
  const levelColor = {
    Beginner:     "text-emerald-700 bg-emerald-50/50 border-emerald-200/60",
    Intermediate: "text-blue-700 bg-blue-50/50 border-blue-200/60",
    Advanced:     "text-indigo-700 bg-indigo-50/50 border-indigo-200/60",
  }[proficiencyLevel] || "text-slate-600 bg-slate-50 border-slate-200";

  return (
    <div className="relative min-h-screen bg-[#F8F9FA] font-sans text-blue-950 pb-16 overflow-x-hidden">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-blue-50/60 to-transparent -z-10 pointer-events-none" />
      <div className="absolute top-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-blue-400/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute top-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-indigo-400/10 blur-[120px] -z-10 pointer-events-none" />

      <main className="relative max-w-6xl mx-auto px-6 sm:px-10 py-10 z-10">

        {/* Header */}
        <motion.div {...fadeUp(0)} className="mb-10">
          <p className="text-sm font-medium text-slate-500 mb-1">{greeting}</p>
          <h1 className="text-3xl font-bold text-blue-950 tracking-tight">
            Welcome back, {firstName}!
          </h1>
        </motion.div>

        {/* Interest banner */}
        <AnimatePresence>
          {showInterestBanner && (
            <motion.div
              initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
              exit={{ opacity:0, y:-8 }} transition={{ duration:0.3 }}
              className="mb-8 bg-white/90 backdrop-blur-md border border-blue-100 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(59,130,246,0.1)]"
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-base font-bold text-blue-950 mb-1">Personalise your recommendations</h3>
                  <p className="text-sm text-slate-500">Select topics you want to focus on — we'll tailor your courses.</p>
                </div>
                <button onClick={dismissInterestBanner} className="text-slate-400 hover:text-slate-600 bg-slate-50 p-1.5 rounded-full transition-colors">
                  <X size={16}/>
                </button>
              </div>
              <div className="flex flex-wrap gap-2.5 mb-5">
                {INTEREST_OPTIONS.map(tag => {
                  const active = interests.includes(tag);
                  return (
                    <button key={tag} onClick={() => toggleInterest(tag)}
                      className={`px-4 py-2 rounded-xl text-[13px] font-semibold border transition-all duration-200 ${
                        active ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20" : "bg-white/80 text-slate-600 border-slate-200 hover:border-blue-400 hover:bg-slate-50"
                      }`}>
                      {tag}
                    </button>
                  );
                })}
              </div>
              {interests.length > 0 && (
                <button onClick={dismissInterestBanner}
                  className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors inline-flex items-center gap-1.5">
                  Save & continue <ArrowRight size={14}/>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">

          {/* LEFT COLUMN */}
          <div className="space-y-8">

            {/* Stats Cards */}
            <motion.div {...fadeUp(0.06)} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label:"Readiness",   value:`${readinessPercent}%`, hint:"After mock interview",        icon:<BarChart2 size={16} className="text-slate-400"/> },
                { label:"Proficiency", value:proficiencyLevel,       hint:"Current level",               icon:<Award size={16} className="text-slate-400"/> },
                { label:"Progress",    value:`${pct}%`,              hint:recentCourse?.title||"No course", icon:<BookOpen size={16} className="text-slate-400"/> },
                { label:"Enrolled",    value:enrolledCourses.length, hint:"Active paths",                icon:<Zap size={16} className="text-slate-400"/> },
              ].map((s,i) => (
                <motion.div key={i} {...fadeUp(0.06 + i * 0.05)}
                  className={`${cardBaseClass} p-5 hover:-translate-y-0.5 transition-transform duration-300`}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{s.label}</span>
                    {s.icon}
                  </div>
                  <p className="text-2xl font-bold text-blue-950 tracking-tight leading-none mb-2">{s.value}</p>
                  <p className="text-[12px] font-medium text-slate-400 truncate">{s.hint}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* Career Readiness */}
            <motion.div {...fadeUp(0.14)}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-blue-950">Career Readiness Score</h2>
                <span className={`text-[12px] font-bold px-3 py-1 rounded-full border ${levelColor}`}>{proficiencyLevel}</span>
              </div>
              <div className={`${cardBaseClass} p-6 flex flex-col sm:flex-row sm:items-center gap-6`}>
                <Gauge pct={readinessPercent}/>
                <div className="flex-1 min-w-0">
                  <p className="text-base font-bold text-blue-950 mb-1.5 leading-snug">
                    {readinessPercent > 0 ? "Strong hiring readiness" : "Complete a mock interview to unlock"}
                  </p>
                  <p className="text-sm text-slate-500 leading-relaxed max-w-lg">
                    {readinessPercent > 0
                      ? `You're tracking well for ${proficiencyLevel}-level roles.`
                      : "Your score appears after your first AI mock interview session."}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Continue Learning */}
            <motion.div {...fadeUp(0.2)}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-blue-950">Continue Learning</h2>
                <button onClick={() => navigate("/student/my-learning")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-blue-950 transition-colors">
                  My Learning <ChevronRight size={14}/>
                </button>
              </div>
              <div className={`${cardBaseClass} overflow-hidden`}>
                {recentCourse ? (
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-6">
                      <div className="flex-1 min-w-0">
                        <span className={`inline-block text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border mb-3 ${levelColor}`}>
                          {recentCourse.level || "Beginner"}
                        </span>
                        <h3 className="text-xl font-bold text-blue-950 mb-2 cursor-pointer hover:text-blue-600 transition-colors leading-snug"
                          onClick={() => navigate("/student/learning-path", { state: { courseId: recentCourse._id } })}>
                          {recentCourse.title}
                        </h3>
                        <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-6">{recentCourse.description}</p>
                        
                        <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                          <div className="flex items-center justify-between mb-2.5">
                            <span className="text-[13px] font-semibold text-slate-500">Course Progress</span>
                            <span className="text-sm font-bold text-blue-950">{pct}%</span>
                          </div>
                          <ProgressBar pct={pct} delay={0.5}/>
                        </div>
                      </div>
                      <div className="flex-shrink-0 pt-1">
                        <motion.button whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}
                          onClick={handleCourseAction}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-950 text-white text-sm font-semibold rounded-xl hover:bg-blue-900 transition-colors shadow-md">
                          {getCourseStatus(recentCourse) === "Resume"
                            ? <><RotateCcw size={14}/> Resume Course</>
                            : <><Play size={14}/> Get Started</>}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-12 text-center px-6 bg-slate-50/30">
                    <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-4">
                      <BookOpen size={20} className="text-slate-400"/>
                    </div>
                    <p className="text-base font-bold text-blue-950 mb-1.5">No active course</p>
                    <p className="text-sm text-slate-500">Your enrolled courses will appear here.</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Heatmap & AI Suggestions layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Heatmap */}
              <motion.div {...fadeUp(0.26)}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-blue-950">Activity</h2>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-orange-500 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100">
                    <Flame size={14}/> {streak} day streak
                  </div>
                </div>
                <div className={`${cardBaseClass} p-6 h-[180px] flex flex-col justify-center`}>
                  <ActivityHeatmap/>
                </div>
              </motion.div>

              {/* AI Suggestions */}
              <motion.div {...fadeUp(0.3)}>
                <h2 className="text-lg font-bold text-blue-950 mb-4">Recommendations</h2>
                <div className={`${cardBaseClass} p-6 h-[180px] flex flex-col justify-center relative overflow-hidden group`}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-bl-full -z-10 opacity-50 group-hover:scale-110 transition-transform duration-500" />
                  
                  <div className="w-10 h-10 rounded-xl bg-blue-950 flex items-center justify-center mb-4 shadow-md">
                    <Sparkles size={18} className="text-white"/>
                  </div>
                  <h3 className="text-base font-bold text-blue-950 mb-1.5">AI Curated Courses</h3>
                  <p className="text-sm text-slate-500 leading-snug mb-5 line-clamp-2">
                    {interests.length > 0
                      ? `Focused on ${interests.slice(0,2).join(", ")}${interests.length > 2 ? " & more" : ""}.`
                      : "Curated based on your latest career assessment results."}
                  </p>
                  <button onClick={() => navigate("/student/courses")}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors mt-auto">
                    View Library <ArrowRight size={14}/>
                  </button>
                </div>
              </motion.div>
            </div>

          </div>

          {/* RIGHT SIDEBAR */}
          <div className="space-y-8">

            {/* Today's goals */}
            <motion.div {...fadeUp(0.1)}>
              <h2 className="text-lg font-bold text-blue-950 mb-4">Today's Goals</h2>
              <div className={`${cardBaseClass} p-6`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-slate-500">{goalsCompleted} of {goals.length} done</span>
                  <span className="text-sm font-bold text-blue-600">{Math.round((goalsCompleted/goals.length)*100)}%</span>
                </div>
                <ProgressBar pct={(goalsCompleted/goals.length)*100} delay={0.3}/>
                
                <div className="mt-6 space-y-1">
                  {goals.map(g => (
                    <button key={g.id} onClick={() => toggleGoal(g.id)} 
                      className="w-full flex items-center gap-3 text-left group p-2 hover:bg-slate-50/50 rounded-lg transition-colors -mx-2">
                      {g.done
                        ? <CheckCircle2 size={18} className="text-blue-500 flex-shrink-0"/>
                        : <Circle size={18} className="text-slate-300 flex-shrink-0 group-hover:text-slate-400 transition-colors"/>}
                      <span className={`text-[14px] font-medium transition-colors ${g.done ? "text-slate-400 line-through" : "text-slate-700"}`}>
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
                <h2 className="text-lg font-bold text-blue-950">Your Interests</h2>
                <button onClick={() => setShowInterestBanner(true)}
                  className="text-[13px] font-bold text-blue-600 hover:text-blue-700 transition-colors">
                  Edit
                </button>
              </div>
              <div className={`${cardBaseClass} p-6`}>
                {interests.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {interests.map(tag => (
                      <span key={tag} className="px-3.5 py-1.5 bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-[13px] font-semibold">{tag}</span>
                    ))}
                  </div>
                ) : (
                  <button onClick={() => setShowInterestBanner(true)}
                    className="w-full text-center py-5 bg-slate-50/50 border border-dashed border-slate-200 rounded-xl text-sm font-medium text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/30 transition-all">
                    + Add your interests
                  </button>
                )}
              </div>
            </motion.div>

            {/* Quick actions */}
            <motion.div {...fadeUp(0.22)}>
              <h2 className="text-lg font-bold text-blue-950 mb-4">Quick Links</h2>
              <div className={`${cardBaseClass} divide-y divide-slate-100 overflow-hidden`}>
                {[
                  { label:"Take a Mock Interview", icon:<Target size={16}/>,    path:"/student/practice"    },
                  { label:"View All Courses",       icon:<BookOpen size={16}/>,   path:"/student/courses"     },
                  { label:"Career Assessment",      icon:<TrendingUp size={16}/>, path:"/student/assessments" },
                  { label:"Browse Jobs",            icon:<Zap size={16}/>,        path:"/student/jobs"        },
                ].map((item,i) => (
                  <button key={i} onClick={() => navigate(item.path)}
                    className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50/50 transition-colors group">
                    <div className="flex items-center gap-3.5">
                      <div className="text-slate-400 group-hover:text-blue-500 transition-colors">{item.icon}</div>
                      <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-950 transition-colors">{item.label}</span>
                    </div>
                    <ChevronRight size={14} className="text-slate-300 group-hover:text-slate-500 transition-colors -translate-x-1 group-hover:translate-x-0"/>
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