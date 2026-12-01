import React, { useEffect, useState, useRef, useMemo } from "react";
import apiClient from "../../api/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, Trophy, Mail, ChevronDown, LogOut, Search, Filter, 
  X, Building2, GraduationCap, FileText, ExternalLink, CheckCircle
} from "lucide-react";
import ThemeToggle from "../../components/ThemeToggle";
import { useTheme } from "../../context/ThemeContext";

// --- Animation Helpers ---
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay },
});

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", damping: 25, stiffness: 300 } },
  exit: { opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.2 } }
};

// --- Design System Classes ---
const cardBaseClass = "bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.75)] hover:shadow-md transition-all duration-300";
const inputClass = "w-full pl-10 pr-4 py-2.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all";

// --- HR Navbar Component ---
const HRNavbar = ({ hrInfo }) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const initials = hrInfo?.company ? hrInfo.company.charAt(0).toUpperCase() : "H";

  return (
    <header className="bg-white dark:bg-navy-850 border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-40 h-16 transition-colors duration-200">
      <div className="h-full max-w-7xl mx-auto px-4 sm:px-8 flex justify-between items-center">
        
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M8 1.5L14.5 5.25V10.75L8 14.5L1.5 10.75V5.25L8 1.5Z" fill="white"/>
            </svg>
          </div>
          <span className="text-[19px] font-bold text-slate-900 dark:text-slate-100 tracking-tight hidden sm:block">
            Proedx<span className="text-blue-600 dark:text-blue-500">.</span> HR
          </span>
        </div>

        {/* Right: Theme Toggle & Profile Dropdown */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

        <div className="relative" ref={profileRef}>
          <button
            className="flex items-center gap-3 p-1 pr-2 rounded-full hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors border border-transparent hover:border-slate-200/60 dark:hover:border-slate-700/60 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            onClick={() => setShowProfileMenu((v) => !v)}
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-navy-800 dark:to-navy-750 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-sm shadow-sm">
              {initials}
            </div>
            <div className="text-left hidden sm:block">
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-tight">
                {hrInfo?.company || "Company"}
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                {hrInfo?.designation || "HR Partner"}
              </div>
            </div>
            <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
          </button>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 mt-2 w-64 bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:shadow-[0_18px_40px_-10px_rgba(2,6,23,0.85)] overflow-hidden z-50 p-2"
              >
                <div className="px-4 py-3 mb-2 bg-slate-50/50 dark:bg-navy-900/70 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">
                    {hrInfo?.company || "Company"}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 truncate">
                    {hrInfo?.designation || "HR"}
                  </div>
                  <div className="flex flex-col gap-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    {hrInfo?.phoneNumber && <span>{hrInfo.phoneNumber}</span>}
                    {hrInfo?.address && <span className="truncate">{hrInfo.address}</span>}
                  </div>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
                  >
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </div>
      </div>
    </header>
  );
};

// --- Main Dashboard Component ---
const Dashboard = () => {
  const { isDark } = useTheme();
  const [students, setStudents] = useState([]);
  const [invitedStudents, setInvitedStudents] = useState([]);
  const [hrInfo, setHrInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardDomain, setLeaderboardDomain] = useState("");
  const [leaderboardSkills, setLeaderboardSkills] = useState("");

  const [filteredStudents, setFilteredStudents] = useState([]);
  const [studentDetails, setStudentDetails] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  const [filterDomain, setFilterDomain] = useState("");
  const [filterSkills, setFilterSkills] = useState("");
  
  const [processingId, setProcessingId] = useState(null); // Track which invite is sending

  const user = JSON.parse(localStorage.getItem("user"));
  const [reports, setReports] = useState([]);

  const fetchReports = async () => {
    try {
      const res = await apiClient.get(`/api/aiInterview/all-reports`);
      setReports(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch reports", err);
    }
  };

  const calculateAverageProgress = (courseProgressMap, courses) => {
    if (!courses || courses.length === 0) return 0;
    let totalProgress = 0, coursesWithProgress = 0;
    courses.forEach((course) => {
      const progress = courseProgressMap[course._id];
      if (typeof progress === "number") {
        totalProgress += progress;
        coursesWithProgress++;
      }
    });
    return coursesWithProgress === 0 ? 0 : Math.round(totalProgress / coursesWithProgress);
  };

  const fetchStudents = async () => {
    try {
      const res = await apiClient.get("/api/hr/students");
      const studentsData = Array.isArray(res.data?.students) ? res.data.students : [];

      const studentsWithDetailedProgress = await Promise.all(
        studentsData.map(async (student) => {
          try {
            const detailRes = await apiClient.get(`/api/hr/student-details/${student._id}`);
            const { student: detailedStudent, courseProgressMap } = detailRes.data || {};
            const calculatedProgress = calculateAverageProgress(courseProgressMap, detailedStudent.course);

            return {
              ...student,
              calculatedProgress,
              courseProgressMap: courseProgressMap,
              detailedCourses: detailedStudent.course,
            };
          } catch (detailErr) {
            return { ...student, calculatedProgress: 0, courseProgressMap: {}, detailedCourses: [] };
          }
        })
      );
      setStudents(studentsWithDetailedProgress);
    } catch (err) {
      toast.error("Failed to fetch student data.");
    }
  };

  const fetchInvitedStudents = async () => {
    try {
      const res = await apiClient.get("/api/hr/invited");
      setInvitedStudents(Array.isArray(res.data?.students) ? res.data.students : []);
    } catch (err) {
      toast.error("Failed to fetch invited students list.");
    }
  };

  const fetchHRDetails = async () => {
    try {
      const res = await apiClient.get(`/api/hr/${user._id}/details`);
      setHrInfo(res.data?.hr || null);
    } catch (err) {
      toast.error("Failed to fetch HR profile details.");
    }
  };

  useEffect(() => {
    const initializeDashboard = async () => {
      setLoading(true);
      await Promise.allSettled([fetchStudents(), fetchInvitedStudents(), fetchHRDetails(), fetchReports()]);
      setLoading(false);
    };
    initializeDashboard();
  }, []);

  useEffect(() => {
    let filtered = [...students];
    if (filterDomain.trim()) {
      filtered = filtered.filter((s) => s.domain?.toLowerCase() === filterDomain.toLowerCase());
    }
    if (filterSkills.trim()) {
      filtered = filtered.filter((s) =>
        s.skills?.some((skill) => skill.toLowerCase().includes(filterSkills.toLowerCase()))
      );
    }
    setFilteredStudents(filtered);
  }, [filterDomain, filterSkills, students]);

  const handleConfirmHire = async (student) => {
    if (!hrInfo || !hrInfo._id || !hrInfo.company) {
      return toast.error("HR profile not found. Please re-login.");
    }
    setProcessingId(student._id);
    try {
      const res = await apiClient.post("/api/hr/send-invite", {
        studentId: student._id,
        companyName: hrInfo.company,
        hrId: hrInfo._id,
      });

      if (res.data.success) {
        toast.success("Invitation sent successfully!");
        fetchInvitedStudents();
      } else {
        toast.error(res.data.message || "Failed to send invitation.");
      }
    } catch (err) {
      toast.error("Error sending invite. Please try again later.");
    } finally {
      setProcessingId(null);
    }
  };

  const leaderboard = useMemo(() => {
    return [...students]
      .filter((s) => s.calculatedProgress !== undefined)
      .sort((a, b) => (b.calculatedProgress || 0) - (a.calculatedProgress || 0))
      .slice(0, 3);
  }, [students]);

  const getAvatar = (name) => (name ? name.charAt(0).toUpperCase() : "S");

  const handleStudentClick = async (studentId) => {
    try {
      const studentData = students.find((s) => s._id === studentId);
      if (studentData) {
        setStudentDetails({
          student: { ...studentData, course: studentData.detailedCourses },
          courseProgressMap: studentData.courseProgressMap,
        });
      } else {
        const res = await apiClient.get(`/api/hr/student-details/${studentId}`);
        setStudentDetails(res.data);
      }
      
      const repRes = await apiClient.get("/api/aiInterview/all-reports");
      const allReports = Array.isArray(repRes.data) ? repRes.data : [];
      setReports(allReports.map((r) => ({ student: String(r.student), course: String(r.course) })));
      
      setShowModal(true);
    } catch (err) {
      toast.error("Failed to fetch student details.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex flex-col items-center justify-center transition-colors duration-200">
        <div className="w-10 h-10 border-2 border-slate-300 dark:border-slate-800 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading candidate data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 font-sans text-slate-900 dark:text-slate-100 pb-20 transition-colors duration-200">
      <Toaster
        position="top-center"
        toastOptions={{
          style: isDark
            ? { background: "#0F1629", color: "#F1F5F9", border: "1px solid rgba(148,163,184,0.2)" }
            : undefined,
        }}
      />
      <HRNavbar hrInfo={hrInfo} />
      
      <main className="max-w-7xl mx-auto py-10 px-6 sm:px-10">
        
        {/* --- Header & Stats Grid --- */}
        <motion.div {...fadeUp(0)} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          
          {/* Total Students */}
          <div className={`${cardBaseClass} p-6 flex items-center gap-5`}>
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
              <Users size={24} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Candidates</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100 leading-none">{students.length}</h3>
            </div>
          </div>

          {/* Leaderboard Card */}
          <div 
            onClick={() => setShowLeaderboard(true)}
            className={`${cardBaseClass} p-6 cursor-pointer group flex gap-5`}
          >
            <div className="w-14 h-14 rounded-2xl bg-yellow-50 dark:bg-amber-500/15 flex items-center justify-center text-yellow-600 dark:text-amber-400 flex-shrink-0 group-hover:scale-105 transition-transform">
              <Trophy size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-2">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Top Performers</p>
              </div>
              <div className="space-y-1.5">
                {leaderboard.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 italic">No data yet</p>
                ) : (
                  leaderboard.map((s, i) => (
                    <div key={s._id} className="flex items-center justify-between text-sm">
                      <span className="font-bold text-slate-700 dark:text-slate-200 truncate mr-2">
                        <span className="text-slate-400 mr-1">{i + 1}.</span> {s.user?.name || "N/A"}
                      </span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">{s.calculatedProgress || 0}%</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Invited Students */}
          <div className={`${cardBaseClass} p-6 flex items-center gap-5`}>
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
              <Mail size={24} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Invited Candidates</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100 leading-none">{invitedStudents.length}</h3>
            </div>
          </div>

        </motion.div>

        {/* --- Controls / Filters --- */}
        <motion.div {...fadeUp(0.1)} className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={filterDomain}
              onChange={(e) => setFilterDomain(e.target.value)}
              className={`${inputClass} pl-10 appearance-none`}
            >
              <option value="">All Domains</option>
              <option value="Technology and Innovation">Technology and Innovation</option>
              <option value="Healthcare and Wellness">Healthcare and Wellness</option>
              <option value="Business and Finance">Business and Finance</option>
              <option value="Arts and Creativity">Arts and Creativity</option>
              <option value="Education and Social Services">Education and Social Services</option>
            </select>
            <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
          
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by skills (e.g. React, Python)"
              value={filterSkills}
              onChange={(e) => setFilterSkills(e.target.value)}
              className={`${inputClass} pl-10`}
            />
          </div>
        </motion.div>

        {/* --- Student Grid --- */}
        <motion.div {...fadeUp(0.15)}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Candidate Directory</h2>
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-navy-800 px-3 py-1 rounded-full">{filteredStudents.length} Results</span>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-16 text-center shadow-sm">
              <Users size={40} className="text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">No candidates found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Try adjusting your filters to broaden your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredStudents.map((student) => {
                const progress = student.calculatedProgress || 0;
                
                return (
                  <div key={student._id} className={`${cardBaseClass} p-6 flex flex-col items-center text-center relative overflow-hidden group`}>
                    
                    {/* Top Accent Line */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4 shadow-sm border-2 border-white dark:border-navy-850 ring-2 ring-slate-100 dark:ring-slate-800">
                      {getAvatar(student.user?.name)}
                    </div>
                    
                    <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 leading-tight mb-1 truncate w-full">
                      {student.user?.name || "N/A"}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4 truncate w-full">
                      {student.user?.email || "N/A"}
                    </p>

                    <div className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-100 dark:border-slate-800 rounded-xl p-3 mb-5 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-400 uppercase tracking-wider">College</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[120px]" title={student.college}>{student.college || "N/A"}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-400 uppercase tracking-wider">Roll No</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{student.rollNumber || "N/A"}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs border-t border-slate-200/60 dark:border-slate-800 pt-2 mt-2">
                        <span className="font-bold text-slate-400 uppercase tracking-wider">Progress</span>
                        <span className="font-bold text-blue-600 dark:text-blue-400">{progress}%</span>
                      </div>
                      {/* Progress Bar */}
                      <div className="w-full bg-slate-200 dark:bg-navy-800 rounded-full h-1.5 mt-1 overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                      </div>
                    </div>

                    <div className="w-full space-y-2 mt-auto">
                      <button
                        className="w-full py-2.5 bg-white dark:bg-navy-800 border-2 border-slate-100 dark:border-slate-700/70 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl hover:border-blue-200 dark:hover:border-blue-500/50 hover:text-blue-700 dark:hover:text-blue-400 transition-colors shadow-sm"
                        onClick={() => handleStudentClick(student._id)}
                      >
                        View Profile
                      </button>
                      <button
                        className={`w-full py-2.5 text-white text-sm font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2
                          ${processingId === student._id ? "bg-blue-400 cursor-wait" : "bg-blue-600 hover:bg-blue-700 hover:shadow hover:-translate-y-0.5"}
                        `}
                        disabled={processingId === student._id}
                        onClick={() => handleConfirmHire(student)}
                      >
                        {processingId === student._id ? (
                          <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/> Sending...</>
                        ) : (
                          <><Mail size={14}/> Send Invitation</>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </main>

      {/* --- Leaderboard Modal --- */}
      <AnimatePresence>
        {showLeaderboard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowLeaderboard(false)} className="absolute inset-0 bg-slate-900/40 dark:bg-black/65 backdrop-blur-sm" />
            <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="bg-white dark:bg-navy-850 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/60 w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[85vh]">
              
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-navy-900/70 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-100 dark:bg-amber-500/15 text-yellow-600 dark:text-amber-400 rounded-lg"><Trophy size={20}/></div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Leaderboard</h2>
                </div>
                <button onClick={() => setShowLeaderboard(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"><X size={20} /></button>
              </div>

              <div className="p-6 bg-white dark:bg-navy-850 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <select value={leaderboardDomain} onChange={(e) => setLeaderboardDomain(e.target.value)} className={`${inputClass} appearance-none`}>
                    <option value="">All Domains</option>
                    <option value="Technology and Innovation">Technology and Innovation</option>
                    <option value="Healthcare and Wellness">Healthcare and Wellness</option>
                    <option value="Business and Finance">Business and Finance</option>
                    <option value="Arts and Creativity">Arts and Creativity</option>
                    <option value="Education and Social Services">Education and Social Services</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" placeholder="Filter by skills" value={leaderboardSkills} onChange={(e) => setLeaderboardSkills(e.target.value)} className={`${inputClass} pl-10`} />
                </div>
              </div>

              <div className="p-6 overflow-y-auto scrollbar-thin flex-1">
                <div className="space-y-3">
                  {[...students]
                    .filter((s) => s.calculatedProgress !== undefined)
                    .filter((s) => leaderboardDomain ? s.domain?.toLowerCase() === leaderboardDomain.toLowerCase() : true)
                    .filter((s) => leaderboardSkills ? s.skills?.some((skill) => skill.toLowerCase().includes(leaderboardSkills.toLowerCase())) : true)
                    .sort((a, b) => (b.calculatedProgress || 0) - (a.calculatedProgress || 0))
                    .map((s, idx) => (
                      <div key={s._id || idx} onClick={() => handleStudentClick(s._id)} className="flex items-center justify-between p-4 bg-white dark:bg-navy-900/80 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-sm cursor-pointer transition-all group">
                        <div className="flex items-center gap-4">
                          <span className={`text-lg font-black w-8 text-center
                            ${idx === 0 ? "text-yellow-500" : idx === 1 ? "text-slate-400" : idx === 2 ? "text-orange-400" : "text-slate-300 dark:text-slate-600"}
                          `}>
                            #{idx + 1}
                          </span>
                          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold shadow-sm group-hover:bg-blue-50 dark:group-hover:bg-blue-500/15 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {getAvatar(s.user?.name)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">{s.user?.name || "N/A"}</p>
                            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{s.college || "N/A"}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-blue-600 dark:text-blue-400">{s.calculatedProgress || 0}%</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completion</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- Student Details Modal --- */}
      <AnimatePresence>
        {showModal && studentDetails && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-slate-900/40 dark:bg-black/65 backdrop-blur-sm" />
            <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="bg-white dark:bg-navy-850 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/60 w-full max-w-3xl relative z-10 flex flex-col max-h-[90vh] overflow-hidden">
              
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-navy-900/70 flex items-start justify-between flex-shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white text-2xl font-bold shadow-sm border border-blue-200 dark:border-blue-500/40">
                    {getAvatar(studentDetails.student.user?.name)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-none mb-1.5">{studentDetails.student.user?.name}</h2>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300">Candidate Profile</span>
                  </div>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"><X size={20} /></button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto scrollbar-thin">
                
                {/* Meta Info Grid */}
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Academic Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                  <div className="bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><Building2 size={12}/> Institution</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{studentDetails.student.college}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><GraduationCap size={12}/> Degree</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{studentDetails.student.collegecourse} • {studentDetails.student.branch}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 sm:col-span-2">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><FileText size={12}/> Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.isArray(studentDetails.student.skills) && studentDetails.student.skills.length > 0 
                        ? studentDetails.student.skills.map((skill, i) => <span key={i} className="px-2.5 py-1 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg">{skill}</span>)
                        : <span className="text-sm text-slate-500 dark:text-slate-400 italic">No skills listed</span>}
                    </div>
                  </div>
                </div>

                {/* Course Progress List */}
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Course Completion</h3>
                <div className="space-y-4">
                  {studentDetails.student.course.length > 0 ? (
                    studentDetails.student.course.map((course) => {
                      const progress = Math.min(Math.max(studentDetails.courseProgressMap[course._id] || 0, 0), 100);
                      const studentUserId = String(studentDetails.student.user?._id || studentDetails.student.user);
                      const hasReport = progress === 100 && reports.some((r) => r.student === studentUserId && r.course === String(course._id));

                      return (
                        <div key={course._id} className="bg-white dark:bg-navy-900/80 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                            <div>
                              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base leading-snug mb-1">{course.title}</h4>
                              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-2">{course.description}</p>
                            </div>
                            {hasReport && (
                              <button
                                className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-lg hover:bg-blue-100 dark:hover:bg-blue-500/25 transition-colors border border-blue-200/60 dark:border-blue-500/30"
                                onClick={() => window.open(`/ai-interview-analysis/${course._id}?view=hr`, "_blank")}
                              >
                                View AI Report <ExternalLink size={12}/>
                              </button>
                            )}
                          </div>

                          <div>
                            <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                              <span className="text-slate-500 dark:text-slate-400">Progress</span>
                              <span className={progress === 100 ? "text-emerald-600 dark:text-emerald-400 flex items-center gap-1" : "text-blue-600 dark:text-blue-400"}>
                                {progress === 100 && <CheckCircle size={12}/>} {progress}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-navy-800 rounded-full h-2 overflow-hidden">
                              <div className={`h-full rounded-full transition-all duration-500 ${progress === 100 ? "bg-emerald-500" : "bg-blue-500"}`} style={{ width: `${progress}%` }} />
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="bg-slate-50 dark:bg-navy-900 border border-slate-100 dark:border-slate-800 rounded-xl p-6 text-center">
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">No courses enrolled yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Dashboard;