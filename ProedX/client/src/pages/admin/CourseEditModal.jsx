import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import apiClient from "../../api/apiClient";
import { toast } from "react-toastify";
import { 
  XCircle, Plus, Trash2, ChevronUp, ChevronDown, 
  UploadCloud, FileText, Video, Save, ShieldAlert, Edit3
} from "lucide-react";
import { ensureAbsoluteUrl } from "../../utils/urlHelper";

// --- Compact Design System ---
const inputClass = "w-full px-3 py-2 bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700/80 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none";
const labelClass = "block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5";

const CourseEditModal = ({ course, onClose, onSave }) => {
  const [editedCourse, setEditedCourse] = useState({
    ...course,
    durationWeeks: course.durationWeeks || "",
    weeks: course.weeks || [],
  });
  
  const [pendingPdfs, setPendingPdfs] = useState({}); 
  const [lessonTranscriptStatus, setLessonTranscriptStatus] = useState({}); 
  const [transcriptStatus, setTranscriptStatus] = useState({});
  const [quizStatus, setQuizStatus] = useState({});
  const [transcriptMap, setTranscriptMap] = useState({});
  const [quizMap, setQuizMap] = useState({});
  const [progressMap, setProgressMap] = useState({});
  const [aiInterviewEnabled, setAiInterviewEnabled] = useState(course.aiInterviewEnabled || false);

  useEffect(() => {
    (editedCourse.weeks || []).forEach((week) => {
      (week.modules || []).forEach((mod) => {
        (mod.lessons || []).forEach((lesson) => {
          if (lesson.videoId && transcriptStatus[lesson._id]) transcriptMap[lesson.videoId] = true;
          if (lesson.videoId && quizStatus[lesson._id]) quizMap[lesson.videoId] = true;
        });
      });
    });
  }, [transcriptStatus, quizStatus, editedCourse.weeks]);

  // Fetch transcript status for all lessons in this course
  useEffect(() => {
    const fetchTranscriptStatus = async () => {
      const status = {};
      for (const week of editedCourse.weeks || []) {
        for (const mod of week.modules || []) {
          for (const lesson of mod.lessons || []) {
            if (lesson._id) {
              try {
                const res = await apiClient.get(`/api/transcripts/by-lesson/${lesson._id}`);
                status[lesson._id] = Array.isArray(res.data.transcript) && res.data.transcript.length > 0;
              } catch {
                status[lesson._id] = false;
              }
            }
          }
        }
      }
      setLessonTranscriptStatus(status);
    };
    fetchTranscriptStatus();
  }, [editedCourse._id, editedCourse.weeks]);

  // Fetch quiz/transcript status for all lessons in this course
  useEffect(() => {
    const fetchStatus = async () => {
      const tStatus = {};
      const qStatus = {};
      const lessons = [];
      (editedCourse.weeks || []).forEach((week) =>
        (week.modules || []).forEach((mod) =>
          (mod.lessons || []).forEach((lesson) => {
            if (lesson._id) lessons.push(lesson._id);
          })
        )
      );
      
      await Promise.all(
        lessons.map(async (lessonId) => {
          try {
            const res = await apiClient.get(`/api/transcripts/by-lesson/${lessonId}`);
            tStatus[lessonId] = res.status === 200 && Array.isArray(res.data.transcript) && res.data.transcript.length > 0;
          } catch { tStatus[lessonId] = false; }
          
          try {
            const res = await apiClient.get(`/api/quiz/${lessonId}`);
            qStatus[lessonId] = res.status === 200 && res.data && res.data.questions?.length > 0;
          } catch { qStatus[lessonId] = false; }
        })
      );
      setTranscriptStatus(tStatus);
      setQuizStatus(qStatus);
    };
    fetchStatus();
  }, [editedCourse._id, editedCourse.weeks]);

  // --- Real-time transcript progress tracking ---
  useEffect(() => {
    const interval = setInterval(() => {
      Object.keys(progressMap).forEach(async (videoId) => {
        const current = progressMap[videoId];
        if (!current?.inProgress) return;
        try {
          const aiApiUrl = process.env.REACT_APP_AI_SERVICE_URL || "http://localhost:8000";
          const res = await axios.get(`${aiApiUrl}/progress/${videoId}`);
          const newBackendPercent = res.data.progress;
          setProgressMap((prev) => ({
            ...prev,
            [videoId]: {
              ...prev[videoId],
              percent: Math.max(prev[videoId].percent, newBackendPercent),
              lastBackendPercent: newBackendPercent,
              inProgress: true,
            },
          }));
          if (newBackendPercent >= 100) {
            setTimeout(() => {
              setProgressMap((prev) => ({ ...prev, [videoId]: { ...prev[videoId], inProgress: false } }));
            }, 1000);
          }
        } catch (err) {
          setProgressMap((prev) => ({ ...prev, [videoId]: { ...prev[videoId], inProgress: false, error: "Error fetching progress" } }));
        }
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [progressMap]);

  // Handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "durationWeeks") {
      const numWeeks = parseInt(value) || 0;
      const newWeeks = Array.from({ length: numWeeks }, (_, index) => ({ weekNumber: index + 1, modules: [] }));
      setEditedCourse((prev) => ({ ...prev, durationWeeks: numWeeks, weeks: newWeeks }));
    } else {
      setEditedCourse((prev) => ({ ...prev, [name]: value }));
    }
  };

  const addModule = (weekIdx) => {
    const updatedWeeks = [...editedCourse.weeks];
    updatedWeeks[weekIdx].modules.push({ title: "", content: "", lessons: [] });
    setEditedCourse({ ...editedCourse, weeks: updatedWeeks });
  };

  const removeModule = (weekIdx, modIdx) => {
    const updatedWeeks = [...editedCourse.weeks];
    updatedWeeks[weekIdx].modules.splice(modIdx, 1);
    setEditedCourse({ ...editedCourse, weeks: updatedWeeks });
  };

  const handleModuleChange = (weekIdx, modIdx, key, value) => {
    const updatedWeeks = [...editedCourse.weeks];
    updatedWeeks[weekIdx].modules[modIdx][key] = value;
    setEditedCourse({ ...editedCourse, weeks: updatedWeeks });
  };

  const addLesson = (weekIdx, modIdx) => {
    const updatedWeeks = [...editedCourse.weeks];
    updatedWeeks[weekIdx].modules[modIdx].lessons.push({ title: "", videoUrl: "", duration: "" });
    setEditedCourse({ ...editedCourse, weeks: updatedWeeks });
  };

  const removeLesson = (weekIdx, modIdx, lessonIdx) => {
    const updatedWeeks = [...editedCourse.weeks];
    updatedWeeks[weekIdx].modules[modIdx].lessons.splice(lessonIdx, 1);
    setEditedCourse({ ...editedCourse, weeks: updatedWeeks });
  };

  const handleLessonChange = (weekIdx, modIdx, lessonIdx, key, value) => {
    const updatedWeeks = [...editedCourse.weeks];
    updatedWeeks[weekIdx].modules[modIdx].lessons[lessonIdx][key] = value;
    setEditedCourse({ ...editedCourse, weeks: updatedWeeks });
  };

  const handleDeleteLesson = async (weekIdx, modIdx, lessonIdx, lesson) => {
    if (!window.confirm("Are you sure you want to delete this lesson?")) return;
    if (!lesson._id) {
      removeLesson(weekIdx, modIdx, lessonIdx);
      return toast.success("Lesson removed.");
    }
    try {
      await axios.delete(`/api/lessons/${lesson._id}`);
      await axios.delete(`/api/transcripts/by-lesson/${lesson._id}`);
      await axios.delete(`/api/quiz/by-lesson/${lesson._id}`);
      removeLesson(weekIdx, modIdx, lessonIdx);
      toast.success("Lesson and related data deleted.");
    } catch (err) {
      toast.error("Failed to delete lesson.");
    }
  };

  const handlePdfSelect = (weekIdx, modIdx, lessonIdx, file) => {
    if (!file) return;
    setPendingPdfs((prev) => ({ ...prev, [`${weekIdx}-${modIdx}-${lessonIdx}`]: file }));
  };

  const handleRemovePendingPdf = (weekIdx, modIdx, lessonIdx) => {
    setPendingPdfs((prev) => {
      const updated = { ...prev };
      delete updated[`${weekIdx}-${modIdx}-${lessonIdx}`];
      return updated;
    });
  };

  const handleRemovePdf = (weekIdx, modIdx, lessonIdx, pdfIdx) => {
    setEditedCourse((prev) => {
      const updated = { ...prev };
      const lesson = updated.weeks[weekIdx].modules[modIdx].lessons[lessonIdx];
      lesson.resources = (lesson.resources || []).filter((_, i) => i !== pdfIdx);
      return updated;
    });
  };

  const handleGenerateTranscriptForLesson = async (lesson) => {
    const { videoUrl, videoId, _id: lessonId, courseId } = lesson;
    if (!lessonId || !videoUrl || !videoId) return toast.error("Lesson video info missing.");
    setProgressMap((prev) => ({ ...prev, [videoId]: { percent: 5, lastBackendPercent: 5, inProgress: true, type: "transcript" }}));
    try {
      const aiApiUrl = process.env.REACT_APP_AI_SERVICE_URL || "http://localhost:8000";
      await axios.post(`${aiApiUrl}/generate-transcript`, { videoUrl, videoId, lessonId, courseId });
      setTranscriptMap((prev) => ({ ...prev, [videoId]: true }));
      toast.success("Transcript generation complete");
      setProgressMap((prev) => ({ ...prev, [videoId]: { ...prev[videoId], inProgress: false } }));
    } catch (err) {
      toast.error("Failed to generate transcript");
      setProgressMap((prev) => ({ ...prev, [videoId]: { ...prev[videoId], inProgress: false, error: "Error generating transcript" } }));
    }
  };

  const handleGenerateQuizForLesson = async (lesson) => {
    if (!lesson._id) return toast.error("Lesson missing.");
    const videoId = lesson.videoId;
    setProgressMap((prev) => ({ ...prev, [videoId]: { percent: 5, inProgress: true, type: "quiz" } }));
    try {
      let transcript = lesson.transcript;
      if (!transcript) {
        const res = await axios.get(`/api/transcripts/by-lesson/${lesson._id}`);
        transcript = res.data?.transcript;
      }
      if (!transcript || !transcript.length) {
        setProgressMap((prev) => ({ ...prev, [videoId]: { ...prev[videoId], inProgress: false } }));
        return toast.error("Transcript required before generating quiz.");
      }
      const res = await axios.post("/api/quiz/generate", { lessonId: lesson._id, transcript });
      if (res.status === 200) {
        setQuizMap((prev) => ({ ...prev, [videoId]: true }));
        toast.success("Quiz generated!");
      } else {
        toast.error("Quiz generation failed.");
      }
    } catch (err) {
      toast.error("Quiz generation failed.");
    } finally {
      setProgressMap((prev) => ({ ...prev, [videoId]: { ...prev[videoId], inProgress: false } }));
    }
  };

  const handleSave = async () => {
    const pdfUploads = [];
    for (let weekIdx = 0; weekIdx < (editedCourse.weeks || []).length; weekIdx++) {
      const week = editedCourse.weeks[weekIdx];
      for (let modIdx = 0; modIdx < (week.modules || []).length; modIdx++) {
        const mod = week.modules[modIdx];
        for (let lessonIdx = 0; lessonIdx < (mod.lessons || []).length; lessonIdx++) {
          const pendingKey = `${weekIdx}-${modIdx}-${lessonIdx}`;
          if (pendingPdfs[pendingKey]) {
            const formData = new FormData();
            formData.append("pdf", pendingPdfs[pendingKey]);
            pdfUploads.push(
              apiClient.post(`/api/upload/pdf`, formData).then((res) => ({ weekIdx, modIdx, lessonIdx, name: res.data.name, url: res.data.url }))
            );
          }
        }
      }
    }
    
    const uploadedPdfs = await Promise.all(pdfUploads);
    const weeksWithPdfs = (editedCourse.weeks || []).map((week, weekIdx) => ({
      ...week,
      modules: (week.modules || []).map((mod, modIdx) => ({
        ...mod,
        lessons: (mod.lessons || []).map((lesson, lessonIdx) => {
          const found = uploadedPdfs.find((pdf) => pdf.weekIdx === weekIdx && pdf.modIdx === modIdx && pdf.lessonIdx === lessonIdx);
          if (found) return { ...lesson, resources: [{ name: found.name, url: found.url }] };
          return lesson;
        }),
      })),
    }));

    const weeks = (weeksWithPdfs || []).map((week, idx) => ({
      weekNumber: week.weekNumber || idx + 1,
      modules: (week.modules || []).map((mod) => ({
        title: mod.title, content: mod.content, resources: mod.resources || [], _id: mod._id,
        lessons: (mod.lessons || []).map((lesson) => ({
          _id: lesson._id, title: lesson.title, videoUrl: lesson.videoUrl, duration: lesson.duration || "", resources: lesson.resources || [],
        })),
      })),
      _id: week._id,
    }));

    const payload = { ...editedCourse, durationWeeks: parseInt(editedCourse.durationWeeks, 10), weeks, aiInterviewEnabled };
    delete payload.modules;

    try {
      await onSave(payload);
      toast.success("Course updated successfully!");
      setPendingPdfs({});
      onClose();
    } catch (err) {
      toast.error("Update failed.");
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-navy-900">
      
      {/* Header (Sticky) */}
      <div className="sticky top-0 z-10 px-6 py-4 bg-white dark:bg-navy-850 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Edit3 size={18} className="text-blue-600 dark:text-blue-400"/> Edit Course: {editedCourse.title}
        </h2>
        <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15 rounded-lg transition-colors">
          <XCircle size={22} />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Course Meta Info */}
        <section className="bg-white dark:bg-navy-850 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <div className="md:col-span-4">
                <label className={labelClass}>Course Title *</label>
                <input className={inputClass} name="title" value={editedCourse.title} onChange={handleInputChange} />
              </div>
              <div className="md:col-span-4">
                <label className={labelClass}>Description *</label>
                <textarea className={`${inputClass} min-h-[60px] resize-y`} name="description" value={editedCourse.description} onChange={handleInputChange} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Duration (Weeks) *</label>
                <input type="number" min={1} className={inputClass} name="durationWeeks" value={editedCourse.durationWeeks} onChange={handleInputChange} />
              </div>
          </div>
        </section>

        {/* Weeks & Modules */}
        <section className="space-y-6">
          {editedCourse.weeks.map((week, weekIdx) => (
            <div key={weekIdx} className="bg-slate-100/50 dark:bg-navy-850/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <h4 className="text-sm font-bold text-blue-900 dark:text-blue-400 mb-4 flex items-center gap-2">
                <Video size={16}/> Week {week.weekNumber}
              </h4>
              
              <div className="space-y-4">
                {week.modules.map((mod, modIdx) => (
                  <div key={modIdx} className="bg-white dark:bg-navy-850 border border-slate-200 dark:border-slate-800 rounded-lg p-4 relative group">
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => removeModule(weekIdx, modIdx)} className="p-1.5 text-slate-400 hover:text-red-500 rounded bg-white dark:bg-navy-800 shadow-sm border border-slate-100 dark:border-slate-700">
                        <Trash2 size={14}/>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 pr-10">
                      <div>
                        <label className={labelClass}>Module Title</label>
                        <input className={inputClass} value={mod.title} onChange={(e) => handleModuleChange(weekIdx, modIdx, "title", e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Module Content</label>
                        <input className={inputClass} value={mod.content} onChange={(e) => handleModuleChange(weekIdx, modIdx, "content", e.target.value)} />
                      </div>
                    </div>

                    {/* Lessons */}
                    <div className="pl-3 border-l-2 border-slate-100 dark:border-slate-800 space-y-2">
                      {mod.lessons.map((lesson, lessonIdx) => (
                        <div key={lesson._id || lessonIdx} className="bg-slate-50 dark:bg-navy-900/70 border border-slate-200 dark:border-slate-700/80 rounded-lg p-3 relative group/lesson">
                          <button onClick={() => handleDeleteLesson(weekIdx, modIdx, lessonIdx, lesson)} className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500">
                            <XCircle size={14}/>
                          </button>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-8 mb-3">
                            <input className="w-full text-xs font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 border-b border-slate-200 dark:border-slate-700 py-1 focus:border-blue-500 outline-none transition-colors bg-transparent" placeholder="Lesson Title" value={lesson.title} onChange={(e) => handleLessonChange(weekIdx, modIdx, lessonIdx, "title", e.target.value)} />
                            <input className="w-full text-xs font-mono text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 border-b border-slate-200 dark:border-slate-700 py-1 focus:border-blue-500 outline-none transition-colors bg-transparent" placeholder="Video URL" value={lesson.videoUrl} onChange={(e) => handleLessonChange(weekIdx, modIdx, lessonIdx, "videoUrl", e.target.value)} />
                          </div>

                          {/* AI Action Buttons */}
                          <div className="flex gap-2 mb-3">
                            {(() => {
                              const hasTranscript = lesson.videoId && transcriptMap[lesson.videoId];
                              const isLoading = progressMap[lesson.videoId]?.inProgress && progressMap[lesson.videoId]?.type === "transcript";
                              const canGenerate = !!lesson.videoId && !!lesson._id;
                              return (
                                <button
                                  disabled={isLoading || !canGenerate || hasTranscript}
                                  onClick={() => handleGenerateTranscriptForLesson(lesson)}
                                  className={`px-3 py-1.5 text-[10px] font-bold rounded-md transition-colors ${hasTranscript ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30" : "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 dark:hover:bg-blue-500/25"} disabled:opacity-50`}
                                >
                                  {isLoading ? "Generating..." : hasTranscript ? "Transcript Generated" : "Generate Transcript"}
                                </button>
                              );
                            })()}
                            {(() => {
                              const hasQuiz = lesson.videoId && quizMap[lesson.videoId];
                              const hasTranscript = lesson.videoId && transcriptMap[lesson.videoId];
                              const isLoading = progressMap[lesson.videoId]?.inProgress && progressMap[lesson.videoId]?.type === "quiz";
                              return (
                                <button
                                  disabled={isLoading || !hasTranscript || hasQuiz}
                                  onClick={() => handleGenerateQuizForLesson(lesson)}
                                  className={`px-3 py-1.5 text-[10px] font-bold rounded-md transition-colors ${hasQuiz ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30" : "bg-orange-50 dark:bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-500/30 hover:bg-orange-100 dark:hover:bg-orange-500/25"} disabled:opacity-50`}
                                >
                                  {isLoading ? "Generating..." : hasQuiz ? "Quiz Generated" : "Generate Quiz"}
                                </button>
                              );
                            })()}
                          </div>

                          {/* Progress Bar */}
                          {progressMap[lesson.videoId]?.inProgress && (
                            <div className="w-full mb-3">
                              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                                <span>{progressMap[lesson.videoId]?.type === "quiz" ? "Generating quiz..." : "Generating transcript..."}</span>
                                <span>{progressMap[lesson.videoId].percent}%</span>
                              </div>
                              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                                <div className="bg-blue-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${progressMap[lesson.videoId].percent}%` }} />
                              </div>
                            </div>
                          )}

                          {/* PDF Resources */}
                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                            <label className="inline-flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-bold rounded cursor-pointer hover:bg-slate-50 dark:hover:bg-navy-750 transition-colors">
                              <UploadCloud size={12}/> Attach PDF
                              <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handlePdfSelect(weekIdx, modIdx, lessonIdx, e.target.files[0])} />
                            </label>
                            
                            {pendingPdfs[`${weekIdx}-${modIdx}-${lessonIdx}`] && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-50 dark:bg-yellow-500/15 border border-yellow-200 dark:border-yellow-500/30 text-yellow-700 dark:text-yellow-300 text-[10px] font-semibold rounded">
                                {pendingPdfs[`${weekIdx}-${modIdx}-${lessonIdx}`].name} (Pending)
                                <button onClick={() => handleRemovePendingPdf(weekIdx, modIdx, lessonIdx)} className="text-red-500 ml-1"><XCircle size={10}/></button>
                              </span>
                            )}

                            {lesson.resources?.map((res, resIdx) => (
                              <span key={resIdx} className="inline-flex items-center gap-1 px-2 py-1 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[10px] font-semibold rounded">
                                <FileText size={10} className="text-blue-500"/> {res.name || "Resource"}
                                <a href={ensureAbsoluteUrl(res.url)} target="_blank" rel="noopener noreferrer" className="ml-1 text-blue-600 dark:text-blue-400 hover:underline">View</a>
                                <button onClick={() => handleRemovePdf(weekIdx, modIdx, lessonIdx, resIdx)} className="text-red-500 ml-1"><XCircle size={10}/></button>
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                      <button onClick={() => addLesson(weekIdx, modIdx)} className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors pt-1">
                        <Plus size={12}/> Add Lesson
                      </button>
                    </div>
                  </div>
                ))}
                <button onClick={() => addModule(weekIdx)} className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-navy-800 border border-dashed border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-lg hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <Plus size={14}/> Add Module
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>

      {/* Footer (Sticky) */}
      <div className="sticky bottom-0 z-10 px-6 py-4 bg-white dark:bg-navy-850 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        
        {/* Modern Toggle Switch */}
        <label className="flex items-center gap-3 cursor-pointer group">
          <div className="relative">
            <input type="checkbox" className="sr-only peer" checked={aiInterviewEnabled} onChange={(e) => setAiInterviewEnabled(e.target.checked)} />
            <div className="w-10 h-5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:bg-blue-600 transition-colors duration-300"></div>
            <div className="absolute left-1 top-1 bg-white w-3 h-3 rounded-full transition-transform duration-300 transform peer-checked:translate-x-5 shadow-sm"></div>
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors">
            <ShieldAlert size={14} className={aiInterviewEnabled ? "text-blue-600 dark:text-blue-400" : "text-slate-400"}/> 
            Enable AI Interview
          </span>
        </label>

        <button onClick={handleSave} className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-lg shadow-sm hover:bg-blue-700 transition-colors">
          <Save size={16}/> Save Course
        </button>
      </div>

    </div>
  );
};

export default CourseEditModal;