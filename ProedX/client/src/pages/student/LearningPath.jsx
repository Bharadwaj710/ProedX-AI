import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import apiClient from "../../api/apiClient";
import { motion } from "framer-motion";
import {
  FileText, Video, CheckCircle, Info, BookOpen,
  Folder, Play, Clock, Award, Edit3, Trash2, Lock
} from "lucide-react";
import { fetchNotes, deleteNote, updateNote } from "../../api/notes";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay },
});

const TABS = [
  { key: "modules",   label: "Course Content", icon: <BookOpen size={16} /> },
  { key: "materials", label: "Materials",      icon: <Folder size={16} /> },
  { key: "notes",     label: "My Notes",       icon: <FileText size={16} /> },
  { key: "grades",    label: "Grades",         icon: <CheckCircle size={16} /> },
  { key: "info",      label: "Overview",       icon: <Info size={16} /> },
];

function flattenItems(weeks) {
  const flat = [];
  weeks?.forEach((week, weekIdx) => {
    week.modules?.forEach((mod, modIdx) => {
      mod.lessons?.forEach((lesson, lessonIdx) => {
        flat.push({
          type: "video", weekIdx, modIdx, lessonIdx, lesson, week, mod,
          title: lesson.title, duration: lesson.duration, videoUrl: lesson.videoUrl,
        });
        (lesson.resources || []).forEach((pdf, pdfIdx) => {
          flat.push({
            type: "pdf", weekIdx, modIdx, lessonIdx, pdfIdx, lesson, week, mod,
            title: pdf.name, pdfUrl: pdf.url, resourceName: pdf.name,
          });
        });
      });
    });
  });
  return flat;
}

function getAllMaterialsByModule(weeks) {
  const materials = [];
  weeks?.forEach((week, weekIdx) => {
    week.modules?.forEach((mod, modIdx) => {
      const pdfs = [];
      mod.lessons?.forEach((lesson, lessonIdx) => {
        (lesson.resources || []).forEach((pdf) => {
          pdfs.push({ ...pdf, lessonTitle: lesson.title, weekIdx, modIdx, lessonIdx, pdfUrl: pdf.url, pdfName: pdf.name });
        });
      });
      if (pdfs.length > 0) {
        materials.push({ weekIdx, modIdx, moduleTitle: mod.title || `Module ${modIdx + 1}`, pdfs });
      }
    });
  });
  return materials;
}

const LearningPath = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const userId = user.id || user._id;
  
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState(null);
  const [weeks, setWeeks] = useState([]);
  const [activeWeekIdx, setActiveWeekIdx] = useState(0);
  const [activeSection, setActiveSection] = useState("modules");
  const [completedLessons, setCompletedLessons] = useState([]);
  const [flatItems, setFlatItems] = useState([]);
  const [materialsByModule, setMaterialsByModule] = useState([]);
  const [notes, setNotes] = useState([]);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editedContent, setEditedContent] = useState("");

  const courseId = location.state?.courseId;

  useEffect(() => {
    const fetchCourseAndProgress = async () => {
      setLoading(true);
      try {
        const [courseRes, progressRes] = await Promise.all([
          apiClient.get(`/api/courses/${courseId}`),
          apiClient.get(`/api/progress/${userId}/${courseId}`),
        ]);
        const courseData = Array.isArray(courseRes.data) ? courseRes.data[0] : courseRes.data;
        setCourse(courseData);
        setWeeks(courseData?.weeks || []);
        setCompletedLessons(Array.isArray(progressRes.data?.completedLessons) ? progressRes.data.completedLessons : []);
      } catch (err) {
        setCourse(null); setWeeks([]); setCompletedLessons([]);
      } finally {
        setLoading(false);
      }
    };
    if (courseId && userId) {
      fetchCourseAndProgress();
      fetchNotes(userId, courseId).then((res) => setNotes(res.data));
    }
  }, [courseId, userId]);

  useEffect(() => {
    setFlatItems(flattenItems(weeks));
    setMaterialsByModule(getAllMaterialsByModule(weeks));
  }, [weeks]);

  const isLessonCompleted = (lessonTitle) => completedLessons.includes(lessonTitle);
  const isItemCompleted = (item) => completedLessons.includes(item.title);

  // --- LOCKING LOGIC ---
  const getGlobalFirstUncompleted = () => {
    for (let w = 0; w < weeks.length; w++) {
      const week = weeks[w];
      for (let m = 0; m < (week.modules || []).length; m++) {
        const mod = week.modules[m];
        for (let l = 0; l < (mod.lessons || []).length; l++) {
          if (!isLessonCompleted(mod.lessons[l].title)) {
            return { weekIdx: w, modIdx: m, lessonIdx: l };
          }
        }
      }
    }
    return null; // All completed
  };

  const globalUncompleted = getGlobalFirstUncompleted();

  const isModuleLocked = (w, m) => {
    if (!globalUncompleted) return false;
    if (w > globalUncompleted.weekIdx) return true;
    if (w === globalUncompleted.weekIdx && m > globalUncompleted.modIdx) return true;
    return false;
  };

  const isLessonLocked = (w, m, l) => {
    if (!globalUncompleted) return false;
    if (w > globalUncompleted.weekIdx) return true;
    if (w === globalUncompleted.weekIdx && m > globalUncompleted.modIdx) return true;
    if (w === globalUncompleted.weekIdx && m === globalUncompleted.modIdx && l > globalUncompleted.lessonIdx) return true;
    return false;
  };
  // -----------------------

  const getWeekProgress = (week) => {
    const allLessonTitles = (week.modules || []).flatMap((m) => (m.lessons || []).map((l) => l.title));
    if (!allLessonTitles.length) return 0;
    const completed = allLessonTitles.filter((t) => completedLessons.includes(t)).length;
    return completed / allLessonTitles.length;
  };

  const getModuleProgress = (mod) => {
    const lessons = mod.lessons || [];
    if (!lessons.length) return 0;
    const completed = lessons.filter((l) => isLessonCompleted(l.title)).length;
    return Math.min(1, completed / lessons.length);
  };

  const handleDeleteNote = (note) => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      deleteNote(note._id).then(() => {
        fetchNotes(userId, courseId).then((res) => setNotes(res.data));
      });
    }
  };

  const getCourseStats = () => {
    let videoMinutes = 0, pdfCount = 0, completedVideoMinutes = 0, completedPdfCount = 0;
    flatItems.forEach((item) => {
      if (item.type === "video") {
        let min = 0;
        if (item.duration) {
          const parts = item.duration.split(":").map(Number);
          if (parts.length === 3) min = parts[0] * 60 + parts[1] + parts[2] / 60;
          else if (parts.length === 2) min = parts[0] + parts[1] / 60;
          else min = Number(item.duration) || 0;
        }
        videoMinutes += min;
        if (isItemCompleted(item)) completedVideoMinutes += min;
      }
      if (item.type === "pdf") {
        pdfCount += 1;
        if (isItemCompleted(item)) completedPdfCount += 1;
      }
    });
    return {
      videoMinutesLeft: Math.max(0, Math.round(videoMinutes - completedVideoMinutes)),
      pdfsLeft: Math.max(0, pdfCount - completedPdfCount),
      totalVideoMinutes: Math.round(videoMinutes),
      totalPdfs: pdfCount,
    };
  };

  const courseStats = getCourseStats();
  const overallProgress = flatItems.length ? Math.round((completedLessons.length / flatItems.length) * 100) : 0;

  if (loading) return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex items-center justify-center transition-colors duration-200">
      <div className="w-10 h-10 border-2 border-blue-200 dark:border-slate-800 border-t-blue-800 dark:border-t-blue-500 rounded-full animate-spin"/>
    </div>
  );

  if (!course) return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex items-center justify-center text-slate-500 dark:text-slate-400">Course not found.</div>
  );

  const activeWeek = weeks[activeWeekIdx] || {};

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 font-sans text-slate-800 dark:text-slate-100 pb-20 transition-colors duration-200">
      
      {/* ─── HERO SECTION ───────────────────────── */}
      <div className="bg-blue-950 text-white pt-12 pb-24 px-6 sm:px-10 relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/20 blur-[120px] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10 flex flex-col lg:flex-row gap-10 items-center">
          
          {/* Left: Course Details */}
          <div className="flex-1 w-full">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-2.5 py-1 text-[11px] font-bold tracking-widest uppercase bg-blue-900/50 border border-blue-800 rounded-md text-blue-200">
                {course.domain || "Technology"}
              </span>
              <span className="px-2.5 py-1 text-[11px] font-bold tracking-widest uppercase bg-white/10 border border-white/20 rounded-md text-white">
                {course.level || "Beginner"}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-4">{course.title}</h1>
            <p className="text-blue-200 text-sm sm:text-base leading-relaxed max-w-2xl mb-8 line-clamp-2">
              {course.description || "Master the concepts and build your portfolio with this comprehensive learning path."}
            </p>
            
            <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-blue-100 mb-8">
              <div className="flex items-center gap-2"><Award size={16} className="text-blue-400"/> {course.provider || "Velocitix AI"}</div>
              <div className="flex items-center gap-2"><Clock size={16} className="text-blue-400"/> {courseStats.totalVideoMinutes} mins of video</div>
              <div className="flex items-center gap-2"><Folder size={16} className="text-blue-400"/> {courseStats.totalPdfs} resources</div>
            </div>

            <button 
              onClick={() => {
                const flatIdx = flatItems.findIndex(item => !isItemCompleted(item)) || 0;
                navigate(`/course-player/${course._id}`, { state: { flatIdx: flatIdx === -1 ? 0 : flatIdx } });
              }}
              className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-blue-900/50 flex items-center gap-2"
            >
              <Play size={16} className="fill-current"/> {overallProgress > 0 ? "Resume Course" : "Start Learning"}
            </button>
          </div>

          {/* Right: Thumbnail & Progress Widget */}
          <div className="w-full lg:w-[380px] flex-shrink-0">
            <div className="bg-white/10 backdrop-blur-md border border-white/10 p-2 rounded-2xl shadow-2xl">
              <div className="aspect-video w-full rounded-xl bg-gradient-to-br from-slate-800 to-blue-900 flex items-center justify-center overflow-hidden relative group">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover opacity-80" />
                ) : (
                  <BookOpen size={48} className="text-blue-500/50" />
                )}
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <div className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center pl-1 shadow-lg">
                    <Play size={24} className="text-white fill-current"/>
                  </div>
                </div>
              </div>
              
              <div className="p-5">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-white">Your Progress</span>
                  <span className="text-sm font-bold text-blue-300">{overallProgress}%</span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }} animate={{ width: `${overallProgress}%` }} transition={{ duration: 1 }}
                    className="h-full bg-blue-500 rounded-full" 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── MAIN CONTENT AREA ─────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-6 sm:px-10 -mt-8 relative z-20">
        
        {/* Navigation Tabs */}
        <div className="bg-white dark:bg-navy-850 rounded-2xl shadow-sm dark:shadow-[0_18px_40px_-20px_rgba(2,6,23,0.75)] border border-slate-200/60 dark:border-slate-800/80 p-2 flex overflow-x-auto hide-scrollbar mb-8">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveSection(tab.key)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                activeSection === tab.key 
                  ? "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 shadow-sm" 
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-800"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content Layout */}
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* LEFT COLUMN: Main Tab Content */}
          <div className="flex-1 w-full">
            
            {/* ── MODULES / COURSE CONTENT ── */}
            {activeSection === "modules" && (
              <motion.div {...fadeUp(0)}>
                {/* Horizontal Week Selector */}
                <div className="flex overflow-x-auto gap-2 mb-6 pb-2 hide-scrollbar">
                  {weeks.map((week, idx) => {
                    const progress = getWeekProgress(week);
                    const isActive = idx === activeWeekIdx;
                    return (
                      <button
                        key={idx}
                        onClick={() => setActiveWeekIdx(idx)}
                        className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${
                          isActive 
                            ? "bg-blue-950 dark:bg-blue-600 text-white border-blue-950 dark:border-blue-500 shadow-md" 
                            : "bg-white dark:bg-navy-850 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/70 hover:border-blue-300 dark:hover:border-blue-500/50"
                        }`}
                      >
                        {progress === 1 ? <CheckCircle size={14} className={isActive ? "text-blue-300 dark:text-blue-200" : "text-emerald-500"}/> : null}
                        Week {week.weekNumber}
                      </button>
                    );
                  })}
                </div>

                {/* Modules List */}
                <div className="space-y-4">
                  {activeWeek?.modules?.length > 0 ? (
                    activeWeek.modules.map((mod, modIdx) => {
                      const modLocked = isModuleLocked(activeWeekIdx, modIdx);
                      
                      return (
                        <div key={modIdx} className={`bg-white dark:bg-navy-850 border rounded-2xl overflow-hidden shadow-sm transition-shadow ${modLocked ? 'border-slate-100 dark:border-slate-800/60 opacity-75' : 'border-slate-200/60 dark:border-slate-800/80 hover:shadow-md'}`}>
                          
                          {/* Module Header */}
                          <div className={`p-5 sm:p-6 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${modLocked ? 'bg-slate-50/30 dark:bg-navy-900/40 border-slate-100 dark:border-slate-800' : 'bg-slate-50/50 dark:bg-navy-900/70 border-slate-100 dark:border-slate-800'}`}>
                            <div>
                              <h3 className="text-lg font-bold text-blue-950 dark:text-slate-100 mb-1">{mod.title || `Module ${modIdx + 1}`}</h3>
                              <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{mod.content || "Explore the lessons and materials within this module."}</p>
                            </div>
                            
                            {/* LOCKED vs UNLOCKED Button */}
                            {modLocked ? (
                              <button disabled className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 text-sm font-bold rounded-xl cursor-not-allowed">
                                <Lock size={14} /> Locked
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  let flatIdx = flatItems.findIndex(i => i.weekIdx === activeWeekIdx && i.modIdx === modIdx && !isItemCompleted(i));
                                  if (flatIdx === -1) flatIdx = flatItems.findIndex(i => i.weekIdx === activeWeekIdx && i.modIdx === modIdx);
                                  navigate(`/course-player/${course._id}`, { state: { flatIdx } });
                                }}
                                className="flex-shrink-0 px-5 py-2.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-navy-750 transition-colors"
                              >
                                {getModuleProgress(mod) === 0 ? "Start Module" : getModuleProgress(mod) === 1 ? "Review" : "Resume"}
                              </button>
                            )}
                          </div>

                          {/* Lessons List */}
                          <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {mod.lessons?.map((lesson, lessonIdx) => {
                              const isCompleted = isItemCompleted({ type: "video", title: lesson.title });
                              const lessonLocked = isLessonLocked(activeWeekIdx, modIdx, lessonIdx);

                              return (
                                <div key={lessonIdx} className={`p-4 sm:px-6 flex items-center gap-4 transition-colors ${lessonLocked ? '' : 'hover:bg-slate-50 dark:hover:bg-navy-800/60 group'}`}>
                                  {/* Lesson Icon Status */}
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isCompleted ? "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : lessonLocked ? "bg-slate-100 dark:bg-navy-800 text-slate-400 dark:text-slate-600" : "bg-blue-50 dark:bg-blue-500/15 text-blue-500 dark:text-blue-400 group-hover:bg-blue-100 dark:group-hover:bg-blue-500/25"}`}>
                                    {isCompleted ? <CheckCircle size={14} /> : lessonLocked ? <Lock size={12} /> : <Play size={12} className="ml-0.5 fill-current"/>}
                                  </div>
                                  
                                  {/* Lesson Title */}
                                  <div className="flex-1 min-w-0">
                                    <button 
                                      disabled={lessonLocked}
                                      onClick={() => {
                                        if (lessonLocked) return;
                                        const flatIdx = flatItems.findIndex(i => i.type === "video" && i.weekIdx === activeWeekIdx && i.modIdx === modIdx && i.lessonIdx === lessonIdx);
                                        navigate(`/course-player/${course._id}`, { state: { flatIdx } });
                                      }}
                                      className={`text-sm font-bold text-left block truncate transition-colors ${lessonLocked ? "text-slate-400 dark:text-slate-600 cursor-not-allowed" : "text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400"}`}
                                    >
                                      {lesson.title}
                                    </button>
                                  </div>
                                  {lesson.duration && <span className={`text-xs font-semibold ${lessonLocked ? 'text-slate-300 dark:text-slate-600' : 'text-slate-400 dark:text-slate-500'}`}>{lesson.duration}</span>}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="bg-white dark:bg-navy-850 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-10 text-center text-slate-500 dark:text-slate-400">
                      No modules published for this week yet.
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ── MATERIALS ── */}
            {activeSection === "materials" && (
              <motion.div {...fadeUp(0)} className="bg-white dark:bg-navy-850 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
                <h3 className="text-xl font-bold text-blue-950 dark:text-slate-100 mb-6">Course Materials</h3>
                {materialsByModule.length === 0 ? (
                  <p className="text-slate-500 dark:text-slate-400">No downloadable materials available.</p>
                ) : (
                  <div className="space-y-8">
                    {materialsByModule.map((mod, idx) => (
                      <div key={idx}>
                        <h4 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">{mod.moduleTitle}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {mod.pdfs.map((pdf, pdfIdx) => (
                            <button
                              key={pdfIdx}
                              onClick={() => {
                                const flatIdx = flatItems.findIndex(i => i.type === "pdf" && i.pdfUrl === pdf.pdfUrl);
                                navigate(`/course-player/${course._id}`, { state: { flatIdx, pdfUrl: pdf.pdfUrl, isPdf: true, resourceName: pdf.pdfName } });
                              }}
                              className="flex items-start gap-3 p-4 border border-slate-200 dark:border-slate-700/70 rounded-xl hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-md transition-all text-left group bg-slate-50/50 dark:bg-navy-900/70"
                            >
                              <div className="p-2 bg-white dark:bg-navy-800 rounded-lg shadow-sm text-slate-500 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400"><FileText size={18}/></div>
                              <div>
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-400 line-clamp-1">{pdf.pdfName}</p>
                                {pdf.lessonTitle && <p className="text-xs text-slate-400 mt-1 line-clamp-1">From: {pdf.lessonTitle}</p>}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── NOTES ── */}
            {activeSection === "notes" && (
              <motion.div {...fadeUp(0)} className="space-y-4">
                {notes.length === 0 ? (
                  <div className="bg-white dark:bg-navy-850 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-10 text-center shadow-sm">
                    <FileText size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-3"/>
                    <h3 className="text-base font-bold text-slate-700 dark:text-slate-200 mb-1">No notes yet</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Take notes in the video player, and they will appear here.</p>
                  </div>
                ) : (
                  notes.map((note) => (
                    <div key={note._id} className="bg-white dark:bg-navy-850 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <button
                          onClick={() => {
                            const flatIdx = flatItems.findIndex(i => i.title === note.lessonTitle && i.type === "video");
                            navigate(`/course-player/${courseId}`, { state: { flatIdx, highlightNote: { noteContent: note.noteContent, transcriptIdx: note.transcriptIdx } } });
                          }}
                          className="text-sm font-bold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors flex items-center gap-1.5"
                        >
                          <Play size={12} className="fill-current"/> {note.lessonTitle} <span className="text-slate-400 font-medium">({note.timestamp})</span>
                        </button>
                        
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingNoteId(note._id); setEditedContent(note.noteContent); }} className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 rounded-md transition-colors"><Edit3 size={16}/></button>
                          <button onClick={() => handleDeleteNote(note)} className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15 rounded-md transition-colors"><Trash2 size={16}/></button>
                        </div>
                      </div>

                      {editingNoteId === note._id ? (
                        <div className="mt-2">
                          <textarea className="w-full border border-blue-200 dark:border-slate-700 p-3 rounded-xl bg-slate-50 dark:bg-navy-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 ring-blue-500/20" value={editedContent} onChange={(e) => setEditedContent(e.target.value)} rows={3} />
                          <div className="flex gap-2 mt-3">
                            <button onClick={() => { updateNote(note._id, editedContent).then(() => { fetchNotes(userId, courseId).then(res => setNotes(res.data)); setEditingNoteId(null); }); }} className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700">Save</button>
                            <button onClick={() => setEditingNoteId(null)} className="px-4 py-1.5 bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg hover:bg-slate-200 dark:hover:bg-navy-750">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed bg-yellow-50/50 dark:bg-amber-500/10 p-4 rounded-xl border border-yellow-100 dark:border-amber-500/20">{note.noteContent}</p>
                      )}
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {/* ── GRADES & INFO ── */}
            {activeSection === "grades" && (
              <motion.div {...fadeUp(0)} className="bg-white dark:bg-navy-850 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-10 text-center shadow-sm text-slate-500 dark:text-slate-400">
                Grades and assessment features are coming soon.
              </motion.div>
            )}

            {activeSection === "info" && (
              <motion.div {...fadeUp(0)} className="bg-white dark:bg-navy-850 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
                <h3 className="text-xl font-bold text-blue-950 dark:text-slate-100 mb-6">About this Course</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-10 text-sm">
                  <div><p className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Domain</p><p className="font-semibold text-slate-800 dark:text-slate-200">{course.domain}</p></div>
                  <div><p className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Duration</p><p className="font-semibold text-slate-800 dark:text-slate-200">{course.durationWeeks} Weeks</p></div>
                  <div className="md:col-span-2">
                    <p className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Ideal Roles</p>
                    <div className="flex flex-wrap gap-2">{Array.isArray(course.idealRoles) ? course.idealRoles.map((r, i) => <span key={i} className="bg-slate-100 dark:bg-navy-900 dark:border dark:border-slate-700/60 px-3 py-1 rounded-full text-slate-600 dark:text-slate-300 font-medium">{r}</span>) : course.idealRoles}</div>
                  </div>
                  <div className="md:col-span-2">
                    <p className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Skills Covered</p>
                    <div className="flex flex-wrap gap-2">{Array.isArray(course.skillsCovered) ? course.skillsCovered.map((s, i) => <span key={i} className="bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full font-medium">{s}</span>) : course.skillsCovered}</div>
                  </div>
                </div>
              </motion.div>
            )}

          </div>

          {/* RIGHT COLUMN: Sticky Sidebar Stats */}
          <div className="w-full lg:w-[320px] flex-shrink-0">
            <div className="sticky top-6 space-y-6">
              
              <div className="bg-white dark:bg-navy-850 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                <h3 className="text-base font-bold text-blue-950 dark:text-slate-100 mb-4">Remaining Effort</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-navy-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400"><Video size={18}/></div>
                    <div>
                      <p className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-tight">{courseStats.videoMinutesLeft} <span className="text-xs font-medium text-slate-500 dark:text-slate-400">mins</span></p>
                      <p className="text-xs text-slate-400 font-medium">Video left</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-navy-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400"><FileText size={18}/></div>
                    <div>
                      <p className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-tight">{courseStats.pdfsLeft} <span className="text-xs font-medium text-slate-500 dark:text-slate-400">files</span></p>
                      <p className="text-xs text-slate-400 font-medium">Readings left</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LearningPath;