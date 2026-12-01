import React, { useEffect, useState, useRef } from "react";
import apiClient from "../../api/apiClient";
import { useNavigate, useLocation } from "react-router-dom";
import { RefreshCw, Sparkles, Target, Briefcase, BookOpen, CheckCircle, ExternalLink, AlertCircle } from "lucide-react";
import { useNotification } from "../../context/NotificationContext";
import { ensureAbsoluteUrl } from "../../utils/urlHelper";
import { motion, AnimatePresence } from "framer-motion";

// --- Animation & Styling Helpers ---
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay },
});

const cardBaseClass = "bg-white dark:bg-navy-850 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.75)]";

const formatArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") return value.split(",").map(s => s.trim());
  return [];
};

const StudentCourses = () => {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const studentId = user.id || user._id;
  const navigate = useNavigate();
  const location = useLocation();
  const { addNotification, notifications, removeNotification } = useNotification();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [previousCourses, setPreviousCourses] = useState([]);
  const [profile, setProfile] = useState(null);
  const [studentDoc, setStudentDoc] = useState(null);
  const [enrollLoading, setEnrollLoading] = useState("");
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [highlightedCourse, setHighlightedCourse] = useState(null);
  
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const loadingMessages = [
    "Analyzing your responses with our AI engine...",
    "Extracting key skills from your profile...",
    "Matching your interests to relevant domains...",
    "Finding the best learning paths for you...",
    "Running proficiency models in the background...",
    "Almost there... fine-tuning the results!"
  ];

  const courseRefs = useRef({});

  const fieldLabels = {
    domain: "Domain",
    level: "Proficiency Level",
    desiredRole: "Desired Career Role",
    preferredLearningStyle: "Preferred Learning Style",
    skills: "Skills",
    challenges: "Challenges",
  };

  const removeNotificationByCourseId = async (courseId) => {
    try {
      await apiClient.delete(`/api/notifications/remove/${studentId}/${courseId}`);
    } catch (err) {
      console.error("Error removing notification", err);
    }
  };

  // Redirect modal logic
  useEffect(() => {
    if (showDetailsModal) {
      const timeout = setTimeout(() => navigate("/student/details"), 5000);
      return () => clearTimeout(timeout);
    }
  }, [showDetailsModal, navigate]);

  const fetchCourses = async (triggerNotifications = false) => {
    setLoading(true);
    setError("");
    try {
      const recRes = await apiClient.get(`/api/recommendations/${studentId}${triggerNotifications ? "?refresh=1" : ""}`);
      setProfile(recRes.data.profile_analysis || null);

      const enrollRes = await apiClient.get(`/api/students/enrollments/${studentId}`);
      const enrolled = enrollRes.data || [];
      setEnrolledCourses(enrolled);

      const currentRecommended = recRes.data.recommended_courses || [];

      // New Course Detection Logic
      if (triggerNotifications && previousCourses.length > 0) {
        const previousCourseIds = new Set(previousCourses.map((c) => c._id || c));
        const newCourses = currentRecommended.filter((course) => !previousCourseIds.has(course._id || course));

        if (newCourses.length > 0) {
          newCourses.forEach(async (course) => {
            try {
              await apiClient.post("/api/notifications", {
                type: "new_course",
                message: `New course added: ${course.title}`,
                userId: studentId,
                meta: { courseId: course._id, link: "/student/courses" },
              });
            } catch (err) {}
          });
        }
      }

      const recommendedIds = new Set(currentRecommended.map((c) => c._id || c));
      const mergedCourses = [
        ...currentRecommended,
        ...enrolled.filter((c) => !recommendedIds.has(c._id || c)),
      ];

      setRecommendedCourses(mergedCourses);
      setPreviousCourses(currentRecommended);

      const studentRes = await apiClient.get(`/api/students/details/${studentId}`);
      setStudentDoc(studentRes.data || null);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch courses.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (studentId) fetchCourses(false);
    // eslint-disable-next-line
  }, [studentId]);

  // Loading message rotation
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [loading, loadingMessages.length]);

  // Scroll to course logic (React-way)
  useEffect(() => {
    if (location.state && location.state.courseId && !loading && recommendedCourses.length > 0) {
      const id = location.state.courseId;
      setHighlightedCourse(id);
      
      setTimeout(() => {
        if (courseRefs.current[id]) {
          courseRefs.current[id].scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);

      const timer = setTimeout(() => setHighlightedCourse(null), 2500);
      window.history.replaceState({}, document.title);
      return () => clearTimeout(timer);
    }
  }, [location.state, recommendedCourses, loading]);

  const isEnrolled = (courseId) => enrolledCourses.some((c) => (c._id || c) === courseId);

  const studentExists = !!(
    studentDoc && studentDoc.user &&
    ["rollNumber", "collegecourse", "branch", "yearOfStudy", "college", "phoneNumber", "address"]
      .every((field) => studentDoc[field] && studentDoc[field].toString().trim() !== "")
  );

  const handleEnroll = async (course) => {
    setEnrollLoading(course._id);
    try {
      await apiClient.post("/api/students/enroll", { userId: studentId, courseId: course._id });
      setEnrolledCourses((prev) => prev.some((c) => (c._id || c) === course._id) ? prev : [...prev, course]);
      removeNotificationByCourseId(course._id);
      
      if (!studentExists) setShowDetailsModal(true);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to enroll.");
    } finally {
      setEnrollLoading("");
    }
  };

  const handleUnenroll = async (course) => {
    setEnrollLoading(course._id);
    try {
      await apiClient.post("/api/students/unenroll", { userId: studentId, courseId: course._id });
      setEnrolledCourses((prev) => prev.filter((c) => (c._id || c) !== course._id));
      setRecommendedCourses((prev) => prev.some((c) => (c._id || c) === course._id) ? prev : [...prev, course]);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to unenroll.");
    } finally {
      setEnrollLoading("");
    }
  };

  const handleRefreshRecommendations = async () => {
    setRefreshing(true);
    await fetchCourses(true);
  };

  if (!studentId) return null;

  // --- PREMIUM LOADING STATE ---
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex flex-col items-center justify-center px-6 transition-colors duration-200">
        <div className="relative w-20 h-20 flex items-center justify-center mb-8">
          <div className="absolute inset-0 border-4 border-blue-100 dark:border-slate-800 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-blue-600 dark:border-blue-500 rounded-full border-t-transparent animate-spin"></div>
          <Sparkles className="text-blue-600 dark:text-blue-400 animate-pulse" size={24} />
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={loadingMessageIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="text-lg font-bold text-blue-950 dark:text-slate-100 text-center max-w-sm"
          >
            {loadingMessages[loadingMessageIndex]}
          </motion.p>
        </AnimatePresence>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">This usually takes about 10-15 seconds.</p>
      </div>
    );
  }

  // --- ERROR STATE ---
  if (error) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex flex-col items-center justify-center px-6 transition-colors duration-200">
        <div className="bg-white dark:bg-navy-850 p-8 rounded-2xl shadow-sm border border-red-100 dark:border-red-500/30 max-w-md text-center">
          <div className="w-12 h-12 bg-red-50 dark:bg-red-500/15 text-red-500 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={24} />
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Something went wrong</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{error}</p>
          <button onClick={() => window.location.reload()} className="px-6 py-2.5 bg-slate-900 dark:bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors">
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 font-sans text-slate-800 dark:text-slate-100 pb-24 relative overflow-x-hidden transition-colors duration-200">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-blue-50/80 dark:from-blue-950/30 to-transparent -z-10 pointer-events-none" />
      <div className="absolute top-[-5%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/10 blur-[120px] -z-10 pointer-events-none" />

      {/* --- Redirect Modal --- */}
      <AnimatePresence>
        {showDetailsModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 dark:bg-black/70 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="bg-white dark:bg-navy-850 border border-transparent dark:border-slate-700/60 rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-5">
                <CheckCircle size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2 text-blue-950 dark:text-slate-100">Enrollment Successful!</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                Before you begin learning, we need a few more details to complete your student profile.
              </p>
              <div className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-500/15 px-4 py-2 rounded-lg animate-pulse">
                Redirecting you... <span className="text-xl leading-none">⏳</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- Header --- */}
      <div className="pt-12 pb-10 px-6 sm:px-10 max-w-7xl mx-auto">
        <motion.div {...fadeUp(0)} className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-3">
              <Sparkles size={14} className="fill-current"/> Library
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-blue-950 dark:text-slate-100 tracking-tight leading-tight mb-2">
              Course Catalog
            </h1>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">
              Browse AI-curated courses tailored to your specific goals and skills.
            </p>
          </div>
          <button
            onClick={handleRefreshRecommendations}
            disabled={refreshing}
            className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-navy-850 border border-slate-200 dark:border-slate-700/70 text-slate-700 dark:text-slate-200 text-sm font-bold hover:bg-slate-50 dark:hover:bg-navy-800 hover:text-blue-700 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-500/40 transition-all shadow-sm disabled:opacity-50"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Updating..." : "Refresh Catalog"}
          </button>
        </motion.div>
      </div>

      <main className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8 xl:gap-12">
          
          <div className="w-full">
            {profile && (
              <motion.div {...fadeUp(0.1)} className={`sticky top-8 ${cardBaseClass} overflow-hidden`}>
                {/* Accent strip */}
                <div className="h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-400" />
                <div className="p-5">
                  <div className="flex items-center gap-2.5 mb-5">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400">
                      <Target size={15}/>
                    </div>
                    <h2 className="text-[15px] font-bold text-blue-950 dark:text-slate-100 tracking-tight">Your Profile</h2>
                  </div>
                  
                  <div className="space-y-4">
                    {Object.entries(profile).map(([key, value], idx) => {
                      if (!value || (Array.isArray(value) && value.length === 0)) return null;
                      const formattedValue = formatArray(value);
                      return (
                        <div key={idx} className="border-b border-slate-100 dark:border-slate-800 last:border-0 pb-3.5 last:pb-0">
                          <p className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                            {fieldLabels[key] || key}
                          </p>
                          {Array.isArray(formattedValue) ? (
                            <div className="flex flex-wrap gap-1.5">
                              {formattedValue.map((item, i) => (
                                <span key={i} className="px-2 py-0.5 bg-slate-50 dark:bg-navy-900 border border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 text-[12px] font-semibold rounded-md">
                                  {item}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                              {value}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* --- RIGHT CONTENT: Course List --- */}
          <div className="w-full">
            {recommendedCourses.length === 0 ? (
              <motion.div {...fadeUp(0.15)} className={`${cardBaseClass} p-12 text-center flex flex-col items-center`}>
                <BookOpen size={40} className="text-slate-300 dark:text-slate-600 mb-4"/>
                <h3 className="text-lg font-bold text-blue-950 dark:text-slate-100 mb-2">No courses available</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  We couldn't find courses perfectly matching your profile right now. Try updating your career assessment.
                </p>
              </motion.div>
            ) : (
              <div className="space-y-6">
                {recommendedCourses.map((course, idx) => {
                  const enrolled = isEnrolled(course._id);
                  const skills = formatArray(course.skillsCovered).slice(0, 4);
                  const roles = formatArray(course.idealRoles).slice(0, 3);
                  const isHighlighted = highlightedCourse === course._id;

                  return (
                    <motion.div 
                      {...fadeUp(0.1 + idx * 0.05)}
                      key={course._id || idx} 
                      ref={(el) => (courseRefs.current[course._id] = el)}
                      className={`
                        relative overflow-hidden rounded-2xl border transition-all duration-500
                        bg-white dark:bg-navy-850 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.08)] dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.75)]
                        ${isHighlighted ? "ring-2 ring-blue-500 shadow-xl -translate-y-1" : "hover:shadow-md hover:-translate-y-0.5"}
                        ${enrolled ? "border-emerald-200 dark:border-emerald-500/35" : "border-slate-200/60 dark:border-slate-800/80"}
                      `}
                    >
                      {/* Gradient accent bar */}
                      <div className={`h-[3px] w-full ${enrolled ? "bg-gradient-to-r from-emerald-400 to-teal-400" : "bg-gradient-to-r from-blue-500 to-violet-500"}`} />

                      <div className="p-5">
                        {/* Top Row: Badges & Status */}
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-900 text-slate-500 dark:text-slate-300">
                              {course.level || "Beginner"}
                            </span>
                            
                            {typeof course.match_score === "number" && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300">
                                Score: {course.match_score}
                              </span>
                            )}

                            {course.recommendation_label && (
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border
                                ${course.recommendation_label === "Highly Recommended" ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300" : 
                                  course.recommendation_label === "Recommended" ? "bg-yellow-50 border-yellow-200 text-yellow-700 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300" : 
                                  "bg-slate-50 border-slate-200 text-slate-600 dark:bg-navy-900 dark:border-slate-700 dark:text-slate-300"}
                              `}>
                                {course.recommendation_label}
                              </span>
                            )}
                          </div>

                          {enrolled && (
                            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-1 rounded-md">
                              <CheckCircle size={12} /> Enrolled
                            </div>
                          )}
                        </div>

                        {/* Title & Description */}
                        <div className="mb-3">
                          <h3 className="text-[17px] font-bold text-blue-950 dark:text-slate-100 mb-1 leading-snug">
                            {course.title}
                          </h3>
                          <p className="text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                            {course.description}
                          </p>
                        </div>

                        {/* Meta Information */}
                        <div className="space-y-3 mb-4">
                          
                          {skills.length > 0 && (
                            <div>
                              <p className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                                <Target size={11}/> Core Skills
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {skills.map((skill, i) => (
                                  <span key={i} className="px-2 py-0.5 bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 text-[11px] font-semibold rounded-md">
                                    {skill}
                                  </span>
                                ))}
                                {formatArray(course.skillsCovered).length > 4 && (
                                  <span className="px-2 py-0.5 bg-slate-50 dark:bg-navy-900 text-slate-400 text-[11px] font-bold rounded-md border border-slate-100 dark:border-slate-800">
                                    +{formatArray(course.skillsCovered).length - 4}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {roles.length > 0 && (
                            <div>
                              <p className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-1">
                                <Briefcase size={11}/> Ideal For
                              </p>
                              <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">
                                {roles.join(" · ")}
                              </p>
                            </div>
                          )}

                          {course.modules && Array.isArray(course.modules) && course.modules.length > 0 && (
                            <div className="p-3 bg-slate-50 dark:bg-navy-900 border border-slate-100 dark:border-slate-800 rounded-xl">
                              <p className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                                <BookOpen size={11} className="text-blue-500 dark:text-blue-400"/> Syllabus — {course.modules.length} Modules
                              </p>
                              <ul className="space-y-1.5">
                                {course.modules.slice(0, 3).map((mod, i) => (
                                  <li key={i} className="text-[12px] text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                                    <span className="text-blue-400 mt-px leading-none">•</span>
                                    <span className="font-medium leading-snug">{mod.title}</span>
                                    {mod.resources && mod.resources.length > 0 && (
                                      <a href={ensureAbsoluteUrl(mod.resources[0].url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors ml-0.5 flex-shrink-0">
                                        <ExternalLink size={11}/>
                                      </a>
                                    )}
                                  </li>
                                ))}
                                {course.modules.length > 3 && (
                                  <li className="text-[11px] font-bold text-slate-400 pl-3">
                                    +{course.modules.length - 3} more
                                  </li>
                                )}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Action Button */}
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                          <button
                            onClick={() => enrolled ? handleUnenroll(course) : handleEnroll(course)}
                            disabled={enrollLoading === course._id}
                            className={`px-6 py-2.5 rounded-xl text-[13px] font-bold transition-all duration-200 min-w-[120px] flex items-center justify-center gap-2
                              ${enrollLoading === course._id ? "opacity-70 cursor-wait" : ""}
                              ${enrolled 
                                ? "bg-white dark:bg-navy-800 border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-500/30" 
                                : "bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-500 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                              }
                            `}
                          >
                            {enrollLoading === course._id ? (
                              <><RefreshCw size={14} className="animate-spin"/> Processing</>
                            ) : enrolled ? (
                              "Unenroll"
                            ) : (
                              "Enroll Now"
                            )}
                          </button>
                        </div>
                      </div>

                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default StudentCourses;