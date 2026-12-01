import React, { useState, useEffect } from "react";
import apiClient from "../../api/apiClient";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import { GraduationCap, User, Building2, MapPin, Phone, Mail, Save, FileBadge } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeContext";

const courseOptions = [
  "Bachelor of Technology (B.Tech)",
  "Bachelor of Engineering (B.E)",
  "Bachelor of Computer Applications (BCA)",
  "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
  "Bachelor of Fine Arts (BFA)",
  "Bachelor of Commerce (B.Com)",
  "Bachelor of Pharmacy (B.Pharm)",
  "Bachelor of Business Administration (BBA)",
  "Bachelor of Science (B.Sc)",
  "Bachelor of Education (B.Ed)",
];

const generateSlug = (str) => str?.toLowerCase().trim().replace(/\s+/g, "-");

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay },
});

const StudentDetails = () => {
  const student = JSON.parse(localStorage.getItem("student")) || {};
  const [form, setForm] = useState({
    rollNumber: "",
    collegecourse: "",
    branch: "",
    yearOfStudy: "",
    college: "",
    phoneNumber: "",
    address: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isDark } = useTheme();

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user?.id && !user?._id) return setLoading(false);
        const res = await apiClient.get(`/api/students/details/${user.id || user._id}`);
        
        if (res.data && Object.keys(res.data).length > 0) {
          setForm({
            rollNumber: res.data.rollNumber || "",
            collegecourse: res.data.collegecourse || "",
            branch: res.data.branch || "",
            yearOfStudy: res.data.yearOfStudy || "",
            college: res.data.college || "",
            phoneNumber: res.data.phoneNumber || "",
            address: res.data.address || "",
            skills: (res.data.skills || []).join(", ") || "",
          });
        }
      } catch (err) {
        // Silently handle if no details exist yet
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const slug = generateSlug(form.college);

      const payload = {
        ...form,
        user: user?.id || user?._id,
        skills: form.skills ? form.skills.split(",").map((s) => s.trim()).filter(Boolean) : [],
        collegeSlug: slug,
      };

      await apiClient.post("/api/students/details", payload);

      // Refetch updated student and update localStorage
      const refetchRes = await apiClient.get(`/api/students/details/${user.id || user._id}`);
      localStorage.setItem("student", JSON.stringify(refetchRes.data));

      toast.success("Academic details saved successfully");
      setTimeout(() => {
        navigate("/student/dashboard");
      }, 1000);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save details. Please try again.");
    } finally {
      setSubmitting(false);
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

  // Common input class for reusability
  const inputClass = "w-full px-4 py-2.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/70 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none";
  const labelClass = "block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2";

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 font-sans py-12 px-6 sm:px-10 transition-colors duration-200">
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar={true} theme={isDark ? "dark" : "light"} />
      
      <div className="max-w-3xl mx-auto">
        {/* --- Page Header --- */}
        <motion.div {...fadeUp(0)} className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-2">
            Academic Profile
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Complete your educational details to unlock personalized recommendations and accurately track your learning journey.
          </p>
        </motion.div>

        {/* --- Main Form Card --- */}
        <motion.form {...fadeUp(0.1)} onSubmit={handleSubmit} className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.75)] overflow-hidden flex flex-col">
          
          <div className="p-6 sm:p-10 space-y-10">
            
            {/* 1. Identity Section (Read-Only) */}
            <section>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <User size={16} className="text-slate-400" /> Identity Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Full Name</label>
                  <div className="relative">
                    <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={student.name || ""}
                      readOnly
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed select-none"
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Email Address</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={student.email || ""}
                      readOnly
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed select-none"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Academic Section */}
            <section>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <GraduationCap size={16} className="text-slate-400" /> Education Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Roll / Registration Number *</label>
                  <div className="relative">
                    <FileBadge size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      name="rollNumber"
                      value={form.rollNumber}
                      onChange={handleChange}
                      required
                      placeholder="e.g. 21BDS0101"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
                
                <div>
                  <label className={labelClass}>College / University *</label>
                  <div className="relative">
                    <Building2 size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      name="college"
                      value={form.college}
                      onChange={handleChange}
                      required
                      placeholder="Enter institution name"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Degree / Course *</label>
                  <input
                    type="text"
                    name="collegecourse"
                    value={form.collegecourse}
                    onChange={handleChange}
                    required
                    list="courses"
                    placeholder="e.g. Bachelor of Technology (B.Tech)"
                    className={inputClass}
                  />
                  <datalist id="courses">
                    {courseOptions.map((option, idx) => (
                      <option key={idx} value={option} />
                    ))}
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Branch / Major</label>
                    <input
                      type="text"
                      name="branch"
                      value={form.branch}
                      onChange={handleChange}
                      placeholder="e.g. CSE"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Year of Study</label>
                    <input
                      type="number"
                      name="yearOfStudy"
                      value={form.yearOfStudy}
                      onChange={handleChange}
                      min="1"
                      max="6"
                      placeholder="e.g. 3"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 3. Contact & Location Section */}
            <section>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <MapPin size={16} className="text-slate-400" /> Contact Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      name="phoneNumber"
                      value={form.phoneNumber}
                      onChange={handleChange}
                      placeholder="+1 (555) 000-0000"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-2">
                  <label className={labelClass}>Current Address</label>
                  <input
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Street, City, State, Zip"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

          </div>

          {/* --- Action Footer --- */}
          <div className="bg-slate-50 dark:bg-navy-900/80 border-t border-slate-200/80 dark:border-slate-800 px-6 sm:px-10 py-5 flex items-center justify-end">
            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl text-sm font-bold text-white transition-all shadow-sm min-w-[160px]
                ${submitting ? "bg-blue-400 cursor-wait" : "bg-blue-600 hover:bg-blue-700 hover:shadow hover:-translate-y-0.5"}
              `}
            >
              {submitting ? (
                "Saving..."
              ) : (
                <><Save size={16} /> Save Profile</>
              )}
            </button>
          </div>

        </motion.form>
      </div>
    </div>
  );
};

export default StudentDetails;