import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

const EditUser = ({ user, onClose, onSave }) => {
  const [editedUser, setEditedUser] = useState(user || {});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setEditedUser(user || {});
  }, [user]);

  const validateForm = () => {
    const newErrors = {};
    if (!editedUser.name?.trim()) {
      newErrors.name = "Name is required";
    }
    if (!editedUser.email?.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(editedUser.email)) {
      newErrors.email = "Email is invalid";
    }
    if (!editedUser.role) {
      newErrors.role = "Role is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      // Make sure we're passing all the user data, including the role
      const updatedUser = {
        ...user,
        ...editedUser,
      };
      onSave(updatedUser);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedUser((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white dark:bg-navy-850 border border-transparent dark:border-slate-700/60 text-slate-900 dark:text-slate-100 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto relative shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-gray-100 dark:hover:bg-navy-800 rounded-full transition-colors"
        >
          <X className="h-5 w-5 text-gray-500 dark:text-slate-400" />
        </button>

        <h3 className="text-lg font-semibold mb-4 pr-8">Edit User Details</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Name
              {errors.name && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="text"
              name="name"
              value={editedUser.name || ""}
              onChange={handleChange}
              className={`w-full px-3 py-2 bg-white dark:bg-navy-800 text-slate-900 dark:text-slate-100 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? "border-red-500" : "border-gray-300 dark:border-slate-700/70"
              }`}
              placeholder="Enter user's name"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Email
              {errors.email && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="email"
              name="email"
              value={editedUser.email || ""}
              onChange={handleChange}
              className={`w-full px-3 py-2 bg-white dark:bg-navy-800 text-slate-900 dark:text-slate-100 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.email ? "border-red-500" : "border-gray-300 dark:border-slate-700/70"
              }`}
              placeholder="Enter user's email"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Role
              {errors.role && <span className="text-red-500 ml-1">*</span>}
            </label>
            <select
              name="role"
              value={editedUser.role || "student"}
              onChange={handleChange}
              className={`w-full px-3 py-2 bg-white dark:bg-navy-800 text-slate-900 dark:text-slate-100 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.role ? "border-red-500" : "border-gray-300 dark:border-slate-700/70"
              }`}
            >
              {" "}
              <option value="student">Student</option>
              <option value="college">College</option>
              <option value="hr">HR</option>
              <option value="admin">Admin</option>
            </select>
            {errors.role && (
              <p className="mt-1 text-xs text-red-500">{errors.role}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              isAdmin
            </label>
            <select
              name="isAdmin"
              value={editedUser.isAdmin ? "true" : "false"}
              onChange={(e) =>
                setEditedUser((prev) => ({
                  ...prev,
                  isAdmin: e.target.value === "true",
                }))
              }
              className="w-full px-3 py-2 bg-white dark:bg-navy-800 text-slate-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700/70 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUser;
