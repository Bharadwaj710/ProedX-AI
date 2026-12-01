import { useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { handleError, handleSuccess } from "../../utils/api";
import apiClient from "../../api/apiClient";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { GoogleLogin } from "@react-oauth/google";
import { useTheme } from "../../context/ThemeContext";
import ThemeToggle from "../../components/ThemeToggle";

const EASE = [0.32, 0.72, 0, 1];

// ─── Animated skill bars ──────────────────────────────
const BARS = [
  { label: "DSA",         pct: 82, delay: 0.6 },
  { label: "System Design", pct: 67, delay: 0.75 },
  { label: "Interviews",  pct: 91, delay: 0.9 },
  { label: "Confidence",  pct: 74, delay: 1.05 },
];

// ─── Floating metric pills ────────────────────────────
const PILLS = [
  { text: "+42% Interview Confidence", x: "8%",  y: "18%", delay: 1.4 },
  { text: "+3× Placement Readiness",   x: "52%", y: "12%", delay: 1.6 },
  { text: "Top 10% Performer",         x: "18%", y: "78%", delay: 1.8 },
];

// ─── AI node graph points ─────────────────────────────
const NODES = [
  { cx: 80,  cy: 310 },
  { cx: 160, cy: 255 },
  { cx: 250, cy: 285 },
  { cx: 330, cy: 210 },
  { cx: 410, cy: 175 },
  { cx: 490, cy: 130 },
];

function buildPath(pts) {
  return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.cx} ${p.cy}`).join(" ");
}

/** ─── Register Illustration Panel ─── */
function RegisterIllustration() {
  return (
    <div className="hidden lg:flex flex-col justify-between h-full p-14 bg-gradient-to-br from-[#1a3af7] via-[#3b33d5] to-[#7c3aed] relative overflow-hidden text-white">
      {/* Decorative blobs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-violet-400/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-300/10 rounded-full blur-[60px] pointer-events-none" />

      {/* Dot grid texture */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none">
        <defs>
          <pattern id="dots-reg" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots-reg)" />
      </svg>

      {/* Branding */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
        <Link to="/" className="flex items-center gap-2 mb-2 group w-fit">
          <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 2L14 5.5V10.5L8 14L2 10.5V5.5L8 2Z" fill="white" opacity="0.9"/>
            </svg>
          </div>
          <span className="text-lg font-semibold tracking-tight text-white/95 group-hover:text-white transition-colors">Proedx AI</span>
        </Link>
        <h2 className="text-4xl font-semibold leading-tight tracking-tight mt-6">
          Prepare smarter.<br />
          <span className="text-blue-200">Get hired faster.</span>
        </h2>
        <p className="mt-4 text-sm text-white/70 leading-relaxed max-w-xs">
          AI-powered career platform helping students assess skills, practice real interviews, and track job readiness.
        </p>
      </motion.div>

      {/* SVG chart illustration */}
      <div className="relative flex-1 flex items-center justify-center my-6">
        {PILLS.map((pill, i) => (
          <motion.div key={i} className="absolute z-20 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white whitespace-nowrap"
            style={{ left: pill.x, top: pill.y }} initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: [0, -6, 0], scale: 1 }}
            transition={{ opacity: { delay: pill.delay, duration: 0.5 }, scale: { delay: pill.delay, duration: 0.5 }, y: { delay: pill.delay + 0.5, duration: 5 + i, repeat: Infinity, ease: "easeInOut" } }}>
            ✦ {pill.text}
          </motion.div>
        ))}
        <svg viewBox="0 0 560 370" className="w-full max-w-[540px] relative z-10" style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#93c5fd" /><stop offset="100%" stopColor="#c4b5fd" /></linearGradient>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#818cf8" stopOpacity="0.35" /><stop offset="100%" stopColor="#818cf8" stopOpacity="0" /></linearGradient>
            <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a5b4fc" /><stop offset="100%" stopColor="#7c3aed" /></linearGradient>
            <filter id="glow-reg"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          {[0,1,2,3].map(i => <line key={i} x1="60" y1={100 + i * 60} x2="520" y2={100 + i * 60} stroke="white" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="4 6" />)}
          <motion.path d={`${buildPath(NODES)} L ${NODES[NODES.length-1].cx} 340 L ${NODES[0].cx} 340 Z`} fill="url(#areaGrad)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0, duration: 1.2 }} />
          <motion.path d={buildPath(NODES)} fill="none" stroke="url(#lineGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow-reg)" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: 0.5, duration: 1.8, ease: EASE }} />
          {NODES.map((n, i) => (
            <motion.g key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.0 + i * 0.12, duration: 0.35 }}>
              <motion.circle cx={n.cx} cy={n.cy} r={10} fill="white" fillOpacity={0.12} animate={{ r: [10, 14, 10] }} transition={{ delay: i * 0.3, duration: 3, repeat: Infinity, ease: "easeInOut" }} />
              <circle cx={n.cx} cy={n.cy} r={5} fill="white" />
              <circle cx={n.cx} cy={n.cy} r={2.5} fill="#6366f1" />
            </motion.g>
          ))}
          <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 2.0, duration: 0.5, ease: [0.34, 1.4, 0.64, 1] }}>
            <circle cx={490} cy={130} r={22} fill="#fbbf24" fillOpacity="0.2" />
            <text x={490} y={137} textAnchor="middle" fontSize="22" fill="#fde68a">🏆</text>
          </motion.g>
          {BARS.map((bar, i) => {
            const bx = 320; const by = 225 + i * 30; const maxW = 160;
            return (
              <g key={i}>
                <text x={bx} y={by + 11} fontSize="9" fill="white" fillOpacity="0.55" fontFamily="monospace">{bar.label}</text>
                <rect x={bx + 72} y={by + 2} width={maxW} height={8} rx={4} fill="white" fillOpacity="0.12" />
                <motion.rect x={bx + 72} y={by + 2} height={8} rx={4} fill="url(#barGrad)" initial={{ width: 0 }} animate={{ width: (bar.pct / 100) * maxW }} transition={{ delay: bar.delay, duration: 1.0, ease: EASE }} />
                <motion.text x={bx + 72 + (bar.pct / 100) * maxW + 6} y={by + 11} fontSize="9" fill="white" fillOpacity="0.7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: bar.delay + 0.8 }}>{bar.pct}%</motion.text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

const INPUT = "w-full px-4 py-3 text-[14px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-150 disabled:cursor-not-allowed disabled:bg-slate-50 dark:disabled:bg-navy-900 disabled:text-slate-500";
const LABEL = "block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5";

const Register = () => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "", role: "student" });
  const [passwordError, setPasswordError] = useState("");
  const [confirmError,  setConfirmError]  = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{4,}$/;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "password") {
      setPasswordError(!passwordRegex.test(value) ? "Must include uppercase, lowercase, number & special character." : "");
      if (formData.confirmPassword) { setConfirmError(formData.confirmPassword !== value ? "Passwords do not match." : ""); }
    }
    if (name === "confirmPassword") { setConfirmError(value !== formData.password ? "Passwords do not match." : ""); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting || isGoogleSubmitting) return;
    const { name, email, password, confirmPassword } = formData;
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) { handleError("All fields are required"); return; }
    if (password !== confirmPassword) { setConfirmError("Passwords do not match"); return; }
    if (passwordError) { handleError("Fix the password error"); return; }

    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      const response = await apiClient.post(`/auth/signup`, { name, email, password, role: "student" });
      const result = response.data;
      if (result.success) {
        if (result.user && result.user.imageUrl) { localStorage.setItem("user", JSON.stringify({ ...result.user, imageUrl: result.user.imageUrl })); }
        else { localStorage.setItem("user", JSON.stringify(result.user)); }
        handleSuccess(result.message || "Registration successful!");
        setTimeout(() => navigate("/login"), 1500);
      } else {
        handleError(result.message || "Registration failed");
        submitLockRef.current = false;
        setIsSubmitting(false);
      }
    } catch (err) {
      handleError(err.message || "Registration failed");
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignup = async (credentialResponse) => {
    if (submitLockRef.current || isSubmitting || isGoogleSubmitting) return;
    const token = credentialResponse.credential;
    submitLockRef.current = true;
    setIsGoogleSubmitting(true);
    try {
      const response = await apiClient.post(`/auth/google-signup`, { token });
      const data = response.data;
      if (data.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.jwtToken);
        handleSuccess(data.message || "Signup successful!");
        setTimeout(() => navigate("/student/dashboard"), 1500);
      } else {
        handleError(data.message || "Signup failed");
        submitLockRef.current = false;
        setIsGoogleSubmitting(false);
      }
    } catch (err) {
      handleError("Something went wrong during Google signup");
      submitLockRef.current = false;
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex overflow-hidden">
      <ToastContainer position="top-right" autoClose={3000} theme={isDark ? "dark" : "light"} />
      <div className="hidden lg:block" style={{ width: "38%", minWidth: 380, flexShrink: 0 }}>
        <RegisterIllustration />
      </div>
      <div className="flex-1 min-h-screen bg-white dark:bg-navy-950 flex flex-col overflow-y-auto relative transition-colors duration-200">
        <div className="flex items-center justify-between lg:justify-end px-6 pt-5">
          <Link to="/" className="lg:hidden text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Proedx<span className="text-blue-600 dark:text-blue-500">.</span>
          </Link>
          <ThemeToggle />
        </div>
        <div className="flex-1 flex items-center justify-center px-6 py-8">
          <motion.div className="w-full max-w-[480px]" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}>
            <div className="mb-7">
              <h1 className="text-[26px] font-semibold text-slate-900 dark:text-slate-100 tracking-tight leading-snug">Create your account</h1>
              <p className="mt-1.5 text-[13.5px] text-slate-500 dark:text-slate-400">Already have an account? <Link to="/login" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors">Sign in</Link></p>
            </div>
            <div className="mb-4">
              <GoogleLogin onSuccess={handleGoogleSignup} onError={() => console.log("Google Signup Failed")} width="480" shape="rectangular" theme={isDark ? "filled_black" : "outline"} text="signup_with" size="large" />
              {isGoogleSubmitting && <p className="mt-2 text-center text-[12px] font-medium text-slate-500 dark:text-slate-400">Creating account with Google...</p>}
            </div>
            <div className="flex items-center gap-3 mb-5"><div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" /><span className="text-[11.5px] text-slate-400 dark:text-slate-500 tracking-widest uppercase">or with email</span><div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" /></div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label htmlFor="name" className={LABEL}>Full name</label><input id="name" name="name" type="text" required placeholder="Arjun Kumar" value={formData.name} onChange={handleChange} disabled={isSubmitting || isGoogleSubmitting} className={INPUT} /></div>
              <div><label htmlFor="email" className={LABEL}>Email address</label><input id="email" name="email" type="email" required placeholder="you@example.com" value={formData.email} onChange={handleChange} disabled={isSubmitting || isGoogleSubmitting} className={INPUT} /></div>
              <div><label htmlFor="password" className={LABEL}>Password</label><input id="password" name="password" type="password" required placeholder="Create a strong password" value={formData.password} onChange={handleChange} disabled={isSubmitting || isGoogleSubmitting} className={INPUT} />{passwordError && <p className="text-[11.5px] text-red-500 dark:text-red-400 mt-1.5 leading-snug">{passwordError}</p>}</div>
              <div><label htmlFor="confirmPassword" className={LABEL}>Confirm password</label><input id="confirmPassword" name="confirmPassword" type="password" required placeholder="Re-enter password" value={formData.confirmPassword} onChange={handleChange} disabled={isSubmitting || isGoogleSubmitting} className={INPUT} />{confirmError && <p className="text-[11.5px] text-red-500 dark:text-red-400 mt-1.5">{confirmError}</p>}</div>
              <button type="submit" disabled={isSubmitting || isGoogleSubmitting} className={`w-full py-3 mt-1 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 text-white text-[14px] font-medium tracking-wide shadow-sm transition-all duration-150 flex items-center justify-center gap-2 ${isSubmitting || isGoogleSubmitting ? "opacity-75 cursor-not-allowed" : "hover:brightness-105 hover:shadow-md hover:shadow-blue-500/20"}`}>
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create account"
                )}
              </button>
            </form>
            <p className="mt-5 text-[11.5px] text-slate-400 dark:text-slate-500 leading-relaxed text-center">By creating an account, you agree to our <a href="/terms" className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">Terms of Service</a> and <a href="/privacy" className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">Privacy Policy</a>.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Register;
