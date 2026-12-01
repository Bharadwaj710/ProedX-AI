import React, { useState, useEffect, useRef } from "react";
import { Bell, LogOut, ChevronDown, Menu, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import ThemeToggle from "../ThemeToggle";

const AdminHeader = ({
  notifications = [],
  recentActivity = [],
  sidebarOpen,
  setSidebarOpen,
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);
  const { logout } = useAuth();

  const user = JSON.parse(localStorage.getItem("admin")) || {};
  const profileImage = user.imageUrl || null;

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
    localStorage.removeItem("admin");
    logout();
  };

  const activityCount =
    (Array.isArray(notifications) ? notifications.length : 0) +
    (Array.isArray(recentActivity) ? recentActivity.length : 0);

  const initials = user.name ? user.name.substring(0, 2).toUpperCase() : "AD";

  return (
    <header className="bg-white dark:bg-navy-850 border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-50 h-16 transition-colors duration-200">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between">
        {/* ── Left: Logo & Mobile Toggle ── */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle admin sidebar"
            className="md:hidden p-2 rounded-md hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors text-slate-500 dark:text-slate-400"
          >
            <Menu size={20} />
          </button>

          <button
            onClick={() => {
              window.dispatchEvent(new CustomEvent("navigateToOverview"));
              setSidebarOpen(false);
            }}
            className="flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
          >
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 1.5L14.5 5.25V10.75L8 14.5L1.5 10.75V5.25L8 1.5Z"
                  fill="white"
                />
              </svg>
            </div>
            <span className="text-[19px] font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Proedx<span className="text-blue-600 dark:text-blue-500">.</span>
            </span>
          </button>
        </div>

        {/* ── Center: Context Badge (Desktop) ── */}
        <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 items-center justify-center">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-50 dark:bg-navy-900 border border-slate-200/80 dark:border-slate-700/60 text-[12px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
            Admin Workspace
          </span>
        </div>

        {/* ── Right: Actions & Profile ── */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {/* Bell Icon */}
          <button
            onClick={() => {
              window.dispatchEvent(new CustomEvent("navigateToRecentActivity"));
            }}
            aria-label="Recent activity"
            className="relative p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-navy-800 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Bell size={22} />
            {activityCount > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center min-w-[16px] h-4 px-1 bg-blue-600 text-white text-[9px] font-bold rounded-full ring-2 ring-white dark:ring-navy-850">
                {activityCount > 9 ? "9+" : activityCount}
              </span>
            )}
          </button>

          {/* Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-3 p-1 pr-2 rounded-full hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors group outline-none focus-visible:ring-2 focus-visible:ring-blue-500 border border-transparent hover:border-slate-200/60 dark:hover:border-slate-700/60"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-slate-800 to-slate-600 flex items-center justify-center flex-shrink-0 shadow-sm border border-slate-200 dark:border-slate-700">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-[11px]">
                    {initials}
                  </span>
                )}
              </div>
              <div className="hidden md:flex items-center gap-2">
                <div className="text-left">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-none mb-0.5">
                    {user.name?.split(" ")[0] || "Admin"}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">
                    {user.email || "System Admin"}
                  </p>
                </div>
                <ChevronDown
                  size={14}
                  className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors ml-1"
                />
              </div>
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {showProfileMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-64 bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:shadow-[0_18px_40px_-10px_rgba(2,6,23,0.85)] overflow-hidden z-50 p-2"
                >
                  {/* User Info Block */}
                  <div className="px-4 py-3 mb-2 bg-slate-50/50 dark:bg-navy-900/70 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {user.name}
                    </p>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                      {user.email}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        setSidebarOpen(false);
                        window.dispatchEvent(
                          new CustomEvent("navigateToSettings"),
                        );
                        setShowProfileMenu(false);
                      }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white rounded-xl transition-colors"
                    >
                      <Settings size={14} className="text-slate-400" /> Account
                      Settings
                    </button>

                    <div className="border-t border-slate-100 dark:border-slate-800 mt-2 pt-2">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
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
      </div>
    </header>
  );
};

export default AdminHeader;
