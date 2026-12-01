import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ToastContainer } from "react-toastify";
import { GoogleLogin } from "@react-oauth/google";
import "react-toastify/dist/ReactToastify.css";

import { handleError, handleSuccess } from "../../utils/api";
import apiClient from "../../api/apiClient";
import { getProfile } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import ThemeToggle from "../../components/ThemeToggle";

const INPUT =
  "w-full px-4 py-3 text-[14px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-150 disabled:cursor-not-allowed disabled:bg-slate-50 dark:disabled:bg-navy-900 disabled:text-slate-500";

const LABEL = "block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5";

// ─── Left panel — minimal, clean, matches Register ───
function LoginIllustration() {
  const EASE = [0.32, 0.72, 0, 1];

  const features = [
    {
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.75"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      ),
      title: "AI Mock Interviews",
      desc: "Practice with real interview scenarios powered by AI",
    },
    {
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.75"
        >
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      ),
      title: "Skill Assessment",
      desc: "Know exactly where you stand and what to improve",
    },
    {
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.75"
        >
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      ),
      title: "Placement Tracking",
      desc: "Track your readiness and reach hiring success",
    },
  ];

  return (
    <div
      className="flex flex-col justify-between h-full relative overflow-hidden text-white"
      style={{
        background:
          "linear-gradient(145deg, #1a3af7 0%, #3730d4 45%, #6d28d9 100%)",
        minHeight: "100vh",
      }}
    >
      {/* Blobs */}
      <div className="absolute -top-28 -left-28 w-[380px] h-[380px] bg-white/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-violet-400/20 rounded-full blur-[70px] pointer-events-none" />

      {/* Dot texture */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.055] pointer-events-none">
        <defs>
          <pattern
            id="dots"
            x="0"
            y="0"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1.5" cy="1.5" r="1.5" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
      </svg>

      {/* Top text */}
      <motion.div
        className="relative z-10 px-10 pt-10"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <Link to="/" className="flex items-center gap-2 mb-2 group w-fit">
          <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 2L14 5.5V10.5L8 14L2 10.5V5.5L8 2Z"
                fill="white"
                opacity="0.9"
              />
            </svg>
          </div>
          <span className="text-lg font-semibold tracking-tight text-white/95 group-hover:text-white transition-colors">
            Proedx AI
          </span>
        </Link>
        <h2 className="text-[2.75rem] font-semibold leading-[1.3] tracking-tight mt-8">
          Welcome back.
          <br />
          <span className="text-blue-200 font-normal">Keep growing.</span>
        </h2>
        <p className="mt-3 text-[13px] text-white/60 leading-relaxed max-w-[280px]">
          Sign in to continue your AI-powered career journey and pick up right
          where you left off.
        </p>
      </motion.div>

      {/* Feature cards */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-10 gap-4 py-8">
        {features.map((f, i) => (
          <motion.div
            key={i}
            className="flex items-start gap-4 bg-white/10 border border-white/15 rounded-xl px-4 py-3.5"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.15, duration: 0.5, ease: EASE }}
          >
            <span className="flex-shrink-0 mt-0.5 w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              {f.icon}
            </span>
            <div>
              <p className="text-[13px] font-semibold text-white/90 leading-snug">
                {f.title}
              </p>
              <p className="text-[11.5px] text-white/55 mt-0.5 leading-snug">
                {f.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────
const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const { login } = useAuth();
  const { isDark } = useTheme();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting || isGoogleSubmitting) return;

    if (!formData.email.trim() || !formData.password.trim()) {
      handleError("All fields are required");
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      const response = await apiClient.post(`/auth/login`, formData);
      const result = response.data;
      const { user, token, hrInfo } = result;

      const userToStore = { ...user };
      if (hrInfo) userToStore.hrInfo = hrInfo;
      localStorage.setItem("user", JSON.stringify(userToStore));
      localStorage.setItem("token", token);

      if (user.isAdmin) {
        try {
          const adminRes = await getProfile();
          const adminProfile = adminRes.data;
          localStorage.setItem(
            "admin",
            JSON.stringify({
              name: adminProfile.name,
              email: adminProfile.email,
              id: adminProfile._id,
              imageUrl: adminProfile.imageUrl || "",
            }),
          );
        } catch {
          localStorage.setItem(
            "admin",
            JSON.stringify({
              name: user.name,
              email: user.email,
              id: user._id,
              imageUrl: user.imageUrl || "",
            }),
          );
        }
      }

      login(userToStore);
      handleSuccess("Login successful!");
    } catch (err) {
      handleError(err.message || "Login failed");
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    if (submitLockRef.current || isSubmitting || isGoogleSubmitting) return;
    const token = credentialResponse.credential;
    submitLockRef.current = true;
    setIsGoogleSubmitting(true);
    try {
      const response = await apiClient.post(`/auth/google`, { token });
      const result = response.data;
      const { success, jwtToken, user } = result;

      if (success) {
        if (user.isAdmin) {
          localStorage.setItem(
            "admin",
            JSON.stringify({
              name: user.name,
              email: user.email,
              id: user._id,
              imageUrl: user.imageUrl || "",
            }),
          );
        }
        localStorage.setItem(
          "user",
          JSON.stringify({
            id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            role: user.role,
            imageUrl: user.imageUrl || "",
          }),
        );
        localStorage.setItem("token", jwtToken || token);
        login(user);
        handleSuccess("Google login successful!");
      } else {
        handleError(result.message || "Google login failed");
        submitLockRef.current = false;
        setIsGoogleSubmitting(false);
      }
    } catch (err) {
      handleError("Something went wrong with Google login.");
      submitLockRef.current = false;
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex overflow-hidden">
      <ToastContainer position="top-right" autoClose={3000} theme={isDark ? "dark" : "light"} />

      {/* ── LEFT: illustration ── */}
      <div
        className="hidden lg:block"
        style={{ width: "38%", minWidth: 380, flexShrink: 0 }}
      >
        <LoginIllustration />
      </div>

      {/* ── RIGHT: form panel ── */}
      <div className="flex-1 min-h-screen bg-white dark:bg-navy-950 flex flex-col overflow-y-auto relative transition-colors duration-200">
        {/* Top-right Theme Toggle */}
        <div className="flex items-center justify-between lg:justify-end px-6 pt-5">
          <Link to="/" className="lg:hidden text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Proedx<span className="text-blue-600 dark:text-blue-500">.</span>
          </Link>
          <ThemeToggle />
        </div>

        {/* Form */}
        <div className="flex-1 flex items-center justify-center px-6 py-8">
          <motion.div
            className="w-full max-w-[480px]"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          >
            {/* Header */}
            <div className="mb-7">
              <h1 className="text-[26px] font-semibold text-slate-900 dark:text-slate-100 tracking-tight leading-snug">
                Sign in to your account
              </h1>
              <p className="mt-1.5 text-[13.5px] text-slate-500 dark:text-slate-400">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
                >
                  Sign up free
                </Link>
              </p>
            </div>

            {/* Google */}
            <div className="mb-4">
              <GoogleLogin
                onSuccess={handleGoogleLogin}
                onError={() => handleError("Google login failed")}
                width="480"
                shape="rectangular"
                theme={isDark ? "filled_black" : "outline"}
                text="signin_with"
                size="large"
              />
              {isGoogleSubmitting && (
                <p className="mt-2 text-center text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  Signing in with Google...
                </p>
              )}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              <span className="text-[11.5px] text-slate-400 dark:text-slate-500 tracking-widest uppercase">
                or with email
              </span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
            </div>

            {/* Fields */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className={LABEL}>
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isSubmitting || isGoogleSubmitting}
                  className={INPUT}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className={LABEL}
                    style={{ marginBottom: 0 }}
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[12px] text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isSubmitting || isGoogleSubmitting}
                  className={INPUT}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isGoogleSubmitting}
                className={`w-full py-3 mt-1 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 text-white text-[14px] font-medium tracking-wide shadow-sm transition-all duration-150 flex items-center justify-center gap-2 ${
                  isSubmitting || isGoogleSubmitting
                    ? "opacity-75 cursor-not-allowed"
                    : "hover:brightness-105 hover:shadow-md hover:shadow-blue-500/20"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            {/* Legal */}
            <p className="mt-5 text-[11.5px] text-slate-400 dark:text-slate-500 leading-relaxed text-center">
              By signing in, you agree to our{" "}
              <a
                href="/terms"
                className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                Privacy Policy
              </a>
              .
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
