import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { handleError, handleSuccess } from "../../utils/api";
import apiClient from "../../api/apiClient";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "../../context/ThemeContext";

const INPUT =
  "w-full px-4 py-3 text-[14px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-150";
const LABEL = "block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{4,}$/;

const ResetPassword = () => {
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({ newPassword: "", confirmPassword: "" });
  const [pwError, setPwError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const navigate = useNavigate();
  const { token } = useParams();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "newPassword") {
      setPwError(!passwordRegex.test(value) ? "Must include uppercase, lowercase, number & special character." : "");
      if (formData.confirmPassword) setConfirmError(formData.confirmPassword !== value ? "Passwords do not match." : "");
    }
    if (name === "confirmPassword") setConfirmError(value !== formData.newPassword ? "Passwords do not match." : "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.newPassword || !formData.confirmPassword) { handleError("All fields are required"); return; }
    if (formData.newPassword !== formData.confirmPassword) { setConfirmError("Passwords do not match"); return; }
    if (pwError) { handleError("Fix the password error first"); return; }

    try {
      const response = await apiClient.post(`/auth/reset-password/${token}`, { newPassword: formData.newPassword });
      const data = response.data;
      if (data.success) {
        handleSuccess("Password reset successful! Redirecting…");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        handleError(data.message === "New password cannot be the same as the old password"
          ? "Please choose a different password from your current one"
          : data.message || "Failed to reset password");
      }
    } catch {
      handleError("Failed to reset password");
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#f8f9fc] dark:bg-navy-950 px-4 relative overflow-hidden transition-colors duration-200">
      <ToastContainer position="top-right" autoClose={3000} theme={isDark ? "dark" : "light"} />

      {/* Subtle background blobs */}
      <div className="absolute -top-32 -left-32 w-[420px] h-[420px] bg-blue-100/60 dark:bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-violet-100/60 dark:bg-violet-500/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Logo */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center group-hover:opacity-85 transition-opacity">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M8 2L14 5.5V10.5L8 14L2 10.5V5.5L8 2Z" fill="white" opacity="0.95"/>
            </svg>
          </div>
          <span className="text-[15px] font-semibold text-slate-800 dark:text-slate-100 tracking-tight group-hover:text-slate-900 dark:group-hover:text-white transition-colors">Proedx AI</span>
        </Link>
      </motion.div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05, ease: [0.32, 0.72, 0, 1] }}
        className="w-full max-w-[420px] bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl shadow-sm shadow-slate-100 dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.85)] px-8 py-10"
      >
        {/* Icon */}
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 dark:from-blue-500/15 dark:to-violet-500/15 border border-blue-100 dark:border-blue-500/25 flex items-center justify-center mb-5">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <defs><linearGradient id="resetIconGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#2563eb"/><stop offset="100%" stopColor="#7c3aed"/></linearGradient></defs>
            <path stroke="url(#resetIconGrad)" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>

        <h1 className="text-[22px] font-semibold text-slate-900 dark:text-slate-100 tracking-tight">Set a new password</h1>
        <p className="mt-1.5 text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
          Choose a strong password — at least 4 characters with uppercase, lowercase, number and special character.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="newPassword" className={LABEL}>New password</label>
            <input
              id="newPassword" name="newPassword" type="password" required
              placeholder="Create a strong password"
              value={formData.newPassword}
              onChange={handleChange}
              className={INPUT}
            />
            {pwError && <p className="text-[11.5px] text-red-500 dark:text-red-400 mt-1.5 leading-snug">{pwError}</p>}
          </div>

          <div>
            <label htmlFor="confirmPassword" className={LABEL}>Confirm new password</label>
            <input
              id="confirmPassword" name="confirmPassword" type="password" required
              placeholder="Re-enter password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={INPUT}
            />
            {confirmError && <p className="text-[11.5px] text-red-500 dark:text-red-400 mt-1.5">{confirmError}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-3 mt-1 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 text-white text-[14px] font-medium tracking-wide shadow-sm hover:brightness-105 hover:shadow-md hover:shadow-blue-500/20 transition-all duration-150"
          >
            Reset password
          </button>
        </form>

        <p className="mt-6 text-center text-[13px] text-slate-500 dark:text-slate-400">
          <Link to="/login" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors">← Back to sign in</Link>
        </p>
      </motion.div>

      <p className="mt-6 text-[11.5px] text-slate-400 dark:text-slate-500">
        © {new Date().getFullYear()} Proedx AI. All rights reserved.
      </p>
    </div>
  );
};

export default ResetPassword;
