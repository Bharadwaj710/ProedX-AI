import React, { useEffect, useState, useContext, useRef, useMemo } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "../../api/apiClient";
import {
  Play, CheckCircle, Menu, X, FileText, Video, Lock, Folder,
  ListChecks, Pencil, Trash2, ChevronLeft, ChevronRight, Sparkles, AlertCircle
} from "lucide-react";
import AuthContext from "../../context/AuthContext";
import StudentNavbar from "../../components/StudentNavbar";
import YouTube from "react-youtube";
import ChatAssistant from "../../components/ChatAssistant/ChatAssistant";
import { saveNote, fetchNotes, deleteNote, updateNote } from "../../api/notes";
import { ChatProvider } from "../../context/ChatContext";
import QuizSection from "./QuizSection";
import { ensureAbsoluteUrl } from "../../utils/urlHelper";

// --- Helpers (Kept intact from your code) ---
async function pollForReportById(id, { intervalMs = 3000, maxAttempts = 40, token } = {}) {
  if (!id) throw new Error("No id to poll for report");
  let attempts = 0;
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  while (attempts < maxAttempts) {
    attempts++;
    try {
      const res = await apiClient.get(`/api/aiInterview/report/${id}`, headers ? { headers } : {});
      if (res && res.status === 200 && res.data) return res.data;
      if (res && res.status === 202) { await wait(intervalMs); continue; }
    } catch (err) {
      const status = err?.response?.status;
      if (status === 202 || status === 404) { await wait(intervalMs); continue; }
      if (status === 401) throw new Error("Unauthorized while polling report");
      await wait(intervalMs);
    }
  }
  throw new Error("Report polling timed out");
}

function flattenItems(weeks) {
  const flat = [];
  weeks?.forEach((week, weekIdx) => {
    week.modules?.forEach((mod, modIdx) => {
      mod.lessons?.forEach((lesson, lessonIdx) => {
        flat.push({ type: "video", weekIdx, modIdx, lessonIdx, lesson, week, mod, title: lesson.title, duration: lesson.duration, videoUrl: lesson.videoUrl });
        (lesson.resources || []).forEach((pdf, pdfIdx) => {
          flat.push({ type: "pdf", weekIdx, modIdx, lessonIdx, pdfIdx, lesson, week, mod, title: pdf.name, pdfUrl: pdf.url, resourceName: pdf.name });
        });
      });
    });
  });
  return flat;
}

function getIframePdfUrl(url) {
  if (!url) return "";
  if (url.includes("cloudinary.com") || url.endsWith(".pdf")) {
    return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
  }
  if (url.startsWith("/")) return `${process.env.REACT_APP_API_BASE_URL}${url}`;
  return ensureAbsoluteUrl(url);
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
        materials.push({ weekIdx, modIdx, moduleTitle: `${mod.title || `Module ${modIdx + 1}`} (Week ${week.weekNumber})`, pdfs });
      }
    });
  });
  return materials;
}

const TABS = [
  { key: "transcript", label: "Transcript" },
  { key: "notes", label: "My Notes" },
  { key: "materials", label: "Materials" },
];

const CoursePlayer = () => {
  const { id: courseId } = useParams();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  
  const [savedNotes, setSavedNotes] = useState([]);
  const [selectedText, setSelectedText] = useState("");
  const [currentSelection, setCurrentSelection] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const aiInterviewEnabled = courseData?.aiInterviewEnabled === true;

  const [completedLessons, setCompletedLessons] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [flatItems, setFlatItems] = useState([]);
  const [currentFlatIdx, setCurrentFlatIdx] = useState(0);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const [activeTranscriptIdx, setActiveTranscriptIdx] = useState(-1);
  const [currentTime, setCurrentTime] = useState(0);
  const [player, setPlayer] = useState(null);
  const transcriptRefs = useRef([]);
  const transcriptContainerRef = useRef(null);
  
  const [weekOpen, setWeekOpen] = useState({});
  const [activeTab, setActiveTab] = useState("transcript");
  const [materialsByModule, setMaterialsByModule] = useState([]);
  const [notes, setNotes] = useState([]);
  
  const [openQuizLessonIdx, setOpenQuizLessonIdx] = useState(null);
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  
  const [interviewStatus, setInterviewStatus] = useState(null);
  const [loadingInterviewStatus, setLoadingInterviewStatus] = useState(true);
  const [sessionData, setSessionData] = useState(null);
  const [reportId, setReportId] = useState(null);

  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editContent, setEditContent] = useState("");

  const navigate = useNavigate();

  // Player state change handler (required by YouTube component)
  const handleStateChange = (event) => {};

  // --- Logic Blocks (Maintained exactly from original) ---
  const handleEditNote = (noteId, content) => { setEditingNoteId(noteId); setEditContent(content); };
  const handleSaveEdit = (noteId) => {
    if (!editContent.trim()) return;
    updateNote(noteId, editContent).then(() => {
      fetchNotes(userId, courseId).then((res) => { setSavedNotes(res.data); setNotes(res.data); });
      setEditingNoteId(null);
    });
  };
  const handleDeleteNote = (noteId) => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      deleteNote(noteId).then(() => {
        fetchNotes(userId, courseId).then((res) => { setSavedNotes(res.data); setNotes(res.data); });
      });
    }
  };

  useEffect(() => {
    if (userId && courseId) { fetchNotes(userId, courseId).then((res) => setSavedNotes(res.data)); }
  }, [userId, courseId]);

  const handleTextSelection = (seg, idx, e) => {
    if (currentItemObj?.type === "pdf") return;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) { setSelectedText(""); setCurrentSelection(null); return; }
    const selectedString = selection.toString();
    if (!selectedString.trim()) { setSelectedText(""); setCurrentSelection(null); return; }

    let anchorElem = selection.anchorNode?.parentElement;
    let focusElem = selection.focusNode?.parentElement;
    if (!anchorElem || !focusElem) return;

    let anchorIdx = parseInt(anchorElem.getAttribute("data-index"));
    let focusIdx = parseInt(focusElem.getAttribute("data-index"));
    if (isNaN(anchorIdx) || isNaN(focusIdx)) return;

    let startIdx = anchorIdx < focusIdx ? anchorIdx : focusIdx;
    let endIdx = anchorIdx > focusIdx ? anchorIdx : focusIdx;
    let charStart = 0, charEnd = 0;

    if (startIdx === endIdx) {
      charStart = Math.min(selection.anchorOffset, selection.focusOffset);
      charEnd = Math.max(selection.anchorOffset, selection.focusOffset);
    } else {
      if (anchorIdx < focusIdx) { charStart = selection.anchorOffset; charEnd = selection.focusOffset; } 
      else { charStart = selection.focusOffset; charEnd = selection.anchorOffset; }
    }
    setSelectedText(selectedString);
    setCurrentSelection({ startIdx, endIdx, charStart, charEnd });
  };

  const handleSaveNote = () => {
    if (!selectedText || !currentSelection) return;
    let { startIdx, endIdx, charStart, charEnd } = currentSelection;
    startIdx = Number(startIdx); endIdx = Number(endIdx); charStart = Number(charStart); charEnd = Number(charEnd);

    let selectedTextWithoutTimestamp = "";
    if (startIdx === endIdx) {
      selectedTextWithoutTimestamp = transcript[startIdx].text.slice(charStart, charEnd);
    } else {
      const firstLine = transcript[startIdx].text.slice(charStart);
      const middleLines = transcript.slice(startIdx + 1, endIdx).map((seg) => seg.text).join(" ");
      const lastLine = transcript[endIdx].text.slice(0, charEnd);
      selectedTextWithoutTimestamp = [firstLine, middleLines, lastLine].filter(Boolean).join(" ");
    }
    if (!selectedTextWithoutTimestamp.trim()) return;

    saveNote({
      userId, courseId, lessonTitle: currentLessonData.title,
      noteContent: selectedTextWithoutTimestamp, transcriptIdx: startIdx,
      endIdx, charStart, charEnd,
    }).then(() => fetchNotes(userId, courseId).then((res) => setSavedNotes(res.data)));

    setSelectedText(""); setCurrentSelection(null); window.getSelection().removeAllRanges();
  };

  function renderTranscriptWithHighlights(seg, idx) {
    const text = seg.text;
    let parts = [], lastIdx = 0, highlights = [];

    savedNotes.forEach((note) => {
      if (idx < note.transcriptIdx || idx > note.endIdx) return;
      if (note.transcriptIdx === note.endIdx && idx === note.transcriptIdx) {
        highlights.push({ start: Math.max(0, Math.min(note.charStart, text.length)), end: Math.max(0, Math.min(note.charEnd, text.length)) });
      } else if (idx === note.transcriptIdx) {
        highlights.push({ start: Math.max(0, Math.min(note.charStart, text.length)), end: text.length });
      } else if (idx === note.endIdx) {
        highlights.push({ start: 0, end: Math.max(0, Math.min(note.charEnd, text.length)) });
      } else if (idx > note.transcriptIdx && idx < note.endIdx) {
        highlights.push({ start: 0, end: text.length });
      }
    });

    if (highlights.length === 0) return text;
    highlights.sort((a, b) => a.start - b.start);
    let merged = [];
    highlights.forEach((h) => {
      if (!merged.length || h.start > merged[merged.length - 1].end) merged.push(h);
      else merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, h.end);
    });

    merged.forEach((h, i) => {
      if (h.start > lastIdx) parts.push(text.slice(lastIdx, h.start));
      parts.push(<span key={i} className="bg-yellow-200 font-semibold px-1 rounded cursor-pointer" title="Saved Note">{text.slice(h.start, h.end)}</span>);
      lastIdx = h.end;
    });
    if (lastIdx < text.length) parts.push(text.slice(lastIdx));
    return parts;
  }

  useEffect(() => {
    if (!player) return;
    const interval = setInterval(() => setCurrentTime(player.getCurrentTime()), 500);
    return () => clearInterval(interval);
  }, [player]);

  useEffect(() => {
    if (!Array.isArray(transcript) || transcript.length === 0) { setActiveTranscriptIdx(-1); return; }
    const idx = transcript.findIndex((seg, i) => {
      const nextStart = transcript[i + 1]?.start ?? Infinity;
      return currentTime >= seg.start && currentTime < nextStart;
    });
    setActiveTranscriptIdx(idx === -1 && currentTime >= transcript[transcript.length - 1]?.start ? transcript.length - 1 : idx);
  }, [currentTime, transcript]);

  useEffect(() => {
    const container = transcriptContainerRef.current;
    const activeLine = transcriptRefs.current[activeTranscriptIdx];
    if (container && activeLine && activeTranscriptIdx !== -1) {
      const containerTop = container.getBoundingClientRect().top;
      const lineTop = activeLine.getBoundingClientRect().top;
      container.scrollTo({ top: container.scrollTop + (lineTop - containerTop), behavior: "smooth" });
    }
  }, [activeTranscriptIdx]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes, progressRes] = await Promise.all([
          apiClient.get(`/api/courses/${courseId}`),
          apiClient.get(`/api/progress/${userId}/${courseId}`),
        ]);
        const courseData = Array.isArray(courseRes.data) ? courseRes.data[0] : courseRes.data;
        setCourseData(courseData);
        
        const apiCompleted = progressRes.data.completedLessons;
        setCompletedLessons(Array.isArray(apiCompleted) ? apiCompleted : []);
        setQuizResults(progressRes.data.quizResults || []);
        
        const flat = flattenItems(courseRes.data.weeks || []);
        setFlatItems(flat);
        setCurrentFlatIdx(location.state?.flatIdx ?? 0);
      } catch (err) {
        setCompletedLessons([]); setQuizResults([]);
      }
    };
    if (userId) fetchData();
  }, [courseId, userId, location.state]);

  const currentItemObj = flatItems[currentFlatIdx] || {};
  const currentLessonData = currentItemObj.lesson || {};

  const isCompleted = currentItemObj.type === "pdf"
    ? Array.isArray(completedLessons) && completedLessons.includes(currentItemObj.title)
    : Array.isArray(completedLessons) && completedLessons.includes(currentLessonData._id);

  const getYouTubeId = (url) => {
    if (!url) return "";
    const regExp = /(?:youtube\.com\/.*v=|youtu\.be\/|youtube\.com\/embed\/)([0-9A-Za-z_-]{11})/;
    const match = url.match(regExp);
    return match ? match[1] : "";
  };

  const handleMarkAsCompleted = async () => {
    const lessonObj = flatItems[currentFlatIdx]?.lesson;
    if (!lessonObj?._id) return;
    try {
      await apiClient.post(`/api/progress/complete`, { userId, courseId, lessonId: lessonObj._id });
      setCompletedLessons((prev) => Array.isArray(prev) ? [...prev, lessonObj._id] : [lessonObj._id]);
      
      // Auto-advance if not at the end
      if (currentFlatIdx < flatItems.length - 1) goNext();
    } catch (err) {}
  };

  const handleLessonClick = (flatIdx) => { setCurrentFlatIdx(flatIdx); setSidebarOpen(false); };
  const goPrev = () => setCurrentFlatIdx((idx) => Math.max(0, idx - 1));
  const goNext = () => setCurrentFlatIdx((idx) => Math.min(flatItems.length - 1, idx + 1));

  useEffect(() => {
    const lessonId = currentItemObj?.lesson?._id;
    if (!lessonId) { setTranscript([]); return; }
    setTranscriptLoading(true); setTranscript([]); setActiveTranscriptIdx(-1);
    apiClient.get(`/api/transcripts/by-lesson/${lessonId}`)
      .then((res) => { setTranscript(Array.isArray(res.data.transcript) ? res.data.transcript : []); })
      .catch(() => setTranscript([]))
      .finally(() => setTranscriptLoading(false));
  }, [flatItems, currentFlatIdx]);

  useEffect(() => {
    if (userId && courseId) fetchNotes(userId, courseId).then((res) => setNotes(res.data));
  }, [userId, courseId, savedNotes]);

  useEffect(() => {
    if (courseData && courseData.weeks) setMaterialsByModule(getAllMaterialsByModule(courseData.weeks));
  }, [courseData]);

  const handleOpenPdf = (flatIdx, pdfUrl, resourceName) => {
    setCurrentFlatIdx(flatIdx);
    window.history.replaceState({ ...window.history.state, pdfUrl, isPdf: true, resourceName, flatIdx }, "");
  };

  const getQuizResult = (lessonId) => quizResults.find((q) => q.lessonId === lessonId);
  const isQuizPassed = (lessonId) => { const qr = getQuizResult(lessonId); return qr && qr.passed; };
  const isLessonLocked = (flatIdx) => {
    if (flatIdx === 0) return false;
    const prevLessonIdx = flatItems.slice(0, flatIdx).reverse().find((item) => item.type === "video");
    if (!prevLessonIdx) return false;
    return !isQuizPassed(prevLessonIdx.lesson?._id);
  };
  const isQuizLocked = (lessonId) => !(Array.isArray(completedLessons) && completedLessons.includes(lessonId));

  const allLessonsCompleted = useMemo(() => {
    if (!courseData || !completedLessons || !quizResults) return false;
    const allLessonIds = courseData.weeks?.flatMap((w) => w.modules)?.flatMap((m) => m.lessons)?.map((l) => l._id);
    return Array.isArray(completedLessons) && allLessonIds.every((id) => completedLessons.includes(id));
  }, [courseData, completedLessons, quizResults]);

  useEffect(() => {
    let cancelled = false;
    const fetchInterviewSession = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) { setInterviewStatus("not-started"); setLoadingInterviewStatus(false); return; }
        const res = await apiClient.get(`/api/aiInterview/session/${userId}/${courseId}`);
        if (cancelled) return;
        const session = res.data;
        setInterviewStatus(session.status || "not-started");
        setSessionData(session);

        if (session.hasReport) {
          try {
            const report = await apiClient.get(`/api/aiInterview/report/${session._id}`);
            if (!cancelled) setReportId(report.data._id || report.data.report?._id || report.data?.session || session._id);
          } catch (err) {}
        } else if (session.status === "completed" || session.status === "terminated") {
          (async () => {
            try {
              const report = await pollForReportById(session._id, { intervalMs: 3000, maxAttempts: 40, token });
              if (!cancelled) {
                setSessionData((prev) => ({ ...(prev || {}), hasReport: true }));
                setReportId(report._id || report.report?._id || report.session || session._id);
              }
            } catch (err) {
              if (!cancelled) setInterviewStatus("analyzing-timeout");
            }
          })();
        }
      } catch (err) {
        setInterviewStatus("not-started");
      } finally {
        if (!cancelled) setLoadingInterviewStatus(false);
      }
    };
    if (aiInterviewEnabled && allLessonsCompleted && userId) fetchInterviewSession();
    else setLoadingInterviewStatus(false);
    return () => { cancelled = true; };
  }, [aiInterviewEnabled, allLessonsCompleted, userId, courseId]);

  if (!courseData || !courseData.weeks) return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 flex items-center justify-center transition-colors duration-200">
      <div className="w-10 h-10 border-2 border-blue-200 dark:border-slate-800 border-t-blue-800 dark:border-t-blue-500 rounded-full animate-spin"/>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-navy-950 font-sans text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <StudentNavbar />
      
      {/* MAIN LAYOUT */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* ─── SIDEBAR (Course Content) ─── */}
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        <div className={`fixed lg:static inset-y-0 left-0 z-50 w-80 xl:w-96 bg-white dark:bg-navy-850 border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col transform transition-transform duration-300 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
          
          {/* Sidebar Header */}
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-navy-900/70">
            <div>
              <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Course Path</p>
              <h2 className="text-[15px] font-bold text-blue-950 dark:text-slate-100 leading-snug line-clamp-2" title={courseData.title}>
                {courseData.title}
              </h2>
            </div>
            <button onClick={() => setSidebarOpen(false)} aria-label="Close course sidebar" className="lg:hidden p-2 rounded-lg bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white">
              <X size={18} />
            </button>
          </div>

          {/* Sidebar Content (Scrollable) */}
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
            <div className="p-3">
              {courseData.weeks?.map((week, weekIdx) => {
                // Default to open (true) if the key hasn't been set yet
                const isWeekOpen = weekOpen[weekIdx] !== false;
                return (
                  <div key={weekIdx} className="mb-3 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                  
                    {/* Week Toggle */}
                    <button
                      className="w-full text-left px-4 py-3.5 bg-slate-50 dark:bg-navy-900/80 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors flex items-center justify-between"
                      onClick={() => setWeekOpen((prev) => ({ ...prev, [weekIdx]: !isWeekOpen }))}
                    >
                      <span className="font-bold text-blue-950 dark:text-slate-100 text-[14px]">
                        Week {weekIdx + 1}{week.title ? ` — ${week.title}` : ""}
                      </span>
                      <span className="text-slate-400 text-xs">
                        {isWeekOpen ? "▲" : "▼"}
                      </span>
                    </button>

                    {/* Modules & Lessons */}
                    {isWeekOpen && (
                      <div className="bg-white dark:bg-navy-850 pb-2">
                        {week.modules?.map((mod, modIdx) => (
                          <div key={modIdx} className="pt-2">
                            {mod.title && (
                              <div className="px-4 py-2 text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                {mod.title}
                              </div>
                            )}
                            {mod.lessons?.map((lesson, lessonIdx) => {
                              const flatIdx = flatItems.findIndex((fi) => fi.type === "video" && fi.lesson?._id === lesson._id);
                              if (flatIdx === -1) return null;
                              
                              const isActive = flatIdx === currentFlatIdx;
                              const locked = isLessonLocked(flatIdx);
                              const completed = Array.isArray(completedLessons) && completedLessons.includes(lesson._id);
                              const quizResult = getQuizResult(lesson._id);
                              const quizLocked = isQuizLocked(lesson._id);
                              const quizPassed = quizResult && quizResult.passed;

                              return (
                                <div key={lesson._id} className="mb-1 px-2">
                                
                                  {/* Lesson Item */}
                                  <button
                                    disabled={locked}
                                    onClick={() => !locked && handleLessonClick(flatIdx)}
                                    className={`w-full text-left px-3 py-3 flex items-start gap-3 rounded-lg transition-all duration-200
                                      ${isActive ? "bg-blue-50 dark:bg-blue-500/15 border border-blue-200/60 dark:border-blue-500/30 shadow-sm" : "border border-transparent hover:bg-slate-50 dark:hover:bg-navy-800"}
                                      ${locked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                                    `}
                                  >
                                    <div className="mt-0.5 flex-shrink-0">
                                      {completed ? (
                                        <CheckCircle size={16} className="text-emerald-500 dark:text-emerald-400" />
                                      ) : locked ? (
                                        <Lock size={16} className="text-slate-400 dark:text-slate-500" />
                                      ) : (
                                        <Play size={16} className={isActive ? "text-blue-600 dark:text-blue-400 fill-current" : "text-slate-400"} />
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0 pr-2">
                                      <p className={`text-[14px] font-semibold leading-snug ${isActive ? "text-blue-900 dark:text-blue-300" : "text-slate-700 dark:text-slate-200"}`}>
                                        {lesson.title}
                                      </p>
                                      {lesson.duration && <p className="text-[12px] font-medium text-slate-400 dark:text-slate-500 mt-0.5">{lesson.duration}</p>}
                                    </div>
                                  </button>

                                  {/* Quiz Item (Attached to lesson) */}
                                  <div className="pl-9 pr-1 pt-1 mb-2">
                                    <button
                                      disabled={quizLocked}
                                      onClick={() => !quizLocked && setQuizModalOpen(true) & setOpenQuizLessonIdx(flatIdx)}
                                      className={`w-full text-left px-3 py-2.5 flex items-center justify-between rounded-lg border text-[13px] font-bold transition-all duration-200
                                        ${quizLocked ? "bg-slate-50 dark:bg-navy-900 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed" : "bg-yellow-50 dark:bg-amber-500/15 hover:bg-yellow-100 dark:hover:bg-amber-500/25 border-yellow-200 dark:border-amber-500/30 text-yellow-800 dark:text-amber-300 shadow-sm"}
                                        ${quizPassed ? "!bg-emerald-50 dark:!bg-emerald-500/15 !border-emerald-200 dark:!border-emerald-500/30 !text-emerald-800 dark:!text-emerald-300" : ""}
                                        ${quizResult && !quizPassed ? "!bg-red-50 dark:!bg-red-500/15 !border-red-200 dark:!border-red-500/30 !text-red-800 dark:!text-red-300" : ""}
                                      `}
                                    >
                                      <div className="flex items-center gap-2">
                                        <ListChecks size={14} className={quizPassed ? "text-emerald-600" : quizResult && !quizPassed ? "text-red-600" : quizLocked ? "text-slate-400" : "text-yellow-600"} />
                                        <span>Quiz</span>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        {quizPassed && <CheckCircle size={14} className="text-emerald-600" />}
                                        {quizLocked && <Lock size={12} className="text-slate-400" />}
                                        {quizResult && !quizPassed && <span>{quizResult.score ?? 0}%</span>}
                                      </div>
                                    </button>
                                  </div>

                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* AI Interview — shown below all lessons */}
              {aiInterviewEnabled && (
                <div className="mt-4 p-3">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-900 p-4">
                    <p className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">AI Interview</p>
                    {loadingInterviewStatus ? (
                      <div className="flex items-center justify-center p-2 text-sm font-semibold text-slate-500 dark:text-slate-400">Checking status...</div>
                    ) : interviewStatus === "completed" || interviewStatus === "terminated" ? (
                      sessionData?.hasReport ? (
                        <button onClick={() => navigate(`/ai-interview-analysis/${reportId || sessionData?._id}`)} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-950 dark:bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-900 dark:hover:bg-blue-500 shadow-md transition-all hover:-translate-y-0.5">
                          <Sparkles size={16}/> View AI Report
                        </button>
                      ) : interviewStatus === "analyzing-timeout" ? (
                        <button onClick={() => window.location.reload()} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm font-bold rounded-xl hover:bg-red-100 dark:hover:bg-red-500/25 transition-all">
                          <AlertCircle size={16}/> Retry Analysis
                        </button>
                      ) : (
                        <button disabled className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-yellow-50 dark:bg-amber-500/15 border border-yellow-200 dark:border-amber-500/30 text-yellow-700 dark:text-amber-300 text-sm font-bold rounded-xl opacity-70 cursor-wait">
                          <div className="w-4 h-4 border-2 border-yellow-600 dark:border-amber-400 border-t-transparent rounded-full animate-spin"/> Analyzing...
                        </button>
                      )
                    ) : (
                      <button
                        onClick={() => allLessonsCompleted && navigate(`/ai-interview-instructions?courseId=${courseId}`)}
                        disabled={!allLessonsCompleted}
                        className={`w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold rounded-xl transition-all duration-300 shadow-sm
                          ${allLessonsCompleted ? "bg-blue-600 text-white hover:bg-blue-700 hover:-translate-y-0.5" : "bg-slate-200 dark:bg-navy-800 text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-300/50 dark:border-slate-700/50"}
                        `}
                      >
                        <Video size={16}/> Start AI Interview
                      </button>
                    )}
                    {!allLessonsCompleted && (
                      <p className="text-[11px] text-slate-400 text-center mt-2 font-medium">Complete all lessons to unlock</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* ─── MAIN PLAYER AREA ─── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-[#F8F9FA] dark:bg-navy-950 relative transition-colors duration-200">
          
          {/* Mobile Menu Bar */}
          <div className="lg:hidden bg-white dark:bg-navy-850 border-b border-slate-200 dark:border-slate-800 p-4 sticky top-0 z-30 flex items-center shadow-sm">
            <button onClick={() => setSidebarOpen(true)} className="flex items-center gap-2 text-slate-600 dark:text-slate-200 font-bold text-sm bg-slate-100 dark:bg-navy-800 px-3 py-1.5 rounded-lg">
              <Menu size={16} /> Course Contents
            </button>
          </div>

          <div className="max-w-5xl mx-auto w-full p-4 sm:p-6 lg:p-8">
            
            {/* Player Header */}
            <div className="mb-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
                {currentItemObj.week && <span>Week {currentItemObj.weekIdx + 1}</span>}
                {currentItemObj.mod && <span>• Module {currentItemObj.modIdx + 1}</span>}
                {currentItemObj.type === "video" ? <span>• Lesson</span> : currentItemObj.type === "pdf" ? <span>• Reading</span> : ""}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-blue-950 dark:text-slate-100 leading-tight">
                {currentItemObj.title}
              </h1>
            </div>

            {/* Video / PDF Container (Theater Mode Style) */}
            <div className="relative w-full aspect-video bg-slate-950 rounded-2xl overflow-hidden shadow-xl shadow-blue-900/10 border border-slate-800/20 ring-1 ring-white/10">
              {currentItemObj.type === "pdf" ? (
                <iframe
                  src={getIframePdfUrl(currentItemObj.pdfUrl)}
                  title={currentItemObj.resourceName || "PDF Viewer"}
                  className="w-full h-full bg-white"
                  frameBorder="0"
                  allowFullScreen
                />
              ) : currentItemObj.videoUrl ? (
                <YouTube
                  videoId={getYouTubeId(currentItemObj.videoUrl)}
                  className="absolute inset-0 w-full h-full"
                  iframeClassName="w-full h-full"
                  opts={{ width: "100%", height: "100%", playerVars: { modestbranding: 1, rel: 0 } }}
                  onReady={(event) => setPlayer(event.target)}
                  onStateChange={handleStateChange}
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-navy-900">
                  <Video size={48} className="mb-4 opacity-20"/>
                  <p className="font-semibold">Media not available</p>
                </div>
              )}
            </div>

            {/* Player Controls Bar */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-navy-850 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 shadow-sm">
              <button
                onClick={handleMarkAsCompleted}
                disabled={isCompleted}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-200 shadow-sm
                  ${isCompleted ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5"}
                `}
              >
                <CheckCircle size={18} /> {isCompleted ? "Completed" : "Mark as Completed"}
              </button>
              
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button onClick={goPrev} disabled={currentFlatIdx === 0} className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-4 py-3 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-200 font-bold hover:bg-slate-200 dark:hover:bg-navy-750 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  <ChevronLeft size={16}/> Prev
                </button>
                <button onClick={goNext} disabled={currentFlatIdx === flatItems.length - 1} className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-4 py-3 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-200 font-bold hover:bg-slate-200 dark:hover:bg-navy-750 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  Next <ChevronRight size={16}/>
                </button>
              </div>
            </div>

            {/* Content Tabs (Transcript, Notes, Materials) */}
            <div className="mt-8 bg-white dark:bg-navy-850 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 shadow-sm overflow-hidden">
              <div className="flex border-b border-slate-100 dark:border-slate-800 overflow-x-auto hide-scrollbar bg-slate-50/50 dark:bg-navy-900/70">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    className={`flex-1 sm:flex-none px-6 py-4 font-bold text-sm transition-colors whitespace-nowrap border-b-2
                      ${activeTab === tab.key ? "text-blue-700 dark:text-blue-400 border-blue-600 dark:border-blue-500 bg-white dark:bg-navy-850" : "text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-navy-800/60"}
                    `}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-0 bg-white dark:bg-navy-850 min-h-[300px]">
                
                {/* Transcript Tab */}
                {activeTab === "transcript" && (
                  <div className="relative">
                    {currentItemObj.type === "pdf" ? (
                      <div className="p-10 text-center text-slate-400 font-medium flex flex-col items-center">
                        <FileText size={32} className="mb-3 opacity-30"/> Transcript not available for documents.
                      </div>
                    ) : (
                      <div className="max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 p-2" ref={transcriptContainerRef}>
                        
                        {/* Floating Save Note Button */}
                        <AnimatePresence>
                          {selectedText && currentSelection && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="sticky top-4 z-10 flex justify-center pointer-events-none">
                              <button onClick={handleSaveNote} className="pointer-events-auto flex items-center gap-2 bg-blue-950 text-white px-5 py-2.5 rounded-full font-bold shadow-lg hover:bg-blue-900 hover:scale-105 transition-all border border-blue-800">
                                <FileText size={14}/> Save Highlighted Note
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {transcriptLoading ? (
                          <div className="p-10 text-center text-slate-400 font-medium">Loading transcript...</div>
                        ) : !Array.isArray(transcript) || transcript.length === 0 ? (
                          <div className="p-10 text-center text-slate-400 font-medium">No transcript available for this video.</div>
                        ) : (
                          <ul className="py-2 px-2 sm:px-6">
                            {transcript.map((seg, idx) => (
                              <li
                                key={idx} ref={(el) => (transcriptRefs.current[idx] = el)}
                                onClick={() => player && player.seekTo(seg.start, true)}
                                className={`group flex gap-4 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 border border-transparent
                                  ${idx === activeTranscriptIdx ? "bg-blue-50 dark:bg-blue-500/15 border-blue-100 dark:border-blue-500/30 shadow-sm" : "hover:bg-slate-50 dark:hover:bg-navy-800"}
                                `}
                              >
                                <span className={`w-12 flex-shrink-0 text-xs font-bold pt-0.5 select-none ${idx === activeTranscriptIdx ? "text-blue-600 dark:text-blue-400" : "text-slate-400 group-hover:text-slate-500 dark:group-hover:text-slate-300"}`}>
                                  {Math.floor(seg.start / 60).toString().padStart(2, "0")}:{Math.floor(seg.start % 60).toString().padStart(2, "0")}
                                </span>
                                <p
                                  className={`flex-1 text-[15px] leading-relaxed note-selectable ${idx === activeTranscriptIdx ? "text-blue-950 dark:text-slate-100 font-medium" : "text-slate-600 dark:text-slate-300"}`}
                                  data-index={idx}
                                  style={{ userSelect: "text" }}
                                  onMouseUp={(e) => handleTextSelection(seg, idx, e)}
                                >
                                  {renderTranscriptWithHighlights(seg, idx)}
                                </p>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Notes Tab */}
                {activeTab === "notes" && (
                  <div className="p-6 max-h-[400px] overflow-y-auto scrollbar-thin">
                    {notes.filter((n) => n.lessonTitle === currentLessonData.title).length === 0 ? (
                      <div className="p-10 text-center text-slate-400 flex flex-col items-center">
                        <Pencil size={32} className="mb-3 opacity-30"/>
                        <p className="font-medium">No notes saved for this lesson.</p>
                        <p className="text-sm mt-1">Highlight text in the transcript to save a note.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {notes.filter((n) => n.lessonTitle === currentLessonData.title).map((note) => (
                          <div key={note._id} className="p-5 border border-yellow-200/60 dark:border-amber-500/25 rounded-xl bg-yellow-50/50 dark:bg-amber-500/10 shadow-sm">
                            <div className="flex justify-between items-start mb-3">
                              <div className="font-bold text-yellow-800 dark:text-amber-300 flex items-center gap-2">
                                <FileText size={14}/> {note.lessonTitle}
                              </div>
                              <div className="flex gap-1.5">
                                <button onClick={() => handleEditNote(note._id, note.noteContent)} className="p-1.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 rounded-md text-slate-500 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 transition-colors shadow-sm"><Pencil size={14} /></button>
                                <button onClick={() => handleDeleteNote(note._id)} className="p-1.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 rounded-md text-slate-500 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 transition-colors shadow-sm"><Trash2 size={14} /></button>
                              </div>
                            </div>
                            
                            {editingNoteId === note._id ? (
                              <div className="mt-2">
                                <textarea className="w-full p-3 border border-blue-200 dark:border-slate-700 rounded-xl bg-white dark:bg-navy-900 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 ring-blue-500/20 outline-none" value={editContent} onChange={(e) => setEditContent(e.target.value)} rows={3} />
                                <div className="flex gap-2 mt-3">
                                  <button className="bg-blue-600 text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-blue-700" onClick={() => handleSaveEdit(note._id)}>Save Changes</button>
                                  <button className="bg-slate-200 dark:bg-navy-800 text-slate-700 dark:text-slate-200 font-bold text-xs px-4 py-2 rounded-lg hover:bg-slate-300 dark:hover:bg-navy-750" onClick={() => setEditingNoteId(null)}>Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed">{note.noteContent}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Materials Tab */}
                {activeTab === "materials" && (
                  <div className="p-6 max-h-[400px] overflow-y-auto scrollbar-thin">
                    {materialsByModule.length === 0 ? (
                      <div className="p-10 text-center text-slate-400 flex flex-col items-center">
                        <Folder size={32} className="mb-3 opacity-30"/>
                        <p className="font-medium">No materials uploaded for this course.</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {materialsByModule.map((mod, idx) => (
                          <div key={idx}>
                            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">{mod.moduleTitle}</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {mod.pdfs.map((pdf, pdfIdx) => (
                                <button
                                  key={pdfIdx}
                                  onClick={() => handleOpenPdf(flatItems.findIndex((item) => item.type === "pdf" && item.pdfUrl === pdf.pdfUrl), pdf.pdfUrl, pdf.pdfName)}
                                  className="flex items-start gap-3 p-4 border border-slate-200/80 dark:border-slate-700/70 rounded-xl hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-md hover:bg-blue-50/30 dark:hover:bg-navy-800 transition-all text-left group bg-white dark:bg-navy-900/70"
                                >
                                  <div className="p-2 bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors"><FileText size={18} /></div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-400 truncate">{pdf.pdfName}</p>
                                    {pdf.lessonTitle && <p className="text-xs text-slate-400 mt-0.5 truncate">From: {pdf.lessonTitle}</p>}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Floating Chat Assistant */}
      <ChatProvider courseId={courseId}>
        <ChatAssistant courseId={courseId} />
      </ChatProvider>

      {/* Quiz Modal */}
      {quizModalOpen && openQuizLessonIdx !== null && (
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-3xl">
            <QuizSection
              lessonId={flatItems[openQuizLessonIdx]?.lesson?._id}
              courseId={courseId}
              userId={userId}
              onClose={() => { setQuizModalOpen(false); setOpenQuizLessonIdx(null); }}
              onComplete={async () => {
                try {
                  const res = await apiClient.get(`/api/progress/${userId}/${courseId}`);
                  setCompletedLessons(res.data.completedLessons || []);
                  setQuizResults(res.data.quizResults || []);
                } catch (err) { console.error("❌ Failed to refresh progress:", err); }
              }}
              goToNextLesson={() => setCurrentFlatIdx((idx) => Math.min(flatItems.length - 1, idx + 1))}
              goToCurrentLesson={() => setCurrentFlatIdx((idx) => idx)}
            />
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CoursePlayer;