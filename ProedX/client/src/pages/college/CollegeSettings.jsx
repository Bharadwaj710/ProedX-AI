import React, { useState, useEffect } from "react";
import apiClient from "../../api/apiClient";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { motion } from "framer-motion";
import { 
  Building2, MapPin, Mail, Phone, Link as LinkIcon, 
  Calendar, ShieldCheck, Save, ArrowLeft 
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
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

const CollegeSettings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  
  const [form, setForm] = useState({
    name: "",
    address: { street: "", city: "", state: "", country: "", pinCode: "" },
    establishedYear: "",
    accreditation: "",
    contact: { email: "", phone: "", website: "" },
  });

  // Fetch Existing Data
  useEffect(() => {
    const fetchCollegeData = async () => {
      if (!user || !user._id) {
        toast.error("Session expired. Please log in.");
        navigate("/login");
        return;
      }
      try {
        // Adjust this endpoint to match your backend route for fetching a specific college
        const res = await apiClient.get(`/api/college/user/${user._id}`);
        
        if (res.data && res.data.college) {
          const collegeData = res.data.college;
          setForm({
            name: collegeData.name || "",
            address: {
              street: collegeData.address?.street || "",
              city: collegeData.address?.city || "",
              state: collegeData.address?.state || "",
              country: collegeData.address?.country || "",
              pinCode: collegeData.address?.pinCode || "",
            },
            establishedYear: collegeData.establishedYear || "",
            accreditation: collegeData.accreditation || "",
            contact: {
              email: collegeData.contact?.email || "",
              phone: collegeData.contact?.phone || "",
              website: collegeData.contact?.website || "",
            },
          });
        }
      } catch (err) {
        if (err.response?.status === 404) {
          toast.error("Institution profile not found. Please complete onboarding first.");
          navigate("/college/onboarding");
        } else {
          console.error("Failed to load profile:", err);
          toast.error("Failed to load your college profile.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCollegeData();
  }, [navigate, user?._id]);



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
    setSaving(true);

    try {
      // Adjust this endpoint to match your backend PUT route
      const res = await apiClient.put(`/api/college/update/${user._id}`, form);
      
      if (res.data.success) {
        toast.success("Profile updated successfully!");
        
        // Optionally update local storage if user name was changed
        const updatedUser = { ...user, name: form.name };
        localStorage.setItem("user", JSON.stringify(updatedUser));
      } else {
        toast.error(res.data.message || "Failed to update profile.");
      }
    } catch (err) {
      console.error("Update error:", err);
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex flex-col items-center justify-center transition-colors duration-200">
        <div className="w-8 h-8 border-2 border-slate-300 dark:border-slate-800 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 font-sans text-slate-900 dark:text-slate-100 py-10 px-6 sm:px-10 relative overflow-hidden transition-colors duration-200">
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

      <div className="max-w-4xl mx-auto">
        
        {/* --- Header --- */}
        <motion.div {...fadeUp} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-1">
              Institution Settings
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage your public profile, contact info, and accreditation details.
            </p>
          </div>
          <button 
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-navy-850 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors shadow-sm w-fit"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
        </motion.div>

        {/* --- Main Form Card --- */}
        <motion.form 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.75)] overflow-hidden flex flex-col"
          onSubmit={handleSubmit}
        >
          <div className="p-6 sm:p-8 space-y-10">
            
            {/* Section 1: Core Details */}
            <section>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <Building2 size={16} className="text-slate-400" /> Core Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className={labelClass}>College / University Name *</label>
                  <div className="relative">
                    <Building2 size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input name="name" value={form.name} onChange={handleChange} className={inputClass} required />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Established Year</label>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input name="establishedYear" type="number" value={form.establishedYear} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Accreditation</label>
                  <div className="relative">
                    <ShieldCheck size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input name="accreditation" value={form.accreditation} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Contact */}
            <section>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <Mail size={16} className="text-slate-400" /> Official Contact
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>Official Email</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input name="contact.email" type="email" value={form.contact.email} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input name="contact.phone" value={form.contact.phone} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Website URL</label>
                  <div className="relative">
                    <LinkIcon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input name="contact.website" value={form.contact.website} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Location */}
            <section>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <MapPin size={16} className="text-slate-400" /> Location Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Street Address</label>
                  <div className="relative">
                    <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input name="address.street" value={form.address.street} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>City</label>
                  <input name="address.city" value={form.address.city} onChange={handleChange} className={`${inputClass} pl-4`} />
                </div>
                <div>
                  <label className={labelClass}>State / Province</label>
                  <input name="address.state" value={form.address.state} onChange={handleChange} className={`${inputClass} pl-4`} />
                </div>
                <div>
                  <label className={labelClass}>Country</label>
                  <input name="address.country" value={form.address.country} onChange={handleChange} className={`${inputClass} pl-4`} />
                </div>
                <div>
                  <label className={labelClass}>Postal / Zip Code</label>
                  <input name="address.pinCode" value={form.address.pinCode} onChange={handleChange} className={`${inputClass} pl-4`} />
                </div>
              </div>
            </section>

          </div>

          {/* --- Action Footer --- */}
          <div className="bg-slate-50 dark:bg-navy-900/80 border-t border-slate-200/80 dark:border-slate-800 px-6 sm:px-8 py-5 flex items-center justify-end">
            <button
              type="submit"
              disabled={saving}
              className={`inline-flex items-center justify-center gap-2 px-8 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-sm min-w-[160px]
                ${saving ? "bg-blue-400 cursor-wait" : "bg-blue-600 hover:bg-blue-700 hover:shadow hover:-translate-y-0.5"}
              `}
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><Save size={16} /> Save Changes</>
              )}
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
};

export default CollegeSettings;