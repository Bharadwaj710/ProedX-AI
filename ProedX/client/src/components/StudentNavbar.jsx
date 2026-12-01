import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Menu, X, Settings, User } from "lucide-react";
import apiClient from "../api/apiClient";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "./ThemeToggle";

const StudentNavbar = () => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const profileRef = useRef(null);
  const notificationsDropdownRef = useRef(null);
  const bellButtonRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("student")) || JSON.parse(localStorage.getItem("user")) || {};
  const profileImage = user.imageUrl || null;
  const [backendNotifications, setBackendNotifications] = useState([]);

  const navigate = useNavigate();
  const location = useLocation();

  const [showNavLinks, setShowNavLinks] = useState(false);
  const [checkingDetails, setCheckingDetails] = useState(true);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false);
      if (bellButtonRef.current && !bellButtonRef.current.contains(e.target) &&
          notificationsDropdownRef.current && !notificationsDropdownRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target) && !e.target.closest(".mobile-toggle-btn")) {
        setShowMobileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("student");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const handleRemoveNotification = async (id) => {
    try {
      await apiClient.delete(`/api/notifications/${id}`);
      setBackendNotifications(prev => prev.filter(n => n._id !== id));
    } catch (err) { console.error(err); }
  };

  const handleClearAllNotifications = async () => {
    try {
      const studentId = user._id || user.id;
      if (!studentId) return;
      await apiClient.delete(`/api/notifications/clear/${studentId}`);
      setBackendNotifications([]);
      setShowNotifications(false);
    } catch (err) { console.error(err); }
  };

  const handleStudentDetails = () => {
    setShowProfileMenu(false);
    navigate("/student/details");
  };

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const studentId = user._id || user.id;
        if (!studentId) return;
        const res = await apiClient.get(`/api/notifications/user/${studentId}`);
        const data = res.data;
        setBackendNotifications(Array.isArray(data) ? data.filter(n => n.type === "new_course") : []);
      } catch (err) { console.error(err); }
    };
    if (user && (user._id || user.id)) fetchNotifications();
  }, [user]);

  // CRITICAL CHECK: This determines if the user has completed their profile details
  useEffect(() => {
    const checkStudentDetails = async () => {
      setCheckingDetails(true);
      const userObj = JSON.parse(localStorage.getItem("user")) || {};
      const userId  = userObj.id || userObj._id;
      if (!userId) { setShowNavLinks(false); setCheckingDetails(false); return; }
      try {
        const res = await apiClient.get(`/api/students/details/${userId}`);
        // If details exist and have required fields (e.g. college), show links
        setShowNavLinks(!!(res.data && res.data.college));
      } catch { setShowNavLinks(false); }
      setCheckingDetails(false);
    };
    checkStudentDetails();
  }, [location.pathname]);

  const navLinks = [
    { name: "Dashboard",   path: "/student/dashboard"   },
    { name: "Assessments", path: "/student/assessments" },
    { name: "Courses",     path: "/student/courses"     },
    { name: "My Learning", path: "/student/my-learning" },
    { name: "Practice",    path: "/student/practice"    },
    { name: "Jobs",        path: "/student/jobs"        },
  ];

  const isActive = (path) => location.pathname === path;
  const initials = user.name ? user.name[0].toUpperCase() : "S";
  const unreadCount = backendNotifications.length;

  return (
    <>
      <header className="bg-white dark:bg-navy-850 border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-50 h-16 transition-colors duration-200">
        <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">

          {/* ── Logo ─────────────────────────────── */}
          <div className="flex items-center gap-3">
            {showNavLinks && !checkingDetails && (
              <button
                aria-label="Open navigation menu"
                className="mobile-toggle-btn md:hidden p-2 rounded-md hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors text-slate-500 dark:text-slate-400"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
              >
                <Menu size={20}/>
              </button>
            )}

            <Link to="/student/dashboard" className="flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1.5L14.5 5.25V10.75L8 14.5L1.5 10.75V5.25L8 1.5Z" fill="white"/>
                </svg>
              </div>
              <span className="text-[19px] font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Proedx<span className="text-blue-600 dark:text-blue-500">.</span>
              </span>
            </Link>
          </div>

          {/* ── Desktop nav ──────────────────────── */}
          {showNavLinks && !checkingDetails && (
            <nav className="hidden md:flex items-center h-full">
              {navLinks.map(link => {
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`relative h-full flex items-center px-4 text-sm font-semibold transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md
                      ${active ? "text-blue-600 dark:text-blue-400" : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"}
                    `}
                  >
                    {link.name}
                    {active && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-t-full bg-blue-600 dark:bg-blue-500"/>
                    )}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* ── Right: theme + bell + profile ────────────── */}
          <div className="flex items-center gap-3 sm:gap-4">
            <ThemeToggle />

            {/* Bell */}
            {showNavLinks && !checkingDetails && (
              <div className="relative hidden sm:block">
                <button
                  ref={bellButtonRef}
                  aria-label="Notifications"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-navy-800 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Bell size={18}/>
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white dark:ring-navy-850"></span>
                  )}
                </button>

                {/* Notification dropdown */}
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      ref={notificationsDropdownRef}
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:shadow-[0_18px_40px_-10px_rgba(2,6,23,0.85)] overflow-hidden z-50"
                    >
                      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-navy-900/60">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Notifications</h3>
                        {unreadCount > 0 && (
                          <button onClick={handleClearAllNotifications} className="text-xs font-bold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors">
                            Clear all
                          </button>
                        )}
                      </div>
                      <div className="max-h-[320px] overflow-y-auto scrollbar-thin">
                        {unreadCount > 0 ? backendNotifications.map(n => (
                          <div key={n._id} className="flex items-start gap-3 px-5 py-4 border-b border-slate-50 dark:border-slate-800/70 hover:bg-slate-50 dark:hover:bg-navy-800/70 transition-colors group">
                            <div className="mt-0.5 w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                            <div className="flex-1 cursor-pointer"
                              onClick={() => {
                                navigate(n.meta?.link || "/student/courses", { state: { courseId: n.meta?.courseId, highlight: true }});
                                setShowNotifications(false);
                              }}>
                              <p className="text-sm text-slate-700 dark:text-slate-300 leading-snug">{n.message}</p>
                            </div>
                            <button onClick={() => handleRemoveNotification(n._id)} aria-label="Dismiss notification" className="flex-shrink-0 text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400 transition-colors">
                              <X size={14}/>
                            </button>
                          </div>
                        )) : (
                          <div className="px-5 py-10 text-center flex flex-col items-center">
                            <Bell size={24} className="text-slate-200 dark:text-slate-700 mb-2"/>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">You're all caught up!</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Profile */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-3 p-1 pr-2 rounded-full hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors group outline-none focus-visible:ring-2 focus-visible:ring-blue-500 border border-transparent hover:border-slate-200/60 dark:hover:border-slate-700/60"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center flex-shrink-0">
                  {profileImage
                    ? <img src={profileImage} alt="Profile" className="w-full h-full object-cover"/>
                    : <span className="text-slate-500 dark:text-slate-300 font-bold text-xs">{initials}</span>
                  }
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-none mb-0.5">{user.name?.split(" ")[0]}</p>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">{user.email}</p>
                  </div>
                  <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors ml-1"/>
                </div>
              </button>

              {/* Profile Dropdown */}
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
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{user.name}</p>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    </div>
                    
                    <div className="space-y-1">
                      {/* ONLY SHOW SETTINGS IF PROFILE IS COMPLETE */}
                      {showNavLinks && !checkingDetails && (
                        <>
                          <button onClick={() => { setShowProfileMenu(false); navigate("/student/profilesettings"); }} className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white rounded-xl transition-colors">
                            <Settings size={14} className="text-slate-400"/> Account Settings
                          </button>
                          <button onClick={handleStudentDetails} className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white rounded-xl transition-colors">
                            <User size={14} className="text-slate-400"/> Academic Profile
                          </button>
                        </>
                      )}
                      
                      {/* LOGOUT IS ALWAYS AVAILABLE */}
                      <div className={`pt-1 ${showNavLinks && !checkingDetails ? 'border-t border-slate-100 dark:border-slate-800 mt-2' : ''}`}>
                        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors">
                          <LogOut size={14}/> Sign out
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* ── Mobile drawer ───────────────────────── */}
      <AnimatePresence>
        {showMobileMenu && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setShowMobileMenu(false)} />
            <motion.div
              ref={mobileMenuRef}
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-72 bg-white dark:bg-navy-850 border-r dark:border-slate-800 z-50 md:hidden flex flex-col shadow-2xl"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-6 h-16 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center">
                    <svg width="10" height="10" viewBox="0 0 16 16" fill="none"><path d="M8 1.5L14.5 5.25V10.75L8 14.5L1.5 10.75V5.25L8 1.5Z" fill="white"/></svg>
                  </div>
                  <span className="text-[17px] font-bold text-slate-900 dark:text-slate-100">Proedx<span className="text-blue-600 dark:text-blue-500">.</span></span>
                </div>
                <button onClick={() => setShowMobileMenu(false)} aria-label="Close navigation menu" className="p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors">
                  <X size={18} className="text-slate-500 dark:text-slate-400"/>
                </button>
              </div>

              {/* Drawer nav */}
              {showNavLinks && !checkingDetails && (
                <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
                  {navLinks.map(link => {
                    const active = isActive(link.path);
                    return (
                      <Link key={link.name} to={link.path} onClick={() => setShowMobileMenu(false)}
                        className={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-colors ${
                          active
                            ? "text-blue-700 bg-blue-50 dark:text-blue-300 dark:bg-blue-500/15"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white"
                        }`}>
                        {link.name}
                      </Link>
                    )
                  })}
                </nav>
              )}

              {/* Drawer footer */}
              <div className="border-t border-slate-100 dark:border-slate-800 p-4 space-y-2 mt-auto">
                <ThemeToggle variant="pill" className="w-full" />
                {showNavLinks && !checkingDetails && (
                  <button onClick={() => { navigate("/student/profilesettings"); setShowMobileMenu(false); }} className="flex items-center gap-3 w-full px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-800 rounded-xl transition-colors">
                    <Settings size={16} className="text-slate-400"/> Account Settings
                  </button>
                )}
                <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors">
                  <LogOut size={16}/> Sign out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default StudentNavbar;