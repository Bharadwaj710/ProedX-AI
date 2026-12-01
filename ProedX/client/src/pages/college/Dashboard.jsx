import React, { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Users, Settings, LogOut, Download, Filter, Search, Menu, 
  X, FileText, GraduationCap, Mail, Trophy, BookOpen, Briefcase, User, Building2, ChevronDown, CheckCircle, Activity
} from "lucide-react";
import axios from "axios";
import apiClient from "../../api/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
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
const inputClass = "w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all";

// --- College Navbar Component ---
const CollegeNavbar = ({ collegeInfo, exportToCSV }) => {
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

  const initials = collegeInfo?.name ? collegeInfo.name.charAt(0).toUpperCase() : "C";

  return (
    <header className="bg-white dark:bg-navy-850 border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-40 h-16 transition-colors duration-200">
      <div className="h-full max-w-[1400px] mx-auto px-4 sm:px-8 flex justify-between items-center relative">
        
        {/* Logo */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path d="M8 1.5L14.5 5.25V10.75L8 14.5L1.5 10.75V5.25L8 1.5Z" fill="white"/>
              </svg>
            </div>
            <span className="text-[19px] font-bold text-slate-900 dark:text-slate-100 tracking-tight hidden sm:block">
              Proedx<span className="text-blue-600 dark:text-blue-500">.</span>
            </span>
          </div>
        </div>

        {/* Center Badge (Perfectly Centered) */}
        <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 items-center justify-center">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-50 dark:bg-navy-900 border border-slate-200/80 dark:border-slate-700/60 text-[13px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest shadow-sm">
            College Workspace
          </span>
        </div>

        {/* Actions & Profile Dropdown */}
        <div className="flex items-center gap-3 sm:gap-4" ref={profileRef}>
          <ThemeToggle />

          <button
            onClick={exportToCSV}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-lg hover:bg-slate-50 dark:hover:bg-navy-750 transition-colors shadow-sm"
          >
            <Download size={14} /> Export CSV
          </button>

          <button
            className="flex items-center gap-3 p-1 pr-2 rounded-full hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors border border-transparent hover:border-slate-200/60 dark:hover:border-slate-700/60 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            onClick={() => setShowProfileMenu((v) => !v)}
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-600 to-violet-800 flex items-center justify-center text-white font-bold text-sm shadow-sm border-2 border-white dark:border-navy-850 ring-2 ring-slate-100 dark:ring-slate-800">
              {initials}
            </div>
            <div className="text-left hidden sm:block">
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-tight max-w-[120px] truncate">
                {collegeInfo?.name || "College Admin"}
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight truncate max-w-[120px]">
                {collegeInfo?.email || "Admin"}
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
                className="absolute right-4 sm:right-8 top-14 mt-2 w-64 bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:shadow-[0_18px_40px_-10px_rgba(2,6,23,0.85)] overflow-hidden z-50 p-2"
              >
                <div className="px-4 py-3 mb-2 bg-slate-50/50 dark:bg-navy-900/70 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">
                    {collegeInfo?.name || "College Admin"}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 truncate">
                    {collegeInfo?.email || "admin@college.edu"}
                  </div>
                  <div className="flex flex-col gap-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    {collegeInfo?.phoneNumber && <span>{collegeInfo.phoneNumber}</span>}
                    {collegeInfo?.address && <span className="truncate">{collegeInfo.address}</span>}
                  </div>
                </div>
                
                {/* Mobile Export Button inside dropdown */}
               {/* Actions inside the AnimatePresence dropdown */}
<div className="space-y-1">
  <button
    onClick={() => window.location.href = `/college-settings`} // Or use navigate('/college-settings') if you pass navigate down as a prop
    className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white rounded-xl transition-colors"
  >
    <Settings size={14} className="text-slate-400" /> Account Settings
  </button>
  
  {/* Mobile Export Button inside dropdown */}
  <div className="sm:hidden mb-1">
    <button onClick={exportToCSV} className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white rounded-xl transition-colors">
      <Download size={14} className="text-slate-400" /> Export CSV Data
    </button>
  </div>

  <div className="border-t border-slate-100 dark:border-slate-800 pt-1 mt-1">
    <button
      onClick={handleLogout}
      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
    >
      <LogOut size={14} /> Sign out
    </button>
  </div>
</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

const CollegeDashboard = () => {
  const { isDark } = useTheme();
  const { slug } = useParams();
  const [selectedDomain, setSelectedDomain] = useState("all");
  const [selectedSkill, setSelectedSkill] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [studentsData, setStudentsData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [hiredOpen, setHiredOpen] = useState(false);
  
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetailsModalOpen, setStudentDetailsModalOpen] = useState(false);
  const [studentProgressModalOpen, setStudentProgressModalOpen] = useState(false);
  
  const [studentProgress, setStudentProgress] = useState([]);
  const [allCoursesProgress, setAllCoursesProgress] = useState({});
  const [availableDomains, setAvailableDomains] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);
  
  const [reports, setReports] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));
  const collegeSlug = user?.collegeSlug || slug;

  const calculateAverageProgress = (courseProgressMap, courses) => {
    if (!courses || courses.length === 0) return 0;
    let totalProgress = 0;
    let coursesWithProgress = 0;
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
      const res = await apiClient.get(`/api/college/students/${collegeSlug}`);
      const studentsDataRaw = Array.isArray(res.data?.students) ? res.data.students : [];

      const studentsWithDetailedProgress = await Promise.all(
        studentsDataRaw.map(async (student) => {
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
      setStudentsData(studentsWithDetailedProgress);
    } catch (err) {
      toast.error("Failed to fetch student data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (collegeSlug) fetchStudents();
    // eslint-disable-next-line
  }, [collegeSlug]);

  useEffect(() => {
    const fetchAllStudentsProgress = async () => {
      const progressMap = {};
      studentsData.forEach(student => {
        progressMap[student._id || student.id] = student.calculatedProgress || 0;
      });
      setAllCoursesProgress(progressMap);
    };
    if (studentsData.length > 0) fetchAllStudentsProgress();
  }, [studentsData]);

  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const res = await apiClient.get("/api/assessments/filters");
        setAvailableDomains(res.data.domains || []);
        setAvailableSkills(res.data.skills || []);
      } catch (err) {}
    };
    const fetchReports = async () => {
      try {
        const res = await apiClient.get(`/api/aiInterview/all-reports`);
        setReports(Array.isArray(res.data) ? res.data : []);
      } catch (err) {}
    };
    fetchFilterOptions();
    fetchReports();
  }, []);

  const hiredStudents = studentsData.filter((student) => student.hired && student.company);

  const filteredStudents = useMemo(() => {
    return studentsData.filter((student) => {
      const matchesDomain = selectedDomain === "all" || student.domain === selectedDomain;
      const matchesSkill = selectedSkill === "all" || (student.skills && student.skills.includes(selectedSkill));
      const matchesSearch = 
        (student.name?.toLowerCase() || student.user?.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (student.email?.toLowerCase() || student.user?.email?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (student.coursePath?.toLowerCase() || "").includes(searchTerm.toLowerCase());
      return matchesDomain && matchesSkill && matchesSearch;
    });
  }, [selectedDomain, selectedSkill, searchTerm, studentsData]);

  const [selectedCourse, setSelectedCourse] = useState("all");
  const allCourses = useMemo(() => {
    const courses = new Set();
    studentsData.forEach((s) => { if (s.coursePath) courses.add(s.coursePath); });
    return Array.from(courses);
  }, [studentsData]);

  const leaderboardStudents = useMemo(() => {
    let filtered = studentsData;
    if (selectedCourse !== "all") {
      filtered = studentsData.filter((s) => s.coursePath === selectedCourse);
    }
    return [...filtered].sort((a, b) => (b.calculatedProgress || 0) - (a.calculatedProgress || 0));
  }, [studentsData, selectedCourse]);
  
  const topThree = leaderboardStudents.slice(0, 3);

  const exportToCSV = () => {
    const headers = ["Name", "Email", "Course Path", "Progress (%)", "Domain", "Level"];
    const csvData = filteredStudents.map((student) => [
      student.name || student.user?.name || "N/A",
      student.email || student.user?.email || "N/A",
      student.coursePath || "N/A",
      student.calculatedProgress || 0,
      student.domain || "N/A",
      student.level || "N/A",
    ]);
    const csvContent = [headers, ...csvData].map((row) => row.map((field) => `"${field}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("hidden", "");
    a.setAttribute("href", url);
    a.setAttribute("download", `${slug || 'college'}_students_report.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const getAvatar = (name) => (name ? name.charAt(0).toUpperCase() : "S");

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex flex-col items-center justify-center transition-colors duration-200">
        <div className="w-10 h-10 border-2 border-slate-300 dark:border-slate-800 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading student data...</p>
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
      <CollegeNavbar collegeInfo={user} exportToCSV={exportToCSV} />
      
      <main className="max-w-[1400px] mx-auto py-10 px-4 sm:px-8">
        
        {/* --- Header & Stats Grid --- */}
        <motion.div {...fadeUp(0)} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          {/* Total Students */}
          <div className={`${cardBaseClass} p-6 flex items-center gap-5`}>
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
              <Users size={24} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Students</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100 leading-none">{studentsData.length}</h3>
            </div>
          </div>

          {/* Leaderboard Card */}
          <div 
            onClick={() => setLeaderboardOpen(true)}
            className={`${cardBaseClass} p-6 cursor-pointer group flex gap-5`}
          >
            <div className="w-14 h-14 rounded-2xl bg-yellow-50 dark:bg-amber-500/15 flex items-center justify-center text-yellow-600 dark:text-amber-400 flex-shrink-0 group-hover:scale-105 transition-transform">
              <Trophy size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-2">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Leaderboard</p>
              </div>
              <div className="space-y-1.5">
                {topThree.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 italic">No data yet</p>
                ) : (
                  topThree.map((s, i) => (
                    <div key={s._id} className="flex items-center justify-between text-sm">
                      <span className="font-bold text-slate-700 dark:text-slate-200 truncate mr-2">
                        <span className="text-slate-400 mr-1">#{i + 1}</span> {s.user?.name || s.name || "N/A"}
                      </span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">{s.calculatedProgress || 0}%</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Hired Students */}
          <div 
            onClick={() => setHiredOpen(true)}
            className={`${cardBaseClass} p-6 cursor-pointer group flex items-center gap-5`}
          >
            <div className="w-14 h-14 rounded-2xl bg-purple-50 dark:bg-purple-500/15 flex items-center justify-center text-purple-600 dark:text-purple-400 flex-shrink-0 group-hover:scale-105 transition-transform">
              <Briefcase size={24} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Hired Students</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100 leading-none">{hiredStudents.length}</h3>
            </div>
          </div>

        </motion.div>

        {/* --- Controls / Filters --- */}
        <motion.div {...fadeUp(0.1)} className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center gap-4 mb-8">
          <div className="relative w-full md:w-1/3">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={inputClass}
            />
          </div>
          
          <div className="flex-1 flex flex-col sm:flex-row gap-4 w-full">
            <div className="relative flex-1">
              <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <select value={selectedDomain} onChange={(e) => setSelectedDomain(e.target.value)} className={`${inputClass} appearance-none`}>
                <option value="all">All Domains</option>
                {availableDomains.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative flex-1">
              <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <select value={selectedSkill} onChange={(e) => setSelectedSkill(e.target.value)} className={`${inputClass} appearance-none`}>
                <option value="all">All Skills</option>
                {availableSkills.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-end px-2 min-w-[120px]">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {filteredStudents.length} Results
            </span>
          </div>
        </motion.div>

        {/* --- Student Grid --- */}
        <motion.div {...fadeUp(0.15)}>
          {filteredStudents.length === 0 ? (
            <div className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-16 text-center shadow-sm">
              <Users size={40} className="text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">No students found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Adjust your search or filters to see results.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              {filteredStudents.map((student) => {
                const progress = student.calculatedProgress || 0;
                
                return (
                  <div key={student._id} className={`${cardBaseClass} p-6 flex flex-col items-center text-center relative overflow-hidden group`}>
                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4 shadow-sm border-2 border-white dark:border-navy-850 ring-2 ring-slate-100 dark:ring-slate-800">
                      {getAvatar(student.user?.name || student.name)}
                    </div>
                    
                    <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 leading-tight mb-1 truncate w-full">
                      {student.user?.name || student.name || "N/A"}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4 truncate w-full">
                      {student.user?.email || student.email || "N/A"}
                    </p>

                    {/* Compact layout fixing the text overlap */}
                    <div className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 mb-5 space-y-3">
                      <div className="flex items-center justify-between text-xs gap-3">
                        <span className="font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">Roll No</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate text-right">{student.rollNumber || "N/A"}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs gap-3">
                        <span className="font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">Course</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate text-right" title={student.collegecourse || "N/A"}>
                          {student.collegecourse || "N/A"}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs border-t border-slate-200/60 dark:border-slate-800 pt-3 mt-1 gap-3">
                        <span className="font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">Progress</span>
                        <span className="font-bold text-blue-600 dark:text-blue-400">{progress}%</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-navy-800 rounded-full h-1.5 overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                      </div>
                    </div>

                    <div className="w-full space-y-2 mt-auto">
                      <button
                        className="w-full py-2.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-navy-750 hover:text-blue-700 dark:hover:text-blue-400 transition-colors shadow-sm"
                        onClick={() => {
                          setSelectedStudent(student);
                          setStudentDetailsModalOpen(true);
                        }}
                      >
                        View Details
                      </button>
                      <button
                        className="w-full py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all shadow-sm hover:shadow hover:-translate-y-0.5"
                        onClick={async (e) => {
                          e.stopPropagation();
                          setSelectedStudent(student);
                          setStudentProgressModalOpen(true);
                          
                          if (student.detailedCourses && student.detailedCourses.length > 0) {
                            const progressArr = student.detailedCourses.map(c => {
                              const totalLessons = c.weeks?.reduce((acc, w) => acc + (w.modules?.reduce((a, m) => a + (m.lessons?.length || 0), 0) || 0), 0) || 0;
                              const percent = student.courseProgressMap[c._id] || 0;
                              return {
                                courseName: c.title || c.name || c._id,
                                percent: Math.min(Math.max(percent, 0), 100),
                                totalLessons
                              };
                            });
                            setStudentProgress(progressArr);
                          } else {
                            setStudentProgress([]);
                          }
                        }}
                      >
                        View Progress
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
        {leaderboardOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLeaderboardOpen(false)} className="absolute inset-0 bg-slate-900/40 dark:bg-black/65 backdrop-blur-sm" />
            <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="bg-white dark:bg-navy-850 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/60 w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[85vh]">
              
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-navy-900/70 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-100 dark:bg-amber-500/15 text-yellow-600 dark:text-amber-400 rounded-lg"><Trophy size={20}/></div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">College Leaderboard</h2>
                </div>
                <button onClick={() => setLeaderboardOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"><X size={20} /></button>
              </div>

              <div className="p-6 bg-white dark:bg-navy-850 border-b border-slate-100 dark:border-slate-800">
                <div className="relative w-full">
                  <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className={`${inputClass} appearance-none`}>
                    <option value="all">All Courses</option>
                    {allCourses.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>

              <div className="p-6 overflow-y-auto scrollbar-thin flex-1">
                <div className="space-y-3">
                  {leaderboardStudents.map((s, idx) => (
                    <div key={s._id || idx} className="flex items-center justify-between p-4 bg-white dark:bg-navy-900/80 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-sm transition-all">
                      <div className="flex items-center gap-4">
                        <span className={`text-lg font-black w-8 text-center ${idx === 0 ? "text-yellow-500" : idx === 1 ? "text-slate-400" : idx === 2 ? "text-orange-400" : "text-slate-300 dark:text-slate-600"}`}>
                          #{idx + 1}
                        </span>
                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold shadow-sm">
                          {getAvatar(s.user?.name || s.name)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100">{s.user?.name || s.name || "N/A"}</p>
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{s.collegecourse || "N/A"}</p>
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

      {/* --- Hired Students Modal --- */}
      <AnimatePresence>
        {hiredOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setHiredOpen(false)} className="absolute inset-0 bg-slate-900/40 dark:bg-black/65 backdrop-blur-sm" />
            <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="bg-white dark:bg-navy-850 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/60 w-full max-w-lg relative z-10 overflow-hidden flex flex-col max-h-[85vh]">
              
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-navy-900/70 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400 rounded-lg"><Briefcase size={20}/></div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Hired Students</h2>
                </div>
                <button onClick={() => setHiredOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"><X size={20} /></button>
              </div>

              <div className="p-6 overflow-y-auto scrollbar-thin">
                {hiredStudents.length > 0 ? (
                  <div className="space-y-3">
                    {hiredStudents.map((student, idx) => (
                      <div key={student._id || idx} className="flex items-center justify-between p-4 bg-white dark:bg-navy-900/80 border border-slate-200 dark:border-slate-800 rounded-xl">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100">{student.user?.name || student.name}</p>
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{student.user?.email || student.email}</p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 rounded-lg text-xs font-bold">
                          <Building2 size={12}/> {student.company}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <Briefcase size={32} className="text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">No students from your institution have been hired yet.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- Student Details Modal --- */}
      <AnimatePresence>
        {studentDetailsModalOpen && selectedStudent && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setStudentDetailsModalOpen(false)} className="absolute inset-0 bg-slate-900/40 dark:bg-black/65 backdrop-blur-sm" />
            <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="bg-white dark:bg-navy-850 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/60 w-full max-w-3xl relative z-10 flex flex-col max-h-[90vh] overflow-hidden">
              
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-navy-900/70 flex items-start justify-between flex-shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white text-2xl font-bold shadow-sm border border-blue-200 dark:border-blue-500/40">
                    {getAvatar(selectedStudent.user?.name || selectedStudent.name)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-none mb-1.5">{selectedStudent.user?.name || selectedStudent.name}</h2>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest bg-slate-200 dark:bg-navy-800 text-slate-600 dark:text-slate-300">Student Profile</span>
                  </div>
                </div>
                <button onClick={() => setStudentDetailsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"><X size={20} /></button>
              </div>

              <div className="p-6 overflow-y-auto scrollbar-thin">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Academic Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                  <div className="bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><Mail size={12}/> Email</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{selectedStudent.user?.email || selectedStudent.email}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><User size={12}/> Roll Number</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{selectedStudent.rollNumber || "N/A"}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><GraduationCap size={12}/> Degree & Branch</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{selectedStudent.collegecourse || "N/A"} • {selectedStudent.branch || "N/A"}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><Activity size={12}/> Domain</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{selectedStudent.domain || "N/A"}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 sm:col-span-2">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><FileText size={12}/> Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.isArray(selectedStudent.skills) && selectedStudent.skills.length > 0 
                        ? selectedStudent.skills.map((skill, i) => <span key={i} className="px-2.5 py-1 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg">{skill}</span>)
                        : <span className="text-sm text-slate-500 dark:text-slate-400 italic">No skills listed</span>}
                    </div>
                  </div>
                </div>

                {selectedStudent.hired?.isHired && (
                  <div className="mb-6 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-5 flex items-center gap-4">
                    <div className="w-10 h-10 bg-white dark:bg-navy-800 rounded-full flex items-center justify-center shadow-sm text-emerald-600 dark:text-emerald-400">
                      <Briefcase size={20}/>
                    </div>
                    <div>
                      <h4 className="font-bold text-emerald-900 dark:text-emerald-200 text-sm">Hired by {selectedStudent.hired.companyName}</h4>
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300 mt-0.5">
                        Date: {new Date(selectedStudent.hired.hiredDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- Student Progress Modal --- */}
      <AnimatePresence>
        {studentProgressModalOpen && selectedStudent && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setStudentProgressModalOpen(false)} className="absolute inset-0 bg-slate-900/40 dark:bg-black/65 backdrop-blur-sm" />
            <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="bg-white dark:bg-navy-850 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/60 w-full max-w-2xl relative z-10 flex flex-col max-h-[90vh] overflow-hidden">
              
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-navy-900/70 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 rounded-lg"><Activity size={20}/></div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight">Course Progress</h2>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{selectedStudent.user?.name || selectedStudent.name}</p>
                  </div>
                </div>
                <button onClick={() => setStudentProgressModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"><X size={20} /></button>
              </div>

              <div className="p-6 overflow-y-auto scrollbar-thin">
                {studentProgress.length > 0 ? (
                  <div className="space-y-4">
                    {studentProgress.map((p, idx) => (
                      <div key={idx} className="bg-white dark:bg-navy-900/80 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base">{p.courseName}</h4>
                          <span className={p.percent === 100 ? "text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1" : "text-blue-600 dark:text-blue-400 font-bold"}>
                            {p.percent === 100 && <CheckCircle size={14}/>} {p.percent}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-navy-800 rounded-full h-2 overflow-hidden mb-2">
                          <div className={`h-full rounded-full transition-all duration-500 ${p.percent === 100 ? "bg-emerald-500" : "bg-blue-500"}`} style={{ width: `${p.percent}%` }} />
                        </div>
                        {p.totalLessons > 0 && (
                          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 text-right">
                            {p.percent === 100 ? "All lessons completed" : "Course in progress"}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 bg-slate-50 dark:bg-navy-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <BookOpen size={32} className="text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">This student hasn't started any courses yet.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default CollegeDashboard;