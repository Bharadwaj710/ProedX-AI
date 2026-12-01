import React, { useState, useEffect } from "react";
import { getProfile, updateProfile, deleteProfile } from "../../services/api";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";
import { User, Camera, Shield, Lock, Trash2, Save, Mail, AlertTriangle } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

// --- Animation Helper ---
const fadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3 },
};

// --- Compact Design System ---
const inputClass = "w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/80 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none";
const labelClass = "block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5";

const ProfileSettings = () => {
  const [profile, setProfile] = useState({});
  const [imagePreview, setImagePreview] = useState(null);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [passwords, setPasswords] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getProfile();
        setProfile(res.data);
        if (res.data?.imageUrl) {
          setImagePreview(res.data.imageUrl);
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
        toast.error("Failed to load profile");
      }
    };
    fetchProfile();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImagePreview(URL.createObjectURL(file)); // Optimistic preview
    setProfile({ ...profile, newImage: file });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", profile.name || "");
      formData.append("email", profile.email || "");
      formData.append("phone", profile.phone || "");
      formData.append("bio", profile.bio || "");

      if (profile.newImage) {
        formData.append("image", profile.newImage);
      }

      if (showPasswordFields) {
        if (passwords.newPassword !== passwords.confirmPassword) {
          toast.error("Passwords do not match");
          setIsSaving(false);
          return;
        }
        if (passwords.newPassword.length < 6) {
          toast.error("Password must be at least 6 characters");
          setIsSaving(false);
          return;
        }
        formData.append("password", passwords.newPassword);
      }

      const res = await updateProfile(formData);
      toast.success("Profile updated successfully!");

      // Update localStorage
      localStorage.setItem(
        "admin",
        JSON.stringify({
          name: res.data.name,
          email: res.data.email,
          id: res.data._id,
          imageUrl: res.data.imageUrl || null,
        })
      );

      // Reset password fields if they were open
      if (showPasswordFields) {
        setPasswords({ newPassword: "", confirmPassword: "" });
        setShowPasswordFields(false);
      }

      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        "Are you absolutely sure? This action is irreversible and will permanently delete your admin account."
      )
    ) return;

    try {
      await deleteProfile();
      toast.success("Account deleted");
      localStorage.clear();
      window.location.href = "/login";
    } catch (err) {
      toast.error("Failed to delete account");
    }
  };

  const { isDark } = useTheme();

  return (
    <motion.div {...fadeUp} className="max-w-4xl mx-auto pb-12">
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar={true} theme={isDark ? "dark" : "light"} />
      
      {/* --- Page Header --- */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-1">
          Admin Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your administrative profile, security credentials, and platform access.
        </p>
      </div>

      {/* --- Main Settings Card --- */}
      <div className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col mb-8 overflow-hidden">
        
        <div className="p-6 sm:p-8 space-y-8">
          
          {/* 1. Profile Picture Section */}
          <section className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="w-24 h-24 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 shadow-sm flex items-center justify-center flex-shrink-0">
              {imagePreview ? (
                <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={32} className="text-slate-300" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">Profile Avatar</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 max-w-sm leading-relaxed">
                Upload a professional headshot. Recommended size is 256x256px.
              </p>
              {/* Hidden file input wrapped in a custom sleek button */}
              <label htmlFor="avatar-upload" className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-750 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-sm">
                <Camera size={14} /> Upload New Picture
                <input 
                  id="avatar-upload" 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleImageChange} 
                />
              </label>
            </div>
          </section>

          {/* 2. Personal Information */}
          <section className="pb-6 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
              <User size={16} className="text-slate-400 dark:text-slate-500" /> Administrator Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Full Name</label>
                <div className="relative">
                  <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={profile.name || ""}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Email Address</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={profile.email || ""}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    placeholder="admin@proedx.com"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 3. Security / Password */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Shield size={16} className="text-slate-400 dark:text-slate-500" /> Security Credentials
              </h3>
              <button
                onClick={() => {
                  setShowPasswordFields(!showPasswordFields);
                  setPasswords({ newPassword: "", confirmPassword: "" });
                }}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20 px-3 py-1.5 rounded-md"
              >
                {showPasswordFields ? "Cancel" : "Update Password"}
              </button>
            </div>

            <AnimatePresence>
              {showPasswordFields ? (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: "auto" }} 
                  exit={{ opacity: 0, height: 0 }} 
                  className="overflow-hidden"
                >
                  <div className="bg-slate-50 dark:bg-navy-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-5 mt-2">
                    <div>
                      <label className={labelClass}>New Password</label>
                      <div className="relative">
                        <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={passwords.newPassword}
                          onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                          className={`${inputClass} bg-white dark:bg-navy-800`}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Confirm Password</label>
                      <div className="relative">
                        <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={passwords.confirmPassword}
                          onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                          className={`${inputClass} bg-white`}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <p className="text-xs text-slate-500">
                  Your password is securely encrypted. Use the button above to set a new password.
                </p>
              )}
            </AnimatePresence>
          </section>

        </div>

        {/* --- Action Footer --- */}
        <div className="bg-slate-50 dark:bg-navy-900/70 border-t border-slate-200/80 dark:border-slate-800 px-6 py-4 flex items-center justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold text-white transition-all shadow-sm min-w-[140px]
              ${isSaving ? "bg-blue-400 cursor-wait" : "bg-blue-600 hover:bg-blue-700 hover:shadow hover:-translate-y-0.5"}
            `}
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Save size={16} /> Save Changes</>
            )}
          </button>
        </div>
      </div>

      {/* --- Danger Zone --- */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
          <AlertTriangle size={16} className="text-red-500" /> Danger Zone
        </h3>
        <div className="bg-white dark:bg-navy-850 border border-red-200 dark:border-red-500/30 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-sm">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">Delete Administrator Account</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
              Permanently remove this admin account from the system. This action cannot be undone and revokes all platform access immediately.
            </p>
          </div>
          <button
            onClick={handleDeleteAccount}
            className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold rounded-lg hover:bg-red-50 dark:hover:bg-red-500/20 hover:border-red-300 dark:hover:border-red-500/50 transition-colors"
          >
            <Trash2 size={14} /> Delete Account
          </button>
        </div>
      </div>

    </motion.div>
  );
};

export default ProfileSettings;