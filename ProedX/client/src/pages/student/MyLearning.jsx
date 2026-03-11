import React, { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, Play, RotateCcw, CheckCircle2,
  ChevronRight, Brain, Award, Clock, ArrowRight, Sparkles
} from "lucide-react";

// ─── Animation helper ─────────────────────────────────────
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay },
});

// Premium subtle shadow class applied to most cards
const cardBaseClass = "bg-white/90 backdrop-blur-md border border-slate-200/60 rounded-2xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)]";

// ─── Progress bar — Navy gradient ─────────────────────────
function ProgressBar({ pct, h = "h-[4px]", delay = 0.15 }) {
  return (
    <div className={`w-full ${h} bg-slate-100 rounded-full overflow-hidden`}>
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-900"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1], delay }}
      />
    </div>
  );
}

// ─── Level badge — Tinted ─────────────────────────────────
function LevelBadge({ level }) {
  return (
    <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border border-blue-200/60 bg-blue-50/50 text-blue-700">
      {level || "Beginner"}
    </span>
  );
}

// ─── Status chip — Color coded ────────────────────────────
function StatusChip({ status }) {
  if (status === "completed")
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50/80 border border-emerald-200/60 rounded-full px-2.5 py-0.5">
        <CheckCircle2 size={12}/> Completed
      </span>
    );
  if (status === "in-progress")
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-700 bg-blue-50/80 border border-blue-200/60 rounded-full px-2.5 py-0.5">
        <Clock size={12}/> In Progress
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 bg-slate-50 border border-slate-200/60 rounded-full px-2.5 py-0.5">
      Not started
    </span>
  );
}

// ─── Continue Learning card — Hero styling ────────────────
function ContinueLearningCard({ course, onAction }) {
  if (!course) return (
    <div className={`${cardBaseClass} p-8 flex flex-col items-center justify-center h-full min-h-[260px] text-center bg-gradient-to-br from-white to-slate-50/50`}>
      <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center mb-4">
        <BookOpen size={20} className="text-slate-300"/>
      </div>
      <p className="text-base font-bold text-blue-950 mb-1.5">No active course</p>
      <p className="text-sm text-slate-500 max-w-[200px]">Enrol in a course to start tracking your progress here.</p>
    </div>
  );

  const pct    = course.progressPercent || 0;
  const status = pct === 100 ? "completed" : pct > 0 ? "in-progress" : "not-started";

  return (
    <div className={`${cardBaseClass} p-6 sm:p-8 flex flex-col h-full bg-gradient-to-br from-white to-blue-50/20 relative overflow-hidden group`}>
      {/* Decorative background flair */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-400/5 rounded-full blur-3xl group-hover:bg-blue-400/10 transition-colors duration-500" />

      {/* Section label */}
      <div className="flex items-center gap-2 mb-6 relative">
        <div className="w-8 h-8 rounded-xl bg-blue-950 flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-900/20">
          <Play size={14} className="text-white ml-0.5"/>
        </div>
        <span className="text-[12px] font-bold text-slate-500 uppercase tracking-widest">Jump Back In</span>
      </div>

      {/* Badges */}
      <div className="flex items-center gap-2.5 mb-4 flex-wrap relative">
        <LevelBadge level={course.level}/>
        <StatusChip status={status}/>
      </div>

      {/* Course info */}
      <div className="relative">
        <h3
          className="text-2xl font-bold text-blue-950 leading-tight mb-2 cursor-pointer hover:text-blue-700 transition-colors"
          onClick={() => onAction(course, "path")}
        >
          {course.title}
        </h3>
        <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-8 max-w-lg">
          {course.description}
        </p>
      </div>

      {/* Progress & Action */}
      <div className="mt-auto relative bg-white/60 p-5 rounded-2xl border border-slate-100/50">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[13px] font-semibold text-slate-500">Course Progress</span>
          <span className="text-[14px] font-bold text-blue-950">{pct}%</span>
        </div>
        <ProgressBar pct={pct} h="h-[6px]" delay={0.3}/>

        <motion.button
          whileHover={{ y: -1, boxShadow: "0 4px 12px -2px rgba(30,58,138,0.2)" }} 
          whileTap={{ scale: 0.98 }}
          onClick={() => onAction(course, "player")}
          className="mt-6 w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-blue-950 text-white text-sm font-semibold transition-all duration-200 hover:bg-blue-900 shadow-md"
        >
          {pct === 100
            ? <><RotateCcw size={15}/> Review Material</>
            : pct > 0
              ? <><Play size={15}/> Resume Learning</>
              : <><Play size={15}/> Start Course</>}
        </motion.button>
      </div>
    </div>
  );
}

// ─── At-a-Glance panel ────────────────────────────────────
function AtAGlanceCard({ enrolledCourses, completed, inProgress }) {
  const avgProgress = enrolledCourses.length > 0
    ? Math.round(enrolledCourses.reduce((a, c) => a + (c.progressPercent || 0), 0) / enrolledCourses.length)
    : 0;

  const rows = [
    { label: "Enrolled",   value: enrolledCourses.length, hint: "Total paths"      },
    { label: "In Progress", value: inProgress.length,      hint: "Currently active" },
    { label: "Completed",   value: completed.length,        hint: "Finished courses"  },
  ];

  return (
    <div className={`${cardBaseClass} p-6 sm:p-8 flex flex-col h-full`}>
      {/* Section label */}
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
          <Award size={15} className="text-slate-600"/>
        </div>
        <span className="text-[12px] font-bold text-slate-500 uppercase tracking-widest">At a Glance</span>
      </div>

      {/* Stats */}
      <div className="space-y-5 mb-8">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50/50 transition-colors -mx-3">
            <div>
              <p className="text-[14px] font-bold text-blue-950">{r.label}</p>
              <p className="text-[12px] font-medium text-slate-400">{r.hint}</p>
            </div>
            <span className="text-2xl font-bold text-blue-950 leading-none">{r.value}</span>
          </div>
        ))}
      </div>

      {/* Overall progress */}
      <div className="mt-auto pt-6 border-t border-slate-100/80">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[13px] font-bold text-slate-500">Overall Completion</span>
          <span className="text-[14px] font-bold text-blue-600">{avgProgress}%</span>
        </div>
        <ProgressBar pct={avgProgress} h="h-[6px]" delay={0.45}/>
        <p className="text-[12px] font-medium text-slate-400 mt-4 leading-relaxed">
          {avgProgress >= 75
            ? "Excellent momentum — you're nearly there."
            : avgProgress >= 40
            ? "Good progress, keep up the consistent work."
            : "Pick up where you left off!"}
        </p>
      </div>
    </div>
  );
}

// ─── Course card (grid) ───────────────────────────────────
function CourseCard({ course, idx, onAction, onInterview, onAnalysis }) {
  const pct          = course.progressPercent || 0;
  const status       = pct === 100 ? "completed" : pct > 0 ? "in-progress" : "not-started";
  const interviewDone = course.interviewStatus === "completed" || course.interviewStatus === "terminated";

  return (
    <motion.div
      {...fadeUp(0.05 + idx * 0.04)}
      whileHover={{ y: -4, boxShadow: "0 12px 24px -8px rgba(30,58,138,0.15)" }}
      className={`${cardBaseClass} p-6 flex flex-col transition-all duration-300 group`}
    >
      {/* Top: icon + badges */}
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600 group-hover:bg-blue-100'}`}>
          {status === "completed"
            ? <CheckCircle2 size={18} />
            : <BookOpen size={18} />}
        </div>
        <div className="flex flex-col items-end gap-2">
          <StatusChip status={status}/>
          <LevelBadge level={course.level}/>
        </div>
      </div>

      {/* Title & description */}
      <h3
        className="text-[17px] font-bold text-blue-950 leading-snug mb-2 cursor-pointer hover:text-blue-600 transition-colors"
        onClick={() => onAction(course, "path")}
      >
        {course.title}
      </h3>
      <p className="text-[13px] text-slate-500 leading-relaxed line-clamp-2 mb-6">
        {course.description}
      </p>

      {/* Progress */}
      <div className="mb-6 mt-auto">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[12px] font-semibold text-slate-400">Course Progress</span>
          <span className="text-[13px] font-bold text-blue-950">{pct}%</span>
        </div>
        <ProgressBar pct={pct}/>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2.5">
        <motion.button
          whileHover={{ opacity: 0.9 }} whileTap={{ scale: 0.98 }}
          onClick={() => onAction(course, "player")}
          className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-[13px] font-bold transition-all duration-200 ${
            pct === 100
              ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
              : "bg-blue-950 text-white hover:bg-blue-900 shadow-sm"
          }`}
        >
          {pct === 100
            ? <><RotateCcw size={14}/> Review</>
            : pct > 0
              ? <><Play size={14}/> Resume</>
              : <><Play size={14}/> Start</>}
        </motion.button>

        {course.aiInterviewEnabled && pct === 100 && (
          <motion.button
            whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}
            onClick={() => interviewDone ? onAnalysis(course) : onInterview(course)}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-[13px] font-bold border border-blue-200 text-blue-700 bg-blue-50/50 hover:bg-blue-50 transition-all duration-200"
          >
            <Brain size={14}/>
            {interviewDone ? "View AI Analysis" : "Start AI Interview"}
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

// ─── Empty state ──────────────────────────────────────────
function EmptyState({ tab, onBrowse }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="col-span-full flex flex-col items-center py-20 text-center"
    >
      <div className="w-16 h-16 rounded-3xl bg-white shadow-sm border border-slate-100 flex items-center justify-center mb-5">
        {tab === "completed"
          ? <Award size={24} className="text-slate-300"/>
          : <BookOpen size={24} className="text-slate-300"/>}
      </div>
      <p className="text-lg font-bold text-blue-950 mb-2">
        {tab === "completed" ? "No completed courses yet" : "No courses in progress"}
      </p>
      <p className="text-sm text-slate-500 mb-8 max-w-sm leading-relaxed">
        {tab === "completed"
          ? "When you finish a course, it will appear here for you to review at any time."
          : "Enrol in a new course to start building your professional skills."}
      </p>
      <button onClick={onBrowse}
        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-950 text-white text-sm font-semibold rounded-xl hover:bg-blue-900 shadow-md transition-all hover:-translate-y-0.5">
        Browse Library <ChevronRight size={15}/>
      </button>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────
const MyLearning = () => {
  const user     = JSON.parse(localStorage.getItem("user")) || {};
  const userId   = user.id || user._id;
  const navigate = useNavigate();

  const [loading,         setLoading]         = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [tab,             setTab]             = useState("in-progress");

  // ── Data fetching ───────────────────────────────────────
  useEffect(() => {
    const fetchEnrolled = async () => {
      try {
        const detailsRes = await apiClient.get(`/api/students/details/${userId}`);
        let courses = detailsRes.data?.course || [];
        if (!Array.isArray(courses)) courses = courses ? [courses] : [];

        const coursesWithProgress = await Promise.all(
          courses.map(async (course) => {
            try {
              const progressRes = await apiClient.get(`/api/progress/${userId}/${course._id}`);
              const courseRes   = await apiClient.get(`/api/courses/${course._id}`);
              const weeks = courseRes.data.weeks || [];
              let totalLessons = 0;
              const completedLessons = Array.isArray(progressRes.data?.completedLessons)
                ? progressRes.data.completedLessons : [];
              let found = false, flatIdx = 0, lastFlatIdx = 0;
              for (let w = 0; w < weeks.length; w++)
                for (let m = 0; m < (weeks[w].modules || []).length; m++)
                  for (let l = 0; l < (weeks[w].modules[m].lessons || []).length; l++) {
                    totalLessons++;
                    const lesson = weeks[w].modules[m].lessons[l];
                    if (!found && !completedLessons.includes(lesson.title)) { lastFlatIdx = flatIdx; found = true; }
                    flatIdx++;
                  }
              if (!found) lastFlatIdx = 0;
              const completed    = Math.min(completedLessons.length, totalLessons);
              const progressPercent = totalLessons > 0
                ? Math.min(100, Math.round((completed / totalLessons) * 100)) : 0;
              return { ...course, progressPercent, lastFlatIdx };
            } catch { return { ...course, progressPercent: 0, lastFlatIdx: 0 }; }
          })
        );

        const coursesWithStatus = await Promise.all(
          coursesWithProgress.map(async (c) => {
            try {
              if (!c.aiInterviewEnabled) return { ...c, interviewStatus: null };
              const res = await apiClient.get(`/api/aiInterview/session/${userId}/${c._id}`);
              return { ...c, interviewStatus: res.data?.status || null };
            } catch { return { ...c, interviewStatus: null }; }
          })
        );

        setEnrolledCourses(coursesWithStatus);
      } catch (err) {
        console.error("Failed to load enrolled courses:", err);
        setEnrolledCourses([]);
      } finally { setLoading(false); }
    };
    fetchEnrolled();
  }, [userId]);

  // ── Handlers ──────────────────────────────────────────
  const handleAction = (course, type) => {
    if (type === "path") {
      navigate("/student/learning-path", { state: { courseId: course._id } });
    } else {
      navigate(`/course-player/${course._id}`, {
        state: { flatIdx: course.progressPercent === 100 ? 0 : course.lastFlatIdx }
      });
    }
  };
  const handleInterview = (course) => navigate(`/ai-interview-instructions?courseId=${course._id}`);
  const handleAnalysis  = (course) => navigate(`/ai-interview-analysis/${course._id}`);

  // ── Derived ───────────────────────────────────────────
  const inProgress  = enrolledCourses.filter(c => (c.progressPercent || 0) < 100);
  const completed   = enrolledCourses.filter(c => (c.progressPercent || 0) === 100);
  const displayed   = tab === "completed" ? completed : inProgress;

  const activeCourse = [...inProgress].sort((a, b) => (b.progressPercent || 0) - (a.progressPercent || 0))[0]
    || enrolledCourses[enrolledCourses.length - 1] || null;

  const hr       = new Date().getHours();
  const greeting = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const firstName = user.name?.split(" ")[0];

  // ── Loading ───────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-blue-200 border-t-blue-800 rounded-full animate-spin"/>
        <p className="text-sm font-semibold text-slate-500">Loading your library...</p>
      </div>
    </div>
  );

  // ── No courses ────────────────────────────────────────
  if (enrolledCourses.length === 0) return (
    <div className="relative min-h-screen bg-[#F8F9FA] flex items-center justify-center px-6 overflow-hidden">
       {/* Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-400/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-400/10 blur-[120px] -z-10 pointer-events-none" />

      <motion.div {...fadeUp(0)} className="flex flex-col items-center text-center max-w-md bg-white/80 backdrop-blur-md p-10 rounded-3xl shadow-xl border border-slate-100">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-6">
          <Sparkles size={24} className="text-blue-600"/>
        </div>
        <h2 className="text-2xl font-bold text-blue-950 mb-3">Your learning journey awaits</h2>
        <p className="text-sm text-slate-500 mb-8 leading-relaxed">
          Enrol in courses to start building your professional skills. Your active courses and progress will appear right here.
        </p>
        <button onClick={() => navigate("/student/courses")}
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-blue-950 text-white text-sm font-bold rounded-xl hover:bg-blue-900 shadow-lg shadow-blue-900/20 transition-all hover:-translate-y-0.5">
          Browse Course Library <ArrowRight size={16}/>
        </button>
      </motion.div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[#F8F9FA] font-sans text-slate-800 pb-20 overflow-x-hidden">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-blue-50/80 to-transparent -z-10 pointer-events-none" />
      <div className="absolute top-[-5%] left-[10%] w-[40%] h-[40%] rounded-full bg-blue-400/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute top-[20%] right-[-5%] w-[30%] h-[30%] rounded-full bg-indigo-400/10 blur-[120px] -z-10 pointer-events-none" />

      <main className="relative max-w-6xl mx-auto px-6 sm:px-10 py-12 z-10">

        {/* ── HEADER ──────────────────────────────────── */}
        <motion.div {...fadeUp(0)} className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <p className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-widest">{greeting}{firstName ? `, ${firstName}` : ""}</p>
            <h1 className="text-4xl font-bold text-blue-950 tracking-tight leading-tight">My Learning</h1>
            <p className="text-sm font-medium text-slate-500 mt-2">
              <span className="text-blue-950">{enrolledCourses.length}</span> enrolled &nbsp;·&nbsp; <span className="text-emerald-600">{completed.length}</span> completed &nbsp;·&nbsp; <span className="text-blue-600">{inProgress.length}</span> in progress
            </p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            {activeCourse && (
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px -2px rgba(30,58,138,0.2)" }} 
                whileTap={{ scale: 0.97 }}
                onClick={() => handleAction(activeCourse, "player")}
                className="inline-flex items-center gap-2 px-5 py-3 bg-blue-950 text-white text-sm font-bold rounded-xl hover:bg-blue-900 transition-all shadow-md"
              >
                <Play size={14}/> Continue Last
              </motion.button>
            )}
            <button
              onClick={() => navigate("/student/courses")}
              className="inline-flex items-center gap-2 px-5 py-3 border-2 border-slate-200/80 text-blue-950 text-sm font-bold rounded-xl hover:bg-white hover:border-slate-300 transition-colors bg-white/50 backdrop-blur-sm"
            >
              Browse Library <ChevronRight size={14}/>
            </button>
          </div>
        </motion.div>

        {/* ── WORKSPACE ───────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 mb-12">
          <motion.div {...fadeUp(0.08)}>
            <ContinueLearningCard course={activeCourse} onAction={handleAction}/>
          </motion.div>
          <motion.div {...fadeUp(0.12)}>
            <AtAGlanceCard
              enrolledCourses={enrolledCourses}
              completed={completed}
              inProgress={inProgress}
            />
          </motion.div>
        </div>

        {/* ── ALL COURSES GRID ─────────────────────────── */}
        <motion.div {...fadeUp(0.16)}>
          {/* Section header + tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
            <h2 className="text-xl font-bold text-blue-950">Library Details</h2>
            <div className="flex items-center p-1.5 bg-slate-200/50 backdrop-blur-sm rounded-xl w-fit border border-slate-200/50">
              {[
                { key: "in-progress", label: "In Progress", count: inProgress.length },
                { key: "completed",   label: "Completed",   count: completed.length  },
              ].map(t => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`relative px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
                    tab === t.key
                      ? "bg-white text-blue-950 shadow-sm"
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/30"
                  }`}
                >
                  {t.label}
                  {t.count > 0 && (
                    <span className={`inline-flex items-center justify-center px-1.5 min-w-[20px] h-[20px] rounded-full text-[11px] font-bold ${
                      tab === t.key ? "bg-blue-950 text-white" : "bg-slate-300 text-slate-600"
                    }`}>
                      {t.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
            >
              {displayed.length === 0 ? (
                <EmptyState tab={tab} onBrowse={() => navigate("/student/courses")}/>
              ) : (
                displayed.map((course, idx) => (
                  <CourseCard
                    key={course._id || idx}
                    course={course}
                    idx={idx}
                    onAction={handleAction}
                    onInterview={handleInterview}
                    onAnalysis={handleAnalysis}
                  />
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

      </main>
    </div>
  );
};

export default MyLearning;