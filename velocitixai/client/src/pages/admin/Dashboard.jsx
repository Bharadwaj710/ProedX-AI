import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
  GraduationCap,
  Briefcase,
  TrendingUp,
  UserPlus,
  Building,
  Activity,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import UserList from "./UserList";
import StudentList from "./StudentList";
import Colleges from "./Colleges";
import HRList from "./HRList";
import ProfileSettings from "./ProfileSettings";
import AdminHeader from "../../components/AdminDashboard/AdminHeader";
import AdminSidebar from "../../components/AdminDashboard/AdminSidebar";
import { fetchOverviewStats, fetchRecentNotifications } from "../../services/api";
import RecentActivityPage from "./RecentActivityPage";
import CourseManager from "./CourseManager";
import HiredStudents from "./HiredStudents";
import apiClient from "../../api/apiClient";

// --- Animation Helper ---
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay },
});

// --- Theme Dictionaries ---
const themeColors = {
  blue: { bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-100", hover: "hover:border-blue-300 hover:shadow-blue-900/5" },
  emerald: { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-100", hover: "hover:border-emerald-300 hover:shadow-emerald-900/5" },
  violet: { bg: "bg-violet-50", text: "text-violet-600", border: "border-violet-100", hover: "hover:border-violet-300 hover:shadow-violet-900/5" },
  orange: { bg: "bg-orange-50", text: "text-orange-600", border: "border-orange-100", hover: "hover:border-orange-300 hover:shadow-orange-900/5" },
};

// --- Reusable Premium Components ---
const StatCard = ({ title, value, icon: Icon, change, colorKey = "blue", onClick, delay }) => {
  const theme = themeColors[colorKey];
  return (
    <motion.div 
      {...fadeUp(delay)}
      onClick={onClick}
      className={`bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm cursor-pointer transition-all duration-300 group ${theme.hover} hover:-translate-y-0.5`}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">{title}</p>
          <h3 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">{value}</h3>
          {change && (
            <div className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.5 rounded-md ${change > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                <TrendingUp size={12} className={change < 0 ? "rotate-180" : ""} />
                {change > 0 ? "+" : ""}{change}%
              </span>
              <span className="text-xs font-medium text-slate-400">vs last month</span>
            </div>
          )}
        </div>
        <div className={`p-3.5 rounded-xl ${theme.bg} ${theme.text} transition-transform duration-300 group-hover:scale-110`}>
          <Icon size={22} strokeWidth={2.5} />
        </div>
      </div>
    </motion.div>
  );
};

const QuickAction = ({ icon: Icon, title, description, onClick, colorKey = "blue", delay }) => {
  const theme = themeColors[colorKey];
  return (
    <motion.button 
      {...fadeUp(delay)}
      onClick={onClick}
      className="flex items-start gap-4 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 text-left group w-full"
    >
      <div className={`p-3 rounded-xl ${theme.bg} ${theme.text} group-hover:bg-slate-900 group-hover:text-white transition-colors duration-300 flex-shrink-0`}>
        <Icon size={20} strokeWidth={2.5} />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">{title}</h4>
        <p className="text-xs font-medium text-slate-500 leading-relaxed">{description}</p>
      </div>
    </motion.button>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    activeStudents: 0,
    partnerColleges: 0,
    activeHRs: 0,
    totalCourses: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const res = await fetchRecentNotifications();
        setNotifications(res.data);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
        setNotifications([]);
      }
    };
    loadNotifications();
  }, []);

  useEffect(() => {
    const fetchRecentActivity = async () => {
      try {
        const res = await apiClient.get(`/admin/recent-activity`);
        setRecentActivity(res.data);
      } catch (err) {}
    };
    fetchRecentActivity();
  }, []);

  // Event Listeners for Navigation
  useEffect(() => {
    const handleNavigateActivity = () => setActiveTab("recent-activity");
    const handleNavigateSettings = () => setActiveTab("settings");
    const handleNavigateOverview = () => setActiveTab("overview");

    window.addEventListener("navigateToRecentActivity", handleNavigateActivity);
    window.addEventListener("navigateToSettings", handleNavigateSettings);
    window.addEventListener("navigateToOverview", handleNavigateOverview);

    return () => {
      window.removeEventListener("navigateToRecentActivity", handleNavigateActivity);
      window.removeEventListener("navigateToSettings", handleNavigateSettings);
      window.removeEventListener("navigateToOverview", handleNavigateOverview);
    };
  }, []);

  useEffect(() => {
    setStatsLoading(true);
    fetchOverviewStats()
      .then((res) => {
        setDashboardStats({
          totalUsers: res.data.totalUsers,
          activeStudents: res.data.activeStudents,
          partnerColleges: res.data.partnerColleges,
          activeHRs: res.data.activeHRs,
          totalCourses: res.data.totalCourses,
        });
        setStatsError(null);
      })
      .catch((err) => {
        setStatsError("Failed to load stats");
        console.error(err);
      })
      .finally(() => setStatsLoading(false));
  }, []);

  const handleCardClick = (filterType) => {
    setActiveTab("users");
    const filterStates = {
      total: "all",
      students: "student",
      colleges: "college",
      hrs: "hr",
    };
    setSelectedRole(filterStates[filterType]);
  };

  useEffect(() => {
    const reloadHandler = () => {
      if (activeTab === "overview") {
        setStatsLoading(true);
        fetchOverviewStats()
          .then((res) => {
            setDashboardStats({
              totalUsers: res.data.totalUsers,
              activeStudents: res.data.activeStudents,
              partnerColleges: res.data.partnerColleges,
              activeHRs: res.data.activeHRs,
              totalCourses: res.data.totalCourses,
            });
            setStatsError(null);
          })
          .catch(() => setStatsError("Failed to load stats"))
          .finally(() => setStatsLoading(false));
      }
    };
    window.addEventListener("reloadOverview", reloadHandler);
    return () => window.removeEventListener("reloadOverview", reloadHandler);
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans text-slate-900">
      <AdminHeader
        notifications={notifications}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
        
        <div className="md:relative md:block">
          <AdminSidebar
            activeTab={activeTab}
            setActiveTab={(tab) => {
              setActiveTab(tab);
              setSidebarOpen(false);
            }}
            notifications={notifications}
            setSelectedRole={setSelectedRole}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />
        </div>

        <main className={`flex-1 overflow-y-auto transition-all duration-300 ease-in-out ${sidebarOpen ? "md:pl-64" : ""} w-full p-6 md:p-10 pb-20`}>
          
          {activeTab === "overview" && (
            <div className="max-w-7xl mx-auto space-y-10">
              
              {/* Header */}
              <motion.div {...fadeUp(0)}>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">Platform Overview</h1>
                <p className="text-sm text-slate-500">Monitor key metrics, manage users, and track recent system activity.</p>
              </motion.div>

              {statsError && (
                <div className="p-4 bg-red-50 text-red-600 text-sm font-medium rounded-xl border border-red-100">
                  {statsError}
                </div>
              )}

              {statsLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-8 h-8 border-2 border-slate-300 border-t-blue-600 rounded-full animate-spin mb-4" />
                  <p className="text-sm font-medium text-slate-500">Loading platform metrics...</p>
                </div>
              ) : (
                <>
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
                    <StatCard
                      title="Total Users"
                      value={dashboardStats.totalUsers ?? 0}
                      icon={Users}
                      change={12.5}
                      colorKey="blue"
                      onClick={() => handleCardClick("total")}
                      delay={0.05}
                    />
                    <StatCard
                      title="Active Students"
                      value={dashboardStats.activeStudents ?? 0}
                      icon={GraduationCap}
                      change={8.3}
                      colorKey="emerald"
                      onClick={() => setActiveTab("students")}
                      delay={0.1}
                    />
                    <StatCard
                      title="Partner Colleges"
                      value={dashboardStats.partnerColleges ?? 0}
                      icon={Building}
                      change={15.2}
                      colorKey="violet"
                      onClick={() => setActiveTab("colleges")}
                      delay={0.15}
                    />
                    <StatCard
                      title="Active HRs"
                      value={dashboardStats.activeHRs ?? 0}
                      icon={Briefcase}
                      change={22.1}
                      colorKey="orange"
                      onClick={() => setActiveTab("hrs")}
                      delay={0.2}
                    />
                    <StatCard
                      title="Total Courses"
                      value={dashboardStats.totalCourses ?? 0}
                      icon={BookOpen}
                      colorKey="blue"
                      onClick={() => setActiveTab("courses")}
                      delay={0.25}
                    />
                  </div>

                  {/* Main Grid Layout for Actions & Activity */}
                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
                    
                    {/* Left: Quick Actions */}
                    <div className="space-y-5">
                      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Activity size={18} className="text-slate-400"/> Workspace Actions
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <QuickAction
                          icon={Users}
                          title="User Management"
                          description="View and manage all platform accounts, roles, and permissions."
                          onClick={() => { setActiveTab("users"); setSelectedRole("all"); }}
                          colorKey="emerald"
                          delay={0.25}
                        />
                        <QuickAction
                          icon={UserPlus}
                          title="Student Directory"
                          description="Access detailed student profiles, college info, and progress."
                          onClick={() => setActiveTab("students")}
                          colorKey="blue"
                          delay={0.3}
                        />
                        <QuickAction
                          icon={BookOpen}
                          title="Course Content"
                          description={`${dashboardStats.totalCourses} Total Courses. Create, edit, and organize learning paths.`}
                          onClick={() => setActiveTab("courses")}
                          colorKey="violet"
                          delay={0.35}
                        />
                        <QuickAction
                          icon={Building}
                          title="College Network"
                          description="Manage university partnerships and organizational structures."
                          onClick={() => setActiveTab("colleges")}
                          colorKey="orange"
                          delay={0.4}
                        />
                      </div>
                    </div>

                    {/* Right: Activity Timeline */}
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
                        {notifications.length > 5 && (
                          <button onClick={() => setActiveTab("recent-activity")} className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1">
                            View All <ArrowRight size={12}/>
                          </button>
                        )}
                      </div>
                      
                      <motion.div {...fadeUp(0.45)} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                        {notifications.length === 0 ? (
                          <p className="text-sm text-slate-500 text-center py-6">No recent activity detected.</p>
                        ) : (
                          <div className="relative pl-3 border-l-2 border-slate-100 space-y-6">
                            {notifications.slice(0, 5).map((notification, index) => (
                              <div key={notification._id || index} className="relative">
                                {/* Timeline Dot */}
                                <div className="absolute -left-[17px] top-1.5 w-2.5 h-2.5 bg-blue-500 rounded-full ring-4 ring-white" />
                                <div className="pl-4">
                                  <p className="text-[13px] font-medium text-slate-800 leading-snug break-words">
                                    {notification.message}
                                  </p>
                                  <p className="text-[11px] font-semibold text-slate-400 mt-1 uppercase tracking-wider">
                                    {new Date(notification.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    </div>

                  </div>
                </>
              )}
            </div>
          )}

          {/* Other Tabs Rendering */}
          {activeTab === "users" && <UserList setShowUserModal={setShowUserModal} setSelectedUser={setSelectedUser} showUserModal={showUserModal} selectedUser={selectedUser} selectedRole={selectedRole} />}
          {activeTab === "students" && <StudentList />}
          {activeTab === "colleges" && <Colleges />}
          {activeTab === "hrs" && <HRList />}
          {activeTab === "settings" && <ProfileSettings />}
          {activeTab === "recent-activity" && <RecentActivityPage />}
          {activeTab === "courses" && <CourseManager />}
          {activeTab === "hired" && <HiredStudents />}

        </main>
      </div>
    </div>
  );
};

export default Dashboard;