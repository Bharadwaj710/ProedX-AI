import React, { useState } from "react";
import apiClient from "../../api/apiClient";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { motion } from "framer-motion";
import { 
  Building2, MapPin, Mail, Phone, Link as LinkIcon, 
  Calendar, ShieldCheck, ArrowRight, Sparkles 
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

// --- Animation Helper ---
const fadeUp = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
};

// --- Design System Classes ---
const inputClass = "w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none";
const labelClass = "block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2";

const CollegeOnboarding = () => {
  const { isDark } = useTheme();
  const [form, setForm] = useState({
    name: "",
    address: { street: "", city: "", state: "", country: "", pinCode: "" },
    establishedYear: "",
    accreditation: "",
    contact: { email: "", phone: "", website: "" },
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("address.")) {
      setForm({
        ...form,
        address: { ...form.address, [name.split(".")[1]]: value },
      });
    } else if (name.startsWith("contact.")) {
      setForm({
        ...form,
        contact: { ...form.contact, [name.split(".")[1]]: value },
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user._id) {
      toast.error("User session expired. Please log in again.");
      setLoading(false);
      return;
    }

    // Validate ObjectId format
    if (!/^[a-fA-F0-9]{24}$/.test(user._id)) {
      toast.error("Invalid user ID format.");
      setLoading(false);
      return;
    }

    try {
      const res = await apiClient.post("/api/college/onboard", {
        userId: user._id,
        ...form,
      });

      if (res.data.success && res.data.slug) {
        // Fetch updated user from backend instead of mutating localStorage manually
        const updatedUser = await apiClient.get(`/api/users/${user._id}`);
        if (updatedUser.data && updatedUser.data.user) {
          localStorage.setItem("user", JSON.stringify(updatedUser.data.user));
          toast.success("Institution onboarded successfully!");
          setTimeout(() => {
            navigate(`/college-dashboard/${res.data.slug}`);
          }, 1500);
        } else {
          toast.error("College onboarded but failed to refresh user. Try logging in again.");
        }
      } else {
        toast.error(res.data.message || "Onboarding failed.");
      }
    } catch (err) {
      console.error("Onboarding error:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to onboard institution.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 font-sans text-slate-900 dark:text-slate-100 py-12 px-6 sm:px-10 relative overflow-hidden transition-colors duration-200">
      <Toaster
        position="top-center"
        toastOptions={{
          style: isDark
            ? { background: "#0F1629", color: "#F1F5F9", border: "1px solid rgba(148,163,184,0.2)" }
            : undefined,
        }}
      />
      
      {/* Ambient Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-indigo-400/10 blur-[120px] -z-10 pointer-events-none" />

      <div className="max-w-3xl mx-auto">
        
        {/* --- Header --- */}
        <motion.div {...fadeUp} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/15 border border-blue-100 dark:border-blue-500/25 text-[11px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-widest mb-4">
            <Sparkles size={14} className="fill-current" /> Partner Network
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
            Institution Setup
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            Complete your college profile to join the Proedx network, manage students, and track hiring progress.
          </p>
        </motion.div>

        {/* --- Main Form Card --- */}
        <motion.form 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xl shadow-slate-200/40 dark:shadow-[0_24px_60px_-15px_rgba(2,6,23,0.85)] overflow-hidden flex flex-col"
          onSubmit={handleSubmit}
        >
          <div className="p-6 sm:p-10 space-y-10">
            
            {/* Section 1: Core Details */}
            <section>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <Building2 size={16} className="text-slate-400" /> Institution Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="sm:col-span-2">
                  <label className={labelClass}>College / University Name *</label>
                  <div className="relative">
                    <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Stanford University"
                      className={inputClass}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Established Year</label>
                  <div className="relative">
                    <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      name="establishedYear"
                      type="number"
                      value={form.establishedYear}
                      onChange={handleChange}
                      placeholder="e.g. 1998"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Accreditation</label>
                  <div className="relative">
                    <ShieldCheck size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      name="accreditation"
                      value={form.accreditation}
                      onChange={handleChange}
                      placeholder="e.g. NAAC A++"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Location */}
            <section>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <MapPin size={16} className="text-slate-400" /> Location
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Street Address</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      name="address.street"
                      value={form.address.street}
                      onChange={handleChange}
                      placeholder="123 University Ave"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>City</label>
                  <input
                    name="address.city"
                    value={form.address.city}
                    onChange={handleChange}
                    placeholder="City"
                    className={`${inputClass} pl-4`} // No icon for sub-fields to keep it clean
                  />
                </div>
                <div>
                  <label className={labelClass}>State / Province</label>
                  <input
                    name="address.state"
                    value={form.address.state}
                    onChange={handleChange}
                    placeholder="State"
                    className={`${inputClass} pl-4`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Country</label>
                  <input
                    name="address.country"
                    value={form.address.country}
                    onChange={handleChange}
                    placeholder="Country"
                    className={`${inputClass} pl-4`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Postal / Zip Code</label>
                  <input
                    name="address.pinCode"
                    value={form.address.pinCode}
                    onChange={handleChange}
                    placeholder="Zip Code"
                    className={`${inputClass} pl-4`}
                  />
                </div>
              </div>
            </section>

            {/* Section 3: Contact */}
            <section>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <Mail size={16} className="text-slate-400" /> Official Contact
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Official Email</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      name="contact.email"
                      type="email"
                      value={form.contact.email}
                      onChange={handleChange}
                      placeholder="admin@college.edu"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      name="contact.phone"
                      value={form.contact.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 000-0000"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Website URL</label>
                  <div className="relative">
                    <LinkIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      name="contact.website"
                      value={form.contact.website}
                      onChange={handleChange}
                      placeholder="https://www.college.edu"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </section>

          </div>

          {/* --- Action Footer --- */}
          <div className="bg-slate-50 dark:bg-navy-900/80 border-t border-slate-200/80 dark:border-slate-800 px-6 sm:px-10 py-5 flex items-center justify-end">
            <button
              type="submit"
              disabled={loading}
              className={`inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold text-white transition-all shadow-md min-w-[180px]
                ${loading ? "bg-blue-400 cursor-wait" : "bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5"}
              `}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </div>
              ) : (
                <>Save & Continue <ArrowRight size={16} /></>
              )}
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
};

export default CollegeOnboarding;