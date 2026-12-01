import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import apiClient from "../../api/apiClient"; // ✅ FIX: Use configured apiClient instead of raw axios
import { motion } from "framer-motion";
import { 
  PlayCircle, BarChart2, ShieldCheck, ShieldAlert, 
  RotateCcw, MessageSquare, FastForward, HelpCircle, User, AlertCircle
} from "lucide-react";
import ThemeToggle from "../../components/ThemeToggle";

// --- Animation Helpers ---
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay },
});

const cardBaseClass = "bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm";

const InterviewAnalysis = () => {
  const { courseId } = useParams();
  const [report, setReport] = useState(null);
  const [isProcessing, setIsProcessing] = useState(true); 
  
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const isHRView = params.get("view") === "hr";

  // --- 🔄 Polling Mechanism ---
  useEffect(() => {
    let intervalId;

    const fetchReport = async () => {
      try {
        // ✅ FIX: Use apiClient to ensure proper backend routing and token attachment
        const res = await apiClient.get(`/api/aiInterview/report/${courseId}`);

        // If backend says it's still running, keep processing = true
        if (res.status === 202 || res.data?.status === "processing") {
          setIsProcessing(true);
        } 
        // If we got a valid report document with an ID, analysis is complete!
        else if (res.status === 200 && res.data && res.data._id) {
          setReport(res.data);
          setIsProcessing(false);
          clearInterval(intervalId); // Stop polling!
        }
      } catch (err) {
        // If it's a 404, it might still be generating in the DB. We just wait for the next poll.
        if (err.response?.status !== 404) {
          console.error("Failed to fetch report", err);
        }
      }
    };

    // 1. Fetch immediately on mount
    fetchReport();

    // 2. Poll every 3 seconds until the report is ready
    intervalId = setInterval(fetchReport, 3000);

    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, [courseId]);

  // --- ⏳ Loading / Processing State ---
  if (isProcessing || !report) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-300">
        {/* Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-blue-400/10 dark:bg-blue-500/10 blur-[100px] pointer-events-none" />
        
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center z-10 px-4 text-center">
          <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
            <div className="absolute inset-0 border-4 border-blue-100 dark:border-blue-500/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
            <BarChart2 size={28} className="text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-2">Generating Your Report</h2>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">AI is analyzing your performance. This may take up to 2 minutes.</p>
        </motion.div>
      </div>
    );
  }

  // --- ✅ Report Ready State ---
  const session = report.sessionDetails || {};

  const getAnswer = (index) => {
    const found = (session.answers || []).find((a) => a.index === index);
    return found && found.answer ? found.answer : "No answer provided";
  };

  const handleReattemptInterview = async () => {
    const confirm = window.confirm("Are you sure you want to reattempt this interview? Previous answers will be overwritten.");
    if (!confirm) return;
    
    const actualCourseId = report.course?._id || report.course || courseId;
    navigate(`/ai-interview?courseId=${actualCourseId}`);
  };

  const formatLabel = (str) => {
    return str.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 font-sans text-slate-900 dark:text-slate-100 pb-20 relative overflow-hidden transition-colors duration-300">
      
      {/* Ambient Backgrounds */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/10 dark:bg-blue-500/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute top-[20%] right-[-5%] w-[30%] h-[30%] rounded-full bg-indigo-400/10 dark:bg-indigo-500/10 blur-[120px] -z-10 pointer-events-none" />

      <main className="max-w-[1200px] mx-auto py-10 px-4 sm:px-8 z-10 relative">
        
        {/* --- Header --- */}
        <motion.div {...fadeUp(0)} className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 border-b border-slate-200/60 dark:border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 text-[10px] font-bold uppercase tracking-widest rounded-md mb-3 border border-blue-100 dark:border-blue-500/30">
              <BarChart2 size={12}/> Analysis Report
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-2">
              {report.course?.title || "Interview Session"}
            </h1>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Review performance metrics, answers, and behavioral analysis.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isHRView && (
              <div className="inline-flex items-center gap-2 bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 px-4 py-2.5 rounded-xl shadow-sm">
                <AlertCircle size={16} className="text-amber-600 dark:text-amber-400"/>
                <span className="text-sm font-bold">HR View (Read-Only)</span>
              </div>
            )}
            <ThemeToggle variant="pill" />
          </div>
        </motion.div>

        {/* --- Grid Layout --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: Video & Transcripts */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Video Player */}
            <motion.div {...fadeUp(0.1)} className={`${cardBaseClass} overflow-hidden p-2`}>
              <div className="bg-slate-900 dark:bg-navy-950 rounded-xl overflow-hidden aspect-video relative shadow-inner">
                {report.videoUrl ? (
                  <video
                    src={report.videoUrl}
                    controls
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                    <PlayCircle size={48} className="mb-2 opacity-50" />
                    <p className="text-sm font-medium">Video recording unavailable</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Attempted Questions */}
            <motion.div {...fadeUp(0.15)}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                <MessageSquare size={18} className="text-blue-600 dark:text-blue-400"/> Attempted Questions
              </h3>
              <div className="space-y-4">
                {session.questions?.length > 0 ? (
                  session.questions.map((q) => (
                    <div key={q.index} className={`${cardBaseClass} p-5 sm:p-6 transition-all hover:shadow-md`}>
                      <div className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 font-black flex items-center justify-center text-sm border border-blue-100 dark:border-blue-500/30">
                          {q.index + 1}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug mb-3 pr-4">
                            {q.question}
                          </h4>
                          <div className="bg-slate-50 dark:bg-navy-900/70 rounded-xl p-4 border border-slate-100 dark:border-slate-800 relative">
                            <span className="absolute top-4 left-4 text-slate-300 dark:text-slate-500">
                              <User size={16}/>
                            </span>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-8 whitespace-pre-line">
                              {getAnswer(q.index)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={`${cardBaseClass} p-8 text-center bg-slate-50 dark:bg-navy-900/60 border-dashed border-slate-200 dark:border-slate-700`}>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">No questions were attempted during this session.</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Skipped / Not Attempted Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Skipped */}
              <motion.div {...fadeUp(0.2)}>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-1.5">
                  <FastForward size={14} className="text-yellow-600 dark:text-yellow-400"/> Skipped
                </h3>
                <div className="space-y-2">
                  {session.skippedQuestions?.length > 0 ? (
                    session.skippedQuestions.map((q, i) => (
                      <div key={i} className="bg-white dark:bg-navy-850 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-sm text-sm flex gap-2">
                        <span className="font-bold text-slate-400 dark:text-slate-500 flex-shrink-0">Q{q.index + 1}</span> 
                        <span className="font-medium text-slate-700 dark:text-slate-300 line-clamp-2">{q.question}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic px-2">No skipped questions.</p>
                  )}
                </div>
              </motion.div>

              {/* Not Attempted */}
              <motion.div {...fadeUp(0.25)}>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-1.5">
                  <HelpCircle size={14} className="text-slate-400 dark:text-slate-500"/> Not Attempted
                </h3>
                <div className="space-y-2">
                  {session.notAttemptedQuestions?.length > 0 ? (
                    session.notAttemptedQuestions.map((q, i) => (
                      <div key={i} className="bg-white dark:bg-navy-850 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-sm text-sm opacity-70 flex gap-2">
                        <span className="font-bold text-slate-400 dark:text-slate-500 flex-shrink-0">Q{q.index + 1}</span> 
                        <span className="font-medium text-slate-700 dark:text-slate-300 line-clamp-2">{q.question}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic px-2">All presented questions were addressed.</p>
                  )}
                </div>
              </motion.div>

            </div>

          </div>

          {/* RIGHT COLUMN: Sidebar Metrics */}
          <div className="space-y-6">
            
            <div className="sticky top-24 space-y-6">
              {/* Overall Scores */}
              <motion.div {...fadeUp(0.1)} className={`${cardBaseClass} p-6`}>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-5">
                  Performance Metrics
                </h3>
                <div className="space-y-5">
                  {Object.entries(report.overallScores || {}).map(([key, value]) => (
                    <div key={key}>
                      <div className="flex justify-between items-end mb-1.5">
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{formatLabel(key)}</span>
                        <span className="text-sm font-black text-blue-600 dark:text-blue-400">{value}%</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-navy-800 rounded-full h-2 overflow-hidden">
                        <motion.div 
                          className="bg-blue-600 dark:bg-blue-500 h-full rounded-full" 
                          initial={{ width: 0 }}
                          animate={{ width: `${value}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  ))}
                  {Object.keys(report.overallScores || {}).length === 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic text-center py-4">Detailed scores not available.</p>
                  )}
                </div>
              </motion.div>

              {/* Integrity & Trust */}
              <motion.div {...fadeUp(0.15)} className={`${cardBaseClass} p-6`}>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-4">
                  Integrity & Trust
                </h3>
                
                {session.cheatingDetected ? (
                  <div className="bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl p-4 mb-4">
                    <div className="flex items-center gap-2 text-red-700 dark:text-red-300 font-bold text-sm mb-1">
                      <ShieldAlert size={16} /> Violations Detected
                    </div>
                    <p className="text-xs text-red-600 dark:text-red-400 leading-snug">Suspicious activity or rule violations were recorded.</p>
                  </div>
                ) : (
                  <div className="bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-4 mb-4">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm mb-1">
                      <ShieldCheck size={16} /> Session Verified
                    </div>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 leading-snug">No suspicious activity detected.</p>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="font-medium text-slate-500 dark:text-slate-400">Warnings Issued</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{session.cheatingWarning ? "Yes" : "None"}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="font-medium text-slate-500 dark:text-slate-400">Attempts Remaining</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{session.cheatingAttempts ?? 3} / 3</span>
                  </div>
                </div>
              </motion.div>

              {/* Action: Reattempt */}
              {!isHRView && (
                <motion.div {...fadeUp(0.2)}>
                  <button
                    onClick={handleReattemptInterview}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-white dark:bg-navy-850 border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold text-sm hover:border-blue-600 dark:hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-all shadow-sm"
                  >
                    <RotateCcw size={16} /> Reattempt Interview
                  </button>
                  <p className="text-[11px] text-center text-slate-400 dark:text-slate-500 mt-3 px-4 leading-relaxed">
                    Reattempting will overwrite your current scores and video recording.
                  </p>
                </motion.div>
              )}

            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InterviewAnalysis;