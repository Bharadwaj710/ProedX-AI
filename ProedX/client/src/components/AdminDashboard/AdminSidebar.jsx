import React, { useState, useEffect } from 'react';
import {
  Users, 
  GraduationCap, 
  Building2, 
  Briefcase, 
  BookOpen, 
  LayoutDashboard,
  Award,
  X
} from 'lucide-react';

const AdminSidebar = ({
  activeTab,
  setActiveTab,
  notifications = [], // Kept for prop compatibility, though unused in the UI directly
  setSelectedRole = () => {},
  sidebarOpen,
  setSidebarOpen
}) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const menuItems = [
    { key: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { key: 'users', label: 'User Management', Icon: Users },
    { key: 'students', label: 'Student Details', Icon: GraduationCap },
    { key: 'colleges', label: 'Partner Colleges', Icon: Building2 },
    { key: 'hrs', label: 'HR Management', Icon: Briefcase },
    { key: 'courses', label: 'Course Content', Icon: BookOpen },
    { key: 'hired', label: 'Hired Students', Icon: Award }
  ];

  const handleItemClick = (item) => {
    if (item.key === 'users') setSelectedRole('all');
    setActiveTab(item.key);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* ── Mobile Backdrop ── */}
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-[90] transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar Container ── */}
      <aside
        onMouseEnter={() => !isMobile && setIsHovered(true)}
        onMouseLeave={() => !isMobile && setIsHovered(false)}
        className={`
          ${isMobile ? "fixed top-0 left-0 h-full z-[100] shadow-2xl" : "sticky top-16 left-0 h-[calc(100vh-4rem)] z-30 shadow-[4px_0_24px_rgba(0,0,0,0.02)] dark:shadow-[4px_0_24px_rgba(2,6,23,0.45)]"} 
          bg-white dark:bg-navy-850 border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
          ${sidebarOpen || !isMobile ? 'translate-x-0' : '-translate-x-full'}
          ${isMobile ? 'w-72' : isHovered ? 'w-64' : 'w-[72px]'}
        `}
      >
        {/* Mobile Header (Hidden on Desktop) */}
        {isMobile && (
          <div className="flex items-center justify-between px-6 h-16 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center shadow-sm">
                <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1.5L14.5 5.25V10.75L8 14.5L1.5 10.75V5.25L8 1.5Z" fill="white"/>
                </svg>
              </div>
              <span className="text-[17px] font-bold text-slate-900 dark:text-slate-100">
                Proedx<span className="text-blue-600 dark:text-blue-500">.</span>
              </span>
            </div>
            <button onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" className="p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors">
              <X size={18} className="text-slate-500 dark:text-slate-400" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide py-4 px-3 space-y-1.5">
          {menuItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <div key={item.key} className="w-full relative group">
                <button
                  onClick={() => handleItemClick(item)}
                  title={!isHovered && !isMobile ? item.label : ""}
                  className={`relative w-full flex items-center px-3 py-3 rounded-xl transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                    ${active 
                      ? 'bg-blue-50/80 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-navy-800 dark:hover:text-slate-100'
                    }
                  `}
                >
                  {/* Active Left Border Indicator */}
                  {active && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1/2 w-1 bg-blue-600 dark:bg-blue-500 rounded-r-md shadow-[0_0_8px_rgba(37,99,235,0.4)]" />
                  )}
                  
                  {/* Icon */}
                  <div className="flex items-center justify-center flex-shrink-0 w-6">
                    <item.Icon 
                      size={20} 
                      className={`transition-colors duration-200 ${active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-400 dark:group-hover:text-slate-200'}`} 
                    />
                  </div>

                  {/* Label */}
                  <span className={`ml-3.5 text-[13px] font-bold whitespace-nowrap transition-all duration-300
                    ${isHovered || isMobile 
                      ? 'opacity-100 translate-x-0' 
                      : 'opacity-0 -translate-x-2 hidden md:block'
                    }
                  `}>
                    {item.label}
                  </span>
                </button>
              </div>
            );
          })}
        </nav>
        
        {/* Optional Footer spacing for desktop */}
        {!isMobile && <div className="h-4 flex-shrink-0" />}
      </aside>
    </>
  );
};

export default AdminSidebar;