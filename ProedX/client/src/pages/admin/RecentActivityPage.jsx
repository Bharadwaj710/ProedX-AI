import { useEffect, useState } from "react";
import { fetchAllNotifications } from "../../services/api";
import axios from "axios";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  UserPlus,
  BookOpen,
  Bell,
  AlertCircle,
  CheckCircle,
  Trash2,
  Activity
} from "lucide-react";

// --- Animation Helper ---
const fadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3 },
};

const RecentActivityPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetchAllNotifications();
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to load notifications", err);
      toast.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const clearAll = async () => {
    if (!window.confirm("Are you sure you want to clear all notifications? This action cannot be undone.")) return;
    try {
      await axios.delete(`${process.env.REACT_APP_API_BASE_URL}/admin/notifications/clear`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      toast.success("Notifications cleared");
      setNotifications([]); // Optimistic clear

      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("navigateToOverview"));
        window.location.reload();
      }, 1000);
    } catch (err) {
      toast.error("Failed to clear notifications");
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      setNotifications((prev) => prev.filter((n) => n._id !== id)); // Optimistic UI update
      await axios.delete(`${process.env.REACT_APP_API_BASE_URL}/api/notifications/${id}`);
    } catch (error) {
      console.error("Error deleting notification:", error);
      toast.error("Failed to delete notification");
      loadNotifications(); // Revert on failure
    }
  };

  // --- Premium Icon & Color Mapping ---
  const getNotificationStyle = (message) => {
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes("student") && lowerMsg.includes("hired")) {
      return { icon: CheckCircle, bg: "bg-emerald-50 dark:bg-emerald-500/15", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-100 dark:border-emerald-500/25" };
    }
    if (lowerMsg.includes("course")) {
      return { icon: BookOpen, bg: "bg-blue-50 dark:bg-blue-500/15", text: "text-blue-600 dark:text-blue-400", border: "border-blue-100 dark:border-blue-500/25" };
    }
    if (lowerMsg.includes("student")) {
      return { icon: UserPlus, bg: "bg-violet-50 dark:bg-violet-500/15", text: "text-violet-600 dark:text-violet-400", border: "border-violet-100 dark:border-violet-500/25" };
    }
    return { icon: Bell, bg: "bg-slate-50 dark:bg-navy-800", text: "text-slate-500 dark:text-slate-400", border: "border-slate-200 dark:border-slate-700" };
  };

  // --- Structured Message Rendering ---
  const renderMessage = (msg) => {
    const isCourse = msg.toLowerCase().includes("course");
    
    // Clean up the message string if it already contains the old warning
    const cleanMsg = msg.replace(/Please generate quiz and transcript.*/i, "").trim();

    return (
      <div className="flex flex-col items-start">
        <span className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">{cleanMsg}</span>
        {isCourse && (
          <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-orange-50 dark:bg-amber-500/15 border border-orange-200/60 dark:border-amber-500/25 rounded-lg text-[11px] font-bold text-orange-700 dark:text-amber-300 shadow-sm">
            <AlertCircle size={12} /> Action Required: Generate transcript & quizzes
          </div>
        )}
      </div>
    );
  };

  return (
    <motion.div {...fadeUp} className="max-w-4xl mx-auto pb-12">
      
      {/* --- Header --- */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            Recent Activity
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review system alerts, enrollments, and course updates.</p>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={clearAll}
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-navy-850 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold rounded-lg hover:bg-red-50 dark:hover:bg-red-500/15 transition-colors shadow-sm"
          >
            <Trash2 size={14} /> Clear All Logs
          </button>
        )}
      </div>

      {/* --- Main Feed Container --- */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="w-8 h-8 border-2 border-slate-300 dark:border-slate-700 border-t-blue-600 rounded-full animate-spin mb-4" />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading activity logs...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center px-6">
              <div className="w-12 h-12 bg-slate-50 dark:bg-navy-900 rounded-full flex items-center justify-center mb-4 border border-slate-100 dark:border-slate-800">
                <Activity size={20} className="text-slate-400" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">System is quiet</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">No recent activity or notifications to display.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <AnimatePresence>
                {notifications.map((note) => {
                  const style = getNotificationStyle(note.message);
                  const Icon = style.icon;

                  return (
                    <motion.div
                      key={note._id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-start gap-4 p-5 sm:p-6 hover:bg-slate-50/50 dark:hover:bg-navy-800/50 transition-colors group relative"
                    >
                      {/* Premium Icon Container */}
                      <div className={`mt-0.5 w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border shadow-sm ${style.bg} ${style.border} ${style.text}`}>
                        <Icon size={18} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 pt-0.5 pr-8">
                        {renderMessage(note.message)}
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-2">
                          {new Date(note.createdAt).toLocaleString(undefined, {
                            month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      </div>

                      {/* Delete Action (Hidden until hover on desktop) */}
                      <button
                        onClick={() => handleDeleteNotification(note._id)}
                        className="absolute right-4 top-5 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-100 lg:opacity-0 group-hover:opacity-100"
                        title="Dismiss notification"
                      >
                        <X size={16} />
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default RecentActivityPage;