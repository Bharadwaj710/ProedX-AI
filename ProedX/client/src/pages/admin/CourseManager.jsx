import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import apiClient from "../../api/apiClient";
import { fetchCourses, createCourse, deleteCourse, updateCourse } from "../../services/api";
import CourseEditModal from "./CourseEditModal";
import { toast } from "react-toastify";
import { ensureAbsoluteUrl } from "../../utils/urlHelper";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, Trash2, ChevronUp, ChevronDown, Sparkles, BookOpen, X,
  Video, FileText, Target, Briefcase, GraduationCap, Clock, Edit3, CheckCircle, UploadCloud
} from "lucide-react";

// --- Animation Helper ---
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay },
});

const inputClass = "w-full px-4 py-2.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none";
const labelClass = "block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2";

const LEVEL_OPTIONS = ["Beginner", "Intermediate", "Proficient"];

const SUGGEST_API_URL = `${process.env.REACT_APP_AI_SERVICE_URL || "http://localhost:8000"}/suggest-course-metadata`;

const initialFormState = {
  title: "", description: "", durationWeeks: 1, level: "Beginner",
  domain: "", idealRoles: [], skillsCovered: [], challengesAddressed: [],
  modules: [{ title: "", content: "", resources: [], pdfs: [], lessons: [] }],
};

const CourseManager = () => {
  const [courses, setCourses] = useState([]);
  const [editCourse, setEditCourse] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [form, setForm] = useState({ ...initialFormState });

  const [inputFields, setInputFields] = useState({ idealRole: "", skill: "", challenge: "" });

  const [suggesting, setSuggesting] = useState(false);
  const [suggestionsLoaded, setSuggestionsLoaded] = useState(false);
  const [suggested, setSuggested] = useState({ domain: "", idealRoles: [], skillsCovered: [], challengesAddressed: [] });
  const [removedSuggestions, setRemovedSuggestions] = useState({ idealRoles: [], skillsCovered: [], challengesAddressed: [] });

  const fileInputRefs = useRef([]);
  const [pendingPdfs, setPendingPdfs] = useState({});
  const [aiInterviewEnabled, setAiInterviewEnabled] = useState(false);

  const loadCourses = async () => {
    const res = await fetchCourses();
    const sortedCourses = res.data.sort((a, b) => b._id.localeCompare(a._id));
    setCourses(sortedCourses);
  };

  useEffect(() => { loadCourses(); }, []);

  useEffect(() => {
    const weeks = parseInt(form.durationWeeks, 10);
    if (!weeks || weeks < 1) return;
    setForm((f) => ({
      ...f,
      modules: Array.from({ length: weeks }, (_, i) => f.modules[i] || { title: "", content: "", resources: [], pdfs: [], lessons: [] }),
    }));
  }, [form.durationWeeks]);

  // --- Multi-value handlers ---
  const addToArrayField = (field, value) => {
    const values = value.split(",").map((v) => v.trim()).filter(Boolean);
    if (!values.length) return;
    setForm((prev) => ({ ...prev, [field]: Array.from(new Set([...(prev[field] || []), ...values])) }));
    setInputFields((prev) => ({ ...prev, [field.slice(0, -1)]: "" }));
  };

  const removeFromArrayField = (field, idx) => {
    setForm((prev) => ({ ...prev, [field]: prev[field].filter((_, i) => i !== idx) }));
  };

  // --- Main create handler ---
  const handleCreate = async () => {
    let submissionForm = JSON.parse(JSON.stringify(form));
    const pendingFields = [
      { field: "idealRoles", key: "idealRole" },
      { field: "skillsCovered", key: "skill" },
      { field: "challengesAddressed", key: "challenge" },
    ];

    for (const { field, key } of pendingFields) {
      const values = (inputFields[key] || "").split(",").map((v) => v.trim()).filter(Boolean);
      if (values.length) submissionForm[field] = Array.from(new Set([...(submissionForm[field] || []), ...values]));
    }

    const aiFields = ["idealRoles", "skillsCovered", "challengesAddressed"];
    for (const field of aiFields) {
      if (!Array.isArray(submissionForm[field]) || submissionForm[field].length === 0) {
        return toast.error("All AI fields (Roles, Skills, Challenges) are required and must have at least one value.");
      }
    }

    if (!submissionForm.title || !submissionForm.description || !submissionForm.durationWeeks || !submissionForm.domain) {
      return toast.error("Title, Description, Duration, and Domain are required.");
    }

    if (!submissionForm.modules || submissionForm.modules.length === 0) {
      return toast.error("At least one module is required.");
    }

    for (let i = 0; i < submissionForm.modules.length; i++) {
      const mod = submissionForm.modules[i];
      if (!mod.title) return toast.error(`Module ${i + 1}: Title is required.`);
      if (!mod.lessons || mod.lessons.length === 0) return toast.error(`Module ${i + 1}: At least one lesson is required.`);
      for (let j = 0; j < mod.lessons.length; j++) {
        const lesson = mod.lessons[j];
        if (!lesson.title) return toast.error(`Module ${i + 1}, Lesson ${j + 1}: Title is required.`);
        if (!lesson.videoUrl) return toast.error(`Module ${i + 1}, Lesson ${j + 1}: Video URL is required.`);
      }
    }

    try {
      const pdfUploads = [];
      for (let modIdx = 0; modIdx < submissionForm.modules.length; modIdx++) {
        const mod = submissionForm.modules[modIdx];
        for (let lessonIdx = 0; lessonIdx < (mod.lessons?.length || 0); lessonIdx++) {
          const pendingKey = `${modIdx}-${lessonIdx}`;
          if (pendingPdfs[pendingKey]) {
            const formData = new FormData();
            formData.append("pdf", pendingPdfs[pendingKey]);
            pdfUploads.push(
              apiClient.post(`/api/upload/pdf`, formData).then((res) => ({ modIdx, lessonIdx, name: res.data.name, url: res.data.url }))
            );
          }
        }
      }

      const uploadedPdfs = await Promise.all(pdfUploads);

      const modulesWithPdfs = submissionForm.modules.map((mod, modIdx) => ({
        ...mod,
        lessons: (mod.lessons || []).map((lesson, lessonIdx) => {
          const found = uploadedPdfs.find((pdf) => pdf.modIdx === modIdx && pdf.lessonIdx === lessonIdx);
          if (found) return { ...lesson, resources: [...(lesson.resources || []), { name: found.name, url: found.url }] };
          return lesson;
        }),
      }));

      const weeks = modulesWithPdfs.map((mod, idx) => ({
        weekNumber: idx + 1,
        modules: [{ title: mod.title, content: mod.content, lessons: mod.lessons, resources: mod.resources || [] }],
      }));

      const payload = { ...submissionForm, durationWeeks: parseInt(submissionForm.durationWeeks, 10), weeks, aiInterviewEnabled };
      delete payload.modules;

      await createCourse(payload);
      toast.success("Course created!");

      await apiClient.post("/api/notifications", {
        type: "admin_course_add",
        message: `New course added: ${submissionForm.title}. Please generate quiz and transcript.`,
        forRole: "admin",
        userId: null,
      });
      toast.info(`Please generate quiz and transcript for "${submissionForm.title}".`);

      await loadCourses();

      // Reset
      setForm({ ...initialFormState });
      setInputFields({ idealRole: "", skill: "", challenge: "" });
      setPendingPdfs({});
      setSuggestionsLoaded(false);
      setSuggested({ domain: "", idealRoles: [], skillsCovered: [], challengesAddressed: [] });
      setRemovedSuggestions({ idealRoles: [], skillsCovered: [], challengesAddressed: [] });
      setFormKey((prev) => prev + 1);
    } catch (err) {
      toast.error("Failed to create course. Please check the console for details.");
      console.error(err);
    }
  };

  const handlePdfSelect = (modIdx, lessonIdx, file) => {
    if (!file) return;
    setPendingPdfs((prev) => ({ ...prev, [`${modIdx}-${lessonIdx}`]: file }));
  };

  const handleRemovePendingPdf = (modIdx, lessonIdx) => {
    setPendingPdfs((prev) => {
      const updated = { ...prev };
      delete updated[`${modIdx}-${lessonIdx}`];
      return updated;
    });
  };

  const handleModuleChange = (index, key, value) => {
    const updated = [...form.modules];
    updated[index][key] = value;
    setForm({ ...form, modules: updated });
  };

  const addModule = () => setForm({ ...form, modules: [...form.modules, { title: "", content: "", resources: [], pdfs: [], lessons: [] }] });
  const removeModule = (idx) => setForm({ ...form, modules: form.modules.filter((_, i) => i !== idx) });
  const moveModule = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= form.modules.length) return;
    const updated = [...form.modules];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    setForm({ ...form, modules: updated });
  };

  const addLesson = (modIdx) => {
    setForm((f) => {
      const modules = [...f.modules];
      modules[modIdx].lessons = modules[modIdx].lessons || [];
      modules[modIdx].lessons.push({ title: "", videoUrl: "", duration: "", resources: [] });
      return { ...f, modules };
    });
  };
  const removeLesson = (modIdx, lessonIdx) => {
    setForm((f) => {
      const modules = [...f.modules];
      modules[modIdx].lessons.splice(lessonIdx, 1);
      return { ...f, modules };
    });
  };
  const moveLesson = (modIdx, fromIdx, toIdx) => {
    const lessons = [...form.modules[modIdx].lessons];
    if (toIdx < 0 || toIdx >= lessons.length) return;
    const [moved] = lessons.splice(fromIdx, 1);
    lessons.splice(toIdx, 0, moved);
    const modules = [...form.modules];
    modules[modIdx].lessons = lessons;
    setForm({ ...form, modules });
  };
  const handleLessonChange = (modIdx, lessonIdx, key, value) => {
    setForm((f) => {
      const modules = [...f.modules];
      modules[modIdx].lessons[lessonIdx][key] = value;
      return { ...f, modules };
    });
  };

  const handleSuggestMetadata = async () => {
    if (suggestionsLoaded) return;
    if (!form.title.trim() || !form.description.trim()) {
      return toast.error("Enter course title and description first.");
    }
    setSuggesting(true);
    try {
      const res = await axios.post(SUGGEST_API_URL, { title: form.title, description: form.description });
      const { domain, idealRoles, skillsCovered, challengesAddressed } = res.data || {};
      setSuggested({
        domain: domain || "",
        idealRoles: Array.isArray(idealRoles) ? idealRoles : [],
        skillsCovered: Array.isArray(skillsCovered) ? skillsCovered : [],
        challengesAddressed: Array.isArray(challengesAddressed) ? challengesAddressed : [],
      });
      setSuggestionsLoaded(true);
      toast.success("AI Suggestions loaded successfully.");
    } catch (err) {
      toast.error("Failed to fetch suggestions");
    } finally {
      setSuggesting(false);
    }
  };

  useEffect(() => {
    if (!form.title && !form.description) {
      setSuggestionsLoaded(false);
      setSuggested({ domain: "", idealRoles: [], skillsCovered: [], challengesAddressed: [] });
      setRemovedSuggestions({ idealRoles: [], skillsCovered: [], challengesAddressed: [] });
    }
  }, [form.title, form.description]);

  const autofillField = (field) => {
    if (field === "domain" && suggested.domain) {
      setForm((f) => ({ ...f, domain: suggested.domain }));
    } else {
      if (suggested[field]?.length) {
        const keyMap = { idealRoles: "idealRole", skillsCovered: "skill", challengesAddressed: "challenge" };
        const key = keyMap[field];
        const current = inputFields[key] ? inputFields[key].split(",").map((v) => v.trim()).filter(Boolean) : [];
        const alreadyInForm = form[field] || [];
        const newSuggestions = suggested[field].filter((s) => !current.includes(s) && !alreadyInForm.includes(s));
        setInputFields((f) => ({ ...f, [key]: Array.from(new Set([...current, ...newSuggestions])).join(", ") }));
      }
    }
  };

  const addSuggestionToInput = (field, value) => {
    const keyMap = { idealRoles: "idealRole", skillsCovered: "skill", challengesAddressed: "challenge" };
    const key = keyMap[field];
    const current = inputFields[key] ? inputFields[key].split(",").map((v) => v.trim()).filter(Boolean) : [];
    const alreadyInForm = form[field] || [];
    if (!current.includes(value) && !alreadyInForm.includes(value)) {
      setInputFields((f) => ({ ...f, [key]: current.length > 0 ? `${f[key]}, ${value}` : value }));
    }
  };

  const removeSuggestionFromInput = (field, value) => {
    const keyMap = { idealRoles: "idealRole", skillsCovered: "skill", challengesAddressed: "challenge" };
    const key = keyMap[field];
    setInputFields((f) => ({ ...f, [key]: f[key].split(",").map((v) => v.trim()).filter((v) => v && v !== value).join(", ") }));
  };

  const removeSuggested = (field, value) => {
    setSuggested((prev) => ({ ...prev, [field]: prev[field].filter((r) => r !== value) }));
    setRemovedSuggestions((prev) => ({ ...prev, [field]: [...prev[field], value] }));
  };

  const restoreSuggestion = (field, value) => {
    setRemovedSuggestions((prev) => ({ ...prev, [field]: prev[field].filter((r) => r !== value) }));
    setSuggested((prev) => ({ ...prev, [field]: [...prev[field], value] }));
  };

  const addAllFromInput = (field) => {
    const key = field === "idealRoles" ? "idealRole" : field === "skillsCovered" ? "skill" : "challenge";
    const values = (inputFields[key] || "").split(",").map((v) => v.trim()).filter(Boolean);
    if (!values.length) return;
    setForm((prev) => ({ ...prev, [field]: Array.from(new Set([...(prev[field] || []), ...values])) }));
    setInputFields((prev) => ({ ...prev, [key]: "" }));
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    try {
      await deleteCourse(id);
      await loadCourses();
      toast.success("Course deleted!");
    } catch (err) { toast.error("Failed to delete course"); }
  };

  return (
    <div key={formKey} className="space-y-8 pb-10">
      
      {/* ─── CREATE COURSE BUILDER ─── */}
      <motion.div {...fadeUp(0)} className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-navy-900/70 flex items-center gap-3">
          <div className="p-2 bg-blue-600 text-white rounded-lg"><BookOpen size={18}/></div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Course Builder</h2>
        </div>

        <div className="p-6 sm:p-8 space-y-10">
          
          {/* SECTION 1: Basic Info */}
          <section>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <BookOpen size={16} className="text-slate-400 dark:text-slate-500"/> Basic Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className={labelClass}>Course Title *</label>
                <input className={inputClass} placeholder="Enter a clear, descriptive title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Course Description *</label>
                <textarea className={`${inputClass} min-h-[100px] resize-y`} placeholder="Summarize what the student will learn..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className={labelClass}>Duration (Weeks) *</label>
                <input type="number" min={1} className={inputClass} value={form.durationWeeks} onChange={(e) => setForm({ ...form, durationWeeks: Math.max(1, parseInt(e.target.value) || 1) })} />
              </div>
              <div>
                <label className={labelClass}>Difficulty Level *</label>
                <select className={inputClass} value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                  {LEVEL_OPTIONS.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* SECTION 2: AI Metadata */}
          <section>
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-5">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Target size={16} className="text-slate-400 dark:text-slate-500"/> AI Targeting & Metadata
              </h3>
              <button 
                type="button" onClick={handleSuggestMetadata} disabled={suggesting || suggestionsLoaded}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <Sparkles size={14} className={suggesting ? "animate-pulse text-yellow-300" : "text-yellow-400"}/> 
                {suggesting ? "Generating..." : suggestionsLoaded ? "Metadata Generated" : "Auto-Suggest Tags"}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8">
              {/* Domain */}
              <div>
                <label className={labelClass}>Primary Domain *</label>
                <div className="flex gap-3">
                  <input className={inputClass} placeholder="e.g. Technology and Innovation" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} />
                  <button type="button" onClick={() => autofillField("domain")} disabled={!suggested.domain} className="px-5 bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-200 font-bold text-sm rounded-xl hover:bg-slate-200 dark:hover:bg-navy-750 disabled:opacity-50 transition-colors whitespace-nowrap">Auto-fill</button>
                </div>
                {suggested.domain && (
                  <div className="mt-2"><span onClick={() => setForm({ ...form, domain: suggested.domain })} className="inline-flex px-3 py-1 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-md cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-500/25 border border-blue-100 dark:border-blue-500/30 transition-colors">Suggested: {suggested.domain}</span></div>
                )}
              </div>

              {/* Multi-value fields generator */}
              {[
                { id: "idealRoles", label: "Ideal Roles", icon: Briefcase, stateKey: "idealRole" },
                { id: "skillsCovered", label: "Core Skills", icon: Target, stateKey: "skill" },
                { id: "challengesAddressed", label: "Challenges Addressed", icon: FileText, stateKey: "challenge" }
              ].map((field) => (
                <div key={field.id} className="bg-slate-50/50 dark:bg-navy-900/50 p-5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200 mb-3"><field.icon size={14} className="text-slate-400 dark:text-slate-500"/> {field.label} *</label>
                  
                  <div className="flex gap-3 mb-3">
                    <input 
                      className={inputClass} 
                      placeholder="Add items separated by commas and press Enter..." 
                      value={inputFields[field.stateKey]} 
                      onChange={(e) => setInputFields((f) => ({ ...f, [field.stateKey]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addAllFromInput(field.id); } }}
                    />
                    <button type="button" onClick={() => autofillField(field.id)} disabled={!suggested[field.id]?.length} className="px-5 bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-200 font-bold text-sm rounded-xl hover:bg-slate-200 dark:hover:bg-navy-750 disabled:opacity-50 transition-colors whitespace-nowrap">Add All AI</button>
                  </div>

                  {/* Active Inputs (Pending Enter) */}
                  {inputFields[field.stateKey] && inputFields[field.stateKey].split(",").filter(Boolean).map((val, idx) => (
                    <span key={`input-${idx}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-navy-800 border border-blue-200 dark:border-blue-500/40 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-lg mr-2 mb-2 shadow-sm">
                      {val.trim()}
                      <button type="button" onClick={() => removeSuggestionFromInput(field.id, val.trim())} className="text-blue-400 hover:text-red-500 transition-colors"><X size={14}/></button>
                    </span>
                  ))}

                  {/* Officially Added Tags */}
                  {form[field.id].map((val, idx) => (
                    <span key={`added-${idx}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg mr-2 mb-2 shadow-sm">
                      {val}
                      <button type="button" onClick={() => removeFromArrayField(field.id, idx)} className="text-blue-200 hover:text-white transition-colors"><Trash2 size={12}/></button>
                    </span>
                  ))}

                  {/* AI Suggestions (Ghost) */}
                  {suggested[field.id]?.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-slate-800">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-2">AI Suggestions</p>
                      <div className="flex flex-wrap gap-2">
                        {[...new Set(suggested[field.id])].filter(v => !(form[field.id]||[]).includes(v) && !(inputFields[field.stateKey]||"").split(",").map(x=>x.trim()).includes(v)).map((val, idx) => (
                          <span key={`sugg-${idx}`} onClick={() => addSuggestionToInput(field.id, val)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-navy-800 border border-dashed border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-lg cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group">
                            <Plus size={12} className="text-slate-400 group-hover:text-blue-500"/> {val}
                            <button type="button" onClick={(e) => { e.stopPropagation(); removeSuggested(field.id, val); }} className="ml-1 text-slate-300 dark:text-slate-500 hover:text-red-500 transition-colors"><X size={12}/></button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Removed Suggestions */}
                  {removedSuggestions[field.id]?.length > 0 && (
                    <div className="mt-2 pt-2 flex flex-wrap gap-2 opacity-60 hover:opacity-100 transition-opacity">
                      {removedSuggestions[field.id].map((val, idx) => (
                        <span key={`rem-${idx}`} onClick={() => restoreSuggestion(field.id, val)} className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-100 dark:bg-navy-800 text-slate-500 dark:text-slate-400 text-[10px] font-medium rounded cursor-pointer hover:bg-slate-200 dark:hover:bg-navy-750">
                          {val} <ChevronUp size={10}/>
                        </span>
                      ))}
                    </div>
                  )}

                </div>
              ))}
            </div>
          </section>

          {/* SECTION 3: Curriculum Builder */}
          <section>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <GraduationCap size={16} className="text-slate-400 dark:text-slate-500"/> Syllabus Builder
            </h3>
            
            <div className="space-y-6">
              {form.modules.map((mod, modIdx) => (
                <div key={modIdx} className="bg-slate-50 dark:bg-navy-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 relative group">
                  
                  {/* Module Controls */}
                  <div className="absolute top-4 right-4 flex items-center gap-1 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    <button disabled={modIdx===0} onClick={() => moveModule(modIdx, modIdx - 1)} className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-30"><ChevronUp size={14}/></button>
                    <button disabled={modIdx===form.modules.length-1} onClick={() => moveModule(modIdx, modIdx + 1)} className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-30"><ChevronDown size={14}/></button>
                    {form.modules.length > 1 && (
                      <button onClick={() => removeModule(modIdx)} className="p-1.5 text-slate-400 hover:text-red-500 border-l border-slate-100 dark:border-slate-700"><Trash2 size={14}/></button>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-blue-900 dark:text-blue-400 mb-4">Week {modIdx + 1} Module</h4>
                  
                  <div className="grid grid-cols-1 gap-4 mb-5">
                    <input className={inputClass} placeholder="Module Title (e.g. Introduction to CSS)" value={mod.title} onChange={(e) => handleModuleChange(modIdx, "title", e.target.value)} />
                    <textarea className={`${inputClass} min-h-[60px]`} placeholder="Brief description of this module..." value={mod.content} onChange={(e) => handleModuleChange(modIdx, "content", e.target.value)} />
                  </div>

                  {/* Lessons inside Module */}
                  <div className="pl-4 border-l-2 border-slate-200/60 dark:border-slate-700/80 space-y-3">
                    <h5 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Lessons</h5>
                    {mod.lessons?.length > 0 ? (
                      mod.lessons.map((lesson, lessonIdx) => (
                        <div key={lessonIdx} className="bg-white dark:bg-navy-850 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 relative group/lesson shadow-sm">
                          
                          {/* Lesson Controls */}
                          <div className="absolute top-3 right-3 flex items-center gap-1">
                            <button disabled={lessonIdx===0} onClick={() => moveLesson(modIdx, lessonIdx, lessonIdx - 1)} className="p-1 text-slate-300 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-30"><ChevronUp size={14}/></button>
                            <button disabled={lessonIdx===mod.lessons.length-1} onClick={() => moveLesson(modIdx, lessonIdx, lessonIdx + 1)} className="p-1 text-slate-300 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-30"><ChevronDown size={14}/></button>
                            <button onClick={() => removeLesson(modIdx, lessonIdx)} className="p-1 text-slate-300 dark:text-slate-500 hover:text-red-500 ml-1"><Trash2 size={14}/></button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-20">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Title *</label>
                              <input className="w-full text-sm bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 border-b border-slate-200 dark:border-slate-700 py-1.5 focus:border-blue-500 outline-none transition-colors" placeholder="Lesson name" value={lesson.title} onChange={(e) => handleLessonChange(modIdx, lessonIdx, "title", e.target.value)} />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Video URL *</label>
                              <input className="w-full text-sm bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 border-b border-slate-200 dark:border-slate-700 py-1.5 focus:border-blue-500 outline-none transition-colors font-mono" placeholder="https://youtube.com/..." value={lesson.videoUrl} onChange={(e) => handleLessonChange(modIdx, lessonIdx, "videoUrl", e.target.value)} />
                            </div>
                          </div>

                          {/* PDF Resources */}
                          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-500/15 hover:text-blue-700 dark:hover:text-blue-300 hover:border-blue-200 dark:hover:border-blue-500/30 transition-colors">
                              <UploadCloud size={14}/> Upload Resource PDF
                              <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handlePdfSelect(modIdx, lessonIdx, e.target.files[0])} />
                            </label>
                            
                            {/* Pending PDF */}
                            {pendingPdfs[`${modIdx}-${lessonIdx}`] && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 dark:bg-yellow-500/15 border border-yellow-200 dark:border-yellow-500/30 text-yellow-700 dark:text-yellow-300 text-xs font-semibold rounded-lg">
                                <FileText size={12}/> {pendingPdfs[`${modIdx}-${lessonIdx}`].name} (Pending)
                                <button onClick={() => handleRemovePendingPdf(modIdx, lessonIdx)} className="text-red-500 hover:text-red-700 ml-1"><X size={12}/></button>
                              </span>
                            )}

                            {/* Existing PDFs */}
                            {lesson.resources?.map((res, resIdx) => (
                              <span key={resIdx} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg shadow-sm">
                                <FileText size={12} className="text-blue-500"/> {res.name || "Resource"}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-400 dark:text-slate-500 italic py-2">No lessons added to this module yet.</p>
                    )}
                    <button onClick={() => addLesson(modIdx)} className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors mt-2">
                      <Plus size={14}/> Add Lesson
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <button onClick={addModule} className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-navy-850 border-2 border-dashed border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-bold rounded-xl hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-full justify-center">
              <Plus size={16}/> Add New Module
            </button>
          </section>

        </div>
        
        {/* Form Footer */}
        <div className="bg-slate-50 dark:bg-navy-900/70 border-t border-slate-200/80 dark:border-slate-800 p-6 flex justify-end">
          <button onClick={handleCreate} className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-md hover:bg-blue-700 hover:shadow-lg transition-all hover:-translate-y-0.5">
            <CheckCircle size={18}/> Publish Course
          </button>
        </div>
      </motion.div>

      {/* ─── PUBLISHED COURSES LIST ─── */}
      <motion.div {...fadeUp(0.1)}>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
          <BookOpen size={20} className="text-slate-400 dark:text-slate-500"/> 
          Published Courses
          <span className="ml-2 px-2.5 py-0.5 bg-slate-100 dark:bg-navy-800 text-slate-500 dark:text-slate-300 text-xs font-bold rounded-full border border-slate-200 dark:border-slate-700">
            {courses.length}
          </span>
        </h2>
        
        {courses.length === 0 ? (
          <div className="bg-white dark:bg-navy-850 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400">
            No courses published yet. Build one above!
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {courses.map((c) => (
              <div key={c._id} className="bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-1 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 text-[10px] font-bold uppercase tracking-widest rounded-md border border-blue-100 dark:border-blue-500/30">{c.level || "Beginner"}</span>
                    <span className="px-2.5 py-1 bg-slate-50 dark:bg-navy-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold uppercase tracking-widest rounded-md border border-slate-200 dark:border-slate-700 flex items-center gap-1"><Clock size={10}/> {c.durationWeeks} Weeks</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => setEditCourse(c)} className="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 rounded-lg transition-colors"><Edit3 size={16}/></button>
                    <button onClick={() => handleDelete(c._id)} className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15 rounded-lg transition-colors"><Trash2 size={16}/></button>
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2 leading-snug">{c.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-6 flex-1">{c.description}</p>
                
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Syllabus Overview</p>
                  <div className="space-y-1">
                    {c.weeks?.slice(0,2).map((week, idx) => (
                      <p key={idx} className="text-sm text-slate-700 dark:text-slate-300 truncate">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">W{week.weekNumber}:</span> {week.modules?.[0]?.title || "Module Details"}
                      </p>
                    ))}
                    {c.weeks?.length > 2 && <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-1">+ {c.weeks.length - 2} more weeks</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Edit Modal Wrapper */}
      <AnimatePresence>
        {editCourse && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-navy-950/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-navy-850 border border-transparent dark:border-slate-800 rounded-2xl shadow-2xl">
              <CourseEditModal
                course={editCourse}
                onClose={() => setEditCourse(null)}
                onSave={async (updatedData) => {
                  await updateCourse(editCourse._id, updatedData);
                  await loadCourses();
                  setEditCourse(null);
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default CourseManager;