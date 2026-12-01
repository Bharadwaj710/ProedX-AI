import React, { useState, useEffect } from "react";
import apiClient from "../../api/apiClient";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { User, Camera, Shield, Lock, Trash2, Save } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const ProfileSettings = () => {
  const { isDark } = useTheme();
  const [profile, setProfile] = useState({});
  const [imagePreview, setImagePreview] = useState(null);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [passwords, setPasswords] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const userId = user.id || user._id;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await apiClient.get(`/api/users/${userId}`);
        setProfile(res.data.user);
        if (res.data.user?.imageUrl) {
          setImagePreview(res.data.user.imageUrl);
        } else if (res.data.user?.profilePicture) {
          setImagePreview(res.data.user.profilePicture);
        }
      } catch (err) {
        toast.error("Failed to load profile");
      }
    };
    if (userId) fetchProfile();
  }, [userId]);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Optimistic UI update
    setImagePreview(URL.createObjectURL(file));
    
    const formData = new FormData();
    formData.append("profilePicture", file);
    
    try {
      const res = await apiClient.put(`/api/users/upload-profile/${userId}`, formData);
      setProfile({ ...profile, newImage: file, imageUrl: res.data.imageUrl });
      
      const userObj = JSON.parse(localStorage.getItem("user")) || {};
      userObj.imageUrl = res.data.imageUrl;
      localStorage.setItem("user", JSON.stringify(userObj));
      
      toast.success("Profile image updated successfully!");
    } catch (err) {
      toast.error("Failed to upload image. Please try again.");
    }
  };

  const handleSave = async () => {
    if (!userId) return toast.error("User not found");
    setIsSaving(true);

    try {
      const formData = new FormData();
      formData.append("name", profile.name || "");
      formData.append("email", profile.email || "");

      if (showPasswordFields) {
        if (passwords.newPassword !== passwords.confirmPassword) {
          toast.error("Passwords do not match");
          setIsSaving(false);
          return;
        }
        if (passwords.newPassword.length < 6) {
          toast.error("Password must be at least 6 characters long");
          setIsSaving(false);
          return;
        }
        formData.append("password", passwords.newPassword);
      }

      const res = await apiClient.put(`/api/users/profile/${userId}`, formData);
      toast.success("Profile updated successfully!");

      localStorage.setItem("user", JSON.stringify({
        id: res.data._id,
        name: res.data.name,
        email: res.data.email,
        imageUrl: res.data.imageUrl || res.data.profilePicture || null,
      }));
      
      const studentObj = JSON.parse(localStorage.getItem("student")) || {};
      studentObj.name = res.data.name;
      studentObj.email = res.data.email;
      studentObj.imageUrl = res.data.imageUrl || res.data.profilePicture || null;
      localStorage.setItem("student", JSON.stringify(studentObj));
      
      // Clear password fields on success
      if (showPasswordFields) {
        setPasswords({ newPassword: "", confirmPassword: "" });
        setShowPasswordFields(false);
      }

      setTimeout(() => {
        window.location.href = "/student/dashboard";
      }, 1000);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Are you absolutely sure? This action cannot be undone and all your learning progress will be lost.")) return;

    try {
      await apiClient.delete(`/api/users/${userId}`);
      toast.success("Account deleted permanently");
      localStorage.clear();
      window.location.href = "/login";
    } catch (err) {
      toast.error("Failed to delete account");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 font-sans py-12 px-6 sm:px-10 transition-colors duration-200">
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar={true} theme={isDark ? "dark" : "light"} />
      
      <div className="max-w-3xl mx-auto">
        {/* --- Page Header --- */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-2">
            Account Settings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your personal profile, security preferences, and account data.
          </p>
        </div>

        {/* --- Main Settings Card --- */}
        <div className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.75)] overflow-hidden flex flex-col">
          
          <div className="p-6 sm:p-10 space-y-10">
            
            {/* 1. Profile Picture Section */}
            <section className="flex flex-col sm:flex-row sm:items-center gap-6 pb-8 border-b border-slate-100 dark:border-slate-800">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-900 shadow-sm flex items-center justify-center">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User size={32} className="text-slate-300 dark:text-slate-600" />
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">Profile Avatar</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                  We recommend a square image, at least 256x256px.
                </p>
                {/* Custom File Upload Button */}
                <label htmlFor="avatar-upload" className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-750 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-sm">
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
            <section>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2">
                <User size={16} className="text-slate-400" /> Personal Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profile.name || ""}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profile.email || ""}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    placeholder="Enter your email"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 3. Security / Password */}
            <section className="pt-2">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Shield size={16} className="text-slate-400" /> Security
                </h3>
                <button
                  onClick={() => {
                    setShowPasswordFields(!showPasswordFields);
                    setPasswords({ newPassword: "", confirmPassword: "" });
                  }}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                >
                  {showPasswordFields ? "Cancel Update" : "Change Password"}
                </button>
              </div>

              {showPasswordFields ? (
                <div className="bg-slate-50 dark:bg-navy-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={passwords.newPassword}
                        onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={passwords.confirmPassword}
                        onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Your password is securely encrypted. Click the button above to update it.
                </p>
              )}
            </section>

          </div>

          {/* --- Action Footer --- */}
          <div className="bg-slate-50 dark:bg-navy-900/80 border-t border-slate-200/80 dark:border-slate-800 px-6 sm:px-10 py-5 flex items-center justify-end">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl text-sm font-bold text-white transition-all shadow-sm
                ${isSaving ? "bg-blue-400 cursor-wait" : "bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 hover:shadow hover:-translate-y-0.5"}
              `}
            >
              {isSaving ? (
                "Saving..."
              ) : (
                <><Save size={16} /> Save Changes</>
              )}
            </button>
          </div>
        </div>

        {/* --- Danger Zone --- */}
        <div className="mt-12 mb-8">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
            Danger Zone
          </h3>
          <div className="bg-white dark:bg-navy-850 border border-red-200 dark:border-red-500/30 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">Delete Account</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
                Permanently delete your account and all of your content, including courses, progress, and settings. This action is not reversible.
              </p>
            </div>
            <button
              onClick={handleDeleteAccount}
              className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-navy-800 border-2 border-red-100 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm font-bold rounded-xl hover:bg-red-50 dark:hover:bg-red-500/15 hover:border-red-200 dark:hover:border-red-500/50 transition-colors"
            >
              <Trash2 size={16} /> Delete Account
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProfileSettings;