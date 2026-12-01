import React, { useState, useEffect } from "react";
import { Search, Edit3, Trash2, ChevronDown, UserX } from "lucide-react";
import EditUser from "./EditUser";
import { fetchUsers, updateUser, deleteUser } from "../../services/api";
import { motion, AnimatePresence } from "framer-motion";

// --- Animation Helper ---
const fadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3 },
};

// --- Helpers ---
const getInitials = (name) => {
  if (!name) return "U";
  return name.substring(0, 2).toUpperCase();
};

const UserList = ({
  setShowUserModal,
  setSelectedUser,
  showUserModal,
  selectedUser,
  selectedRole = "all",
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentRole, setCurrentRole] = useState(selectedRole);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setCurrentRole(selectedRole);
    setSearchTerm("");
  }, [selectedRole]);

  useEffect(() => {
    setLoading(true);
    fetchUsers()
      .then((res) => {
        setUsers(res.data);
        setError(null);
      })
      .catch(() => setError("Failed to fetch users. Please try refreshing."))
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = currentRole === "all" || user.role === currentRole;
    return matchesSearch && matchesRole;
  });

  const handleRoleChange = async (userId, newRole) => {
    const user = users.find((u) => u._id === userId);
    if (!user) return;
    try {
      // Optimistic update for snappier UI
      setUsers(users.map((u) => (u._id === userId ? { ...u, role: newRole } : u)));
      const { data } = await updateUser(userId, { ...user, role: newRole });
      setUsers(users.map((u) => (u._id === userId ? data : u)));
    } catch {
      setError("Failed to update user role.");
      setUsers([...users]); // Revert on fail
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to permanently delete this user?")) return;
    try {
      setUsers(users.filter((u) => u._id !== userId)); // Optimistic UI
      await deleteUser(userId);
      setError(null);
    } catch (err) {
      setError(err.response?.status === 404 ? "User not found (404)" : "Failed to delete the user. Server error.");
      setUsers([...users]); // Revert on fail
    }
  };

  const handleSave = async (userData) => {
    if (!userData._id) return;
    try {
      const { data } = await updateUser(userData._id, userData);
      setUsers(users.map((u) => (u._id === userData._id ? data : u)));
      setShowUserModal(false);
      setSelectedUser(null);
      setError(null);
    } catch {
      setError("Failed to update user details.");
    }
  };

  return (
    <motion.div {...fadeUp} className="space-y-6">
      
      {/* --- Control Bar (Search & Filter) --- */}
      <div className="bg-white dark:bg-navy-850 p-4 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
          />
        </div>
        <div className="relative min-w-[160px]">
          <select
            value={currentRole}
            onChange={(e) => setCurrentRole(e.target.value)}
            className="w-full appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none cursor-pointer"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="college">Colleges</option>
            <option value="hr">HR Partners</option>
            <option value="admin">Administrators</option>
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 text-sm font-medium rounded-xl border border-red-100 dark:border-red-500/30">
          {error}
        </div>
      )}

      {/* --- Data Table --- */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="w-8 h-8 border-2 border-slate-300 dark:border-slate-700 border-t-blue-600 rounded-full animate-spin mb-4" />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading user database...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-navy-850 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          {filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center px-6">
              <div className="w-12 h-12 bg-slate-50 dark:bg-navy-900 rounded-full flex items-center justify-center mb-4 border border-slate-100 dark:border-slate-800">
                <UserX size={20} className="text-slate-400" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">No users found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Try adjusting your search or role filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-navy-900/80 border-b border-slate-200/80 dark:border-slate-800">
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Platform Role</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Access</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <AnimatePresence>
                    {filteredUsers.map((user) => (
                      <motion.tr 
                        key={user._id} 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="hover:bg-slate-50/50 dark:hover:bg-navy-800/50 transition-colors group"
                      >
                        {/* Name & Avatar */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-900 to-blue-950 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
                              {getInitials(user.name)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{user.name}</p>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                        </td>

                        {/* Role Select Dropdown (Unified Navy Tint) */}
                        <td className="px-6 py-4">
                          <div className="relative inline-block">
                            <select
                              value={user.role}
                              onChange={(e) => handleRoleChange(user._id, e.target.value)}
                              className="appearance-none text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 pr-7 rounded-md border outline-none cursor-pointer transition-colors bg-blue-50 dark:bg-blue-500/15 text-blue-900 dark:text-blue-300 border-blue-200/60 dark:border-blue-500/30 hover:bg-blue-100/50 dark:hover:bg-blue-500/25 hover:border-blue-300"
                            >
                              <option value="student">Student</option>
                              <option value="college">College</option>
                              <option value="hr">HR</option>
                              <option value="admin">Admin</option>
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 opacity-50 pointer-events-none text-blue-900 dark:text-blue-300" />
                          </div>
                        </td>

                        {/* Admin Badge */}
                        <td className="px-6 py-4">
                          {user.isAdmin ? (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-blue-950 dark:bg-blue-600 text-white shadow-sm border border-blue-950 dark:border-blue-500">
                              Admin
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-slate-50 dark:bg-navy-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                              Standard
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setShowUserModal(true);
                              }}
                              className="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 rounded-lg transition-colors"
                              title="Edit User"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user._id)}
                              className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15 rounded-lg transition-colors"
                              title="Delete User"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* --- Modals --- */}
      {showUserModal && (
        <EditUser
          user={selectedUser}
          onClose={() => {
            setShowUserModal(false);
            setSelectedUser(null);
          }}
          onSave={handleSave}
        />
      )}
    </motion.div>
  );
};

export default UserList;