import React, { useEffect, useRef, useState } from "react";
import apiClient from "../../api/apiClient";
import { useLocation, useNavigate } from "react-router-dom";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { jwtDecode } from "jwt-decode";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bot, Camera, Mic, AlertTriangle, ShieldAlert, Timer, 
  FastForward, ArrowRight, CheckCircle, XCircle, Activity 
} from "lucide-react";

// --- Animation Helpers ---
const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
};

const cardBaseClass = "bg-white border border-slate-200/80 rounded-2xl shadow-sm";

const QUESTION_TIME = 120;
const READING_TIME = 20;

const AIInterview = () => {
  const { transcript: liveTranscript, resetTranscript } = useSpeechRecognition();
  const [step, setStep] = useState("intro");
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [phase, setPhase] = useState("reading"); // "reading" | "answering"
  const token = localStorage.getItem("token");
  const [terminated, setTerminated] = useState(false);
  const [cheatingMessage, setCheatingMessage] = useState("");
  const [warning, setWarning] = useState("");
  const [recording, setRecording] = useState(false);
  const [loadingNextQuestion, setLoadingNextQuestion] = useState(false);
  const [questions, setQuestions] = useState([]); // store all questions
  const [skipped, setSkipped] = useState([]); // index of skipped questions
  
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const frameIntervalRef = useRef(null);
  const timestampsRef = useRef([]);
  const location = useLocation();
  const courseId = new URLSearchParams(location.search).get("courseId");
  const [skipDisabled, setSkipDisabled] = useState(false);
  const timedOutTriggeredRef = useRef(false);
  const [transcript, setTranscript] = useState([]);
  const lastWarningRef = useRef(0); // for cooldown
  const [remainingAttempts, setRemainingAttempts] = useState(3);
  const [warningMessage, setWarningMessage] = useState("");
  const mediaRecorderRef = useRef(null);
  const [videoBlob, setVideoBlob] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [reportId, setReportId] = useState(null);
  const [analysisMessage, setAnalysisMessage] = useState("Analyzing your interview...");
  const [progress, setProgress] = useState(10);

  const navigate = useNavigate();

  const pollForReport = async (sessionId) => {
    if (!sessionId) {
      setAnalyzing(false);
      toast.error("Error: Invalid session ID");
      return;
    }

    let attempts = 0;
    const maxAttempts = 40; // ≈ 2 minutes
    const pollInterval = 3000;

    setProgress(30);
    setAnalyzing(true);
    setStep("analyzing");

    const poll = async () => {
      if (attempts >= maxAttempts) {
        setAnalyzing(false);
        toast.error("Report generation is taking longer than expected. You can view it later in your dashboard.");
        navigate(`/ai-interview-analysis/${courseId}`);
        return;
      }
      attempts++;

      try {
        const res = await apiClient.get(`/api/aiInterview/report/${sessionId}`);
        setProgress(Math.min(95, 30 + Math.floor((attempts / maxAttempts) * 65)));

        if (res.data && (res.data.report || res.data._id || res.data.finished)) {
          setAnalyzing(false);
          navigate(`/ai-interview-analysis/${courseId}`);
          return;
        }
      } catch (err) {
        if (err.response?.status !== 404) {
          console.warn("⚠️ poll error:", err.message || err);
        }
      }
      setTimeout(poll, pollInterval);
    };
    poll();
  };

  const phaseRef = useRef(phase);

  useEffect(() => {
    const checkIfCompleted = async () => {
      if (!courseId) return;
      try {
        const res = await apiClient.get(`/api/aiInterview/report/${courseId}`);
        if (res.data && res.data._id) {
          setStep("completed-report");
        }
      } catch {}
    };
    checkIfCompleted();
  }, [courseId]);

  useEffect(() => {
    if (step === "analyzing") {
      const messages = [
        "Analyzing your responses...",
        "Evaluating tone and clarity...",
        "Detecting facial confidence...",
        "Assessing eye contact and expression...",
        "Generating your performance report...",
        "Almost done... preparing results!",
      ];
      let index = 0;
      let pct = 10;
      const interval = setInterval(() => {
        setAnalysisMessage(messages[index]);
        pct = Math.min(pct + 15, 95);
        setProgress(pct);
        index = (index + 1) % messages.length;
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [step]);

  useEffect(() => {
    async function getWebcam() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: true,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
          };
        }
      } catch (err) {
        alert("Failed to access webcam. Please allow camera/mic.");
      }
    }
    getWebcam();
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      clearInterval(timerRef.current);
      clearInterval(frameIntervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (step === "interview" && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current.play();
      };
    }
  }, [step]);

  const startPhaseTimer = (phaseType) => {
    setPhase(phaseType);
    phaseRef.current = phaseType;
    setTimeLeft(phaseType === "reading" ? READING_TIME : QUESTION_TIME);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;

        if (next <= 0 && phaseRef.current === "reading") {
          phaseRef.current = "answering";
          setPhase("answering");
          try { SpeechRecognition.startListening({ continuous: true }); } catch {}
          resetTranscript();
          return QUESTION_TIME;
        }

        if (next <= 0 && phaseRef.current === "answering") {
          try { SpeechRecognition.stopListening(); } catch {}
          clearInterval(timerRef.current);
          timerRef.current = null;
          setTimeout(() => handleNext(false, true), 0);
          return 0;
        }

        if (phaseRef.current === "answering" && next === 20) {
          toast.warn("⏳ Hurry up! Less than 20 seconds left to answer!");
        }
        return next;
      });
    }, 1000);
  };

  const handleSkip = async (timedOut = false) => {
    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);

    setSkipped((prev) => prev.includes(questionIndex) ? prev : [...prev, questionIndex]);
    setAnswers((prev) => {
      const exists = prev.find((a) => a.index === questionIndex);
      return exists ? prev : [...prev, { index: questionIndex, answer: "" }];
    });

    if (timestampsRef.current.length > 0) {
      timestampsRef.current[timestampsRef.current.length - 1].end = Date.now();
    }

    try {
      await apiClient.post(`/api/aiInterview/save-answer`, {
        question: currentQuestion, answer: "", transcript: "", index: questionIndex,
        studentId: decoded.userId, skip: true, timedOut, courseId: courseId,
      });

      const res = await apiClient.post(`/api/aiInterview/next-question?courseId=${courseId}`, {
        answer: "", question: currentQuestion, transcript: "", studentId: decoded.userId, skip: true, timedOut,
      });

      if (res.data.finished) {
        stopRecording();
        clearInterval(frameIntervalRef.current);
        uploadFinalInterview();
      } else {
        const nextIndex = res.data.isRevisit ? res.data.revisitIndex : res.data.index ?? questionIndex + 1;
        setCurrentQuestion(res.data.question);
        setQuestionIndex(nextIndex);
        setSkipDisabled(!!res.data.disableSkip);
        resetTranscript();
        startPhaseTimer("reading");
        timestampsRef.current.push({ question: nextIndex, start: Date.now() });
      }
    } catch (err) {
      toast.error("❌ Failed to skip question.");
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    const mr = new MediaRecorder(streamRef.current, { mimeType: "video/webm;codecs=vp8,opus" });
    mediaRecorderRef.current = mr;
    chunksRef.current = [];

    mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    mr.onstop = () => {
      const fullBlob = new Blob(chunksRef.current, { type: "video/webm" });
      setVideoBlob(fullBlob);
    };
    mr.start();
    setRecording(true);
  };

  const uploadTerminatedInterview = async (finalBlob) => {
    if (!finalBlob) return;
    setAnalyzing(true);
    setStep("analyzing");
    setProgress(10);
    cleanupMediaAndTimers();

    const formData = new FormData();
    formData.append("video", finalBlob, "terminated.webm");
    formData.append("answers", JSON.stringify(answers));
    formData.append("timestamps", JSON.stringify(timestampsRef.current));
    formData.append("questions", JSON.stringify(questions));
    if (courseId) formData.append("courseId", courseId);

    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded?.userId) formData.append("studentId", decoded.userId);
      } catch {}
    }

    try {
      const res = await apiClient.post(`/api/aiInterview/terminate`, formData);
      const { reportId, sessionId } = res.data || {};
      pollForReport(reportId || sessionId || courseId);
    } catch (err) {
      setAnalyzing(false);
      toast.error("Upload failed during termination.");
    }
  };

  const stopRecording = async (isTerminated = false) => {
    return new Promise((resolve) => {
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
          mediaRecorderRef.current.onstop = async () => {
            const fullBlob = new Blob(chunksRef.current, { type: "video/webm" });
            setVideoBlob(fullBlob);
            if (isTerminated) await uploadTerminatedInterview(fullBlob);
            resolve();
          };
          mediaRecorderRef.current.stop();
        } else {
          resolve();
        }

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      } catch (err) { resolve(); }
    });
  };

  const processingRef = useRef(false);
  const WARNING_COOLDOWN_MS = 6000;

  const startCheatingDetection = () => {
    const canvas = document.createElement("canvas");
    frameIntervalRef.current = setInterval(async () => {
      if (processingRef.current) return;
      processingRef.current = true;

      try {
        const video = videoRef.current;
        if (!video || video.readyState < 2) {
          processingRef.current = false; return;
        }

        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.7));
        if (!blob) { processingRef.current = false; return; }

        const formData = new FormData();
        formData.append("frame", blob);

        const res = await apiClient.post(`/api/aiInterview/check-frame`, formData, { timeout: 8000 });
        const data = res.data || {};

        const attemptsFromServer = typeof data.cheatingAttempts === "number" ? data.cheatingAttempts : remainingAttempts;
        setRemainingAttempts(attemptsFromServer);

        if (!data.baseline_ready && data.status !== "terminated") {
          setWarningMessage("Calibrating... please keep your face steady");
          processingRef.current = false; return;
        }

        if (data.status === "terminated" || (typeof data.cheatingAttempts === "number" && data.cheatingAttempts <= 0)) {
          setAnalyzing(true);
          setStep("analyzing");
          toast.error("Interview terminated due to repeated critical violations.");
          clearInterval(timerRef.current);
          clearInterval(frameIntervalRef.current);
          setWarningMessage("Interview terminated due to repeated critical violations.");
          await stopRecording(true); 
          processingRef.current = false; return;
        }

        if (Array.isArray(data.reasons) && data.reasons.length > 0) {
          const now = Date.now();
          if (!lastWarningRef.current || now - lastWarningRef.current > WARNING_COOLDOWN_MS) {
            const cleanReasons = data.reasons.map((r) => r.replace(/\(.*?\)/g, "").trim());
            const message = `⚠️ ${cleanReasons.join(" | ")} — please face the camera.`;
            setWarningMessage(message);
            toast.warn(message, { style: { background: "yellow", color: "black" } });
            lastWarningRef.current = now;
          }
        } else {
          setWarningMessage("");
        }

        if (Array.isArray(data.critical) && data.critical.length > 0) {
          const msg = `❌ ${data.critical.join(" | ")}. Attempts left: ${attemptsFromServer}`;
          toast.error(msg, { style: { background: "red", color: "white" } });
          setWarningMessage(msg);
        }
      } catch (err) {} finally {
        processingRef.current = false;
      }
    }, 1000); 
  };

  const handleStart = async () => {
    try {
      if (!courseId) { alert("Course ID missing from URL."); return; }
      setRemainingAttempts(3);
      setWarningMessage("");
      setTerminated(false);
      setSkipped([]);
      setAnswers([]);
      setTranscript([]);
      setLoadingNextQuestion(false);

      const res = await apiClient.post(`/api/aiInterview/start-interview?courseId=${courseId}`, {});
      timestampsRef.current = [{ question: 0, start: Date.now() }];
      
      setCurrentQuestion(res.data.question);
      setStep("interview");
      setQuestionIndex(0);
      setAnswers([]);
      
      startRecording();
      startCheatingDetection();
      startPhaseTimer("reading");
    } catch (err) {
      alert("Failed to start interview.");
    }
  };

  const handleNext = async (skip = false, fromTimeout = false) => {
    if (loadingNextQuestion) return;
    setLoadingNextQuestion(true);

    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);
    const index = questionIndex;

    const finalAnswer = fromTimeout || skip ? "" : liveTranscript?.trim() || "";
    const isEmptyAnswer = !finalAnswer;

    try {
      const isRevisitNoAnswer = skipDisabled && !skip && !fromTimeout && isEmptyAnswer;

      if ((fromTimeout && isEmptyAnswer) || isRevisitNoAnswer) {
        if (timedOutTriggeredRef.current) return;
        timedOutTriggeredRef.current = true;
        timestampsRef.current[timestampsRef.current.length - 1].end = Date.now();

        const res = await apiClient.post(`/api/aiInterview/next-question?courseId=${courseId}`, {
          answer: "", question: currentQuestion, transcript: "", studentId: decoded.userId, skip: false, timedOut: true, courseId: courseId,
        });

        timedOutTriggeredRef.current = false;

        if (res.data.finished) {
          stopRecording();
          clearInterval(frameIntervalRef.current);
          uploadFinalInterview();
        } else {
          const nextIndex = res.data.isRevisit ? res.data.revisitIndex : res.data.index ?? questionIndex + 1;
          setCurrentQuestion(res.data.question);
          setQuestionIndex(nextIndex);
          setSkipDisabled(!!res.data.disableSkip);
          resetTranscript();
          startPhaseTimer("reading");
          timestampsRef.current.push({ question: nextIndex, start: Date.now() });
        }
        return;
      }

      if (!skip && !fromTimeout && isEmptyAnswer) {
        toast.warn("⚠️ Please answer or skip.");
        return;
      }

      if (timestampsRef.current.length > 0) {
        timestampsRef.current[timestampsRef.current.length - 1].end = Date.now();
      }

      await apiClient.post(`/api/aiInterview/save-answer`, {
        answer: skip ? "" : finalAnswer, question: currentQuestion, transcript: skip ? "" : finalAnswer,
        index, studentId: decoded.userId, timedOut: false, skip, courseId: courseId,
      });
      setSkipped((prev) => prev.filter((i) => i !== questionIndex));

      const res = await apiClient.post(`/api/aiInterview/next-question?courseId=${courseId}`, {
        answer: skip ? "" : finalAnswer, question: currentQuestion, transcript: skip ? "" : finalAnswer,
        studentId: decoded.userId, skip, timedOut: false,
      });

      if (res.data.finished) {
        setAnalyzing(true);
        setStep("analyzing");
        stopRecording();
        clearInterval(frameIntervalRef.current);
        uploadFinalInterview();
      } else {
        const nextIndex = res.data.isRevisit ? res.data.revisitIndex : res.data.index ?? questionIndex + 1;
        setCurrentQuestion(res.data.question);
        setQuestionIndex(nextIndex);
        setSkipDisabled(!!res.data.disableSkip);
        resetTranscript();
        startPhaseTimer("reading");
        timestampsRef.current.push({ question: nextIndex, start: Date.now() });
      }
    } catch (err) {
      toast.error("❌ Failed to fetch next question.");
    } finally {
      setLoadingNextQuestion(false);
    }
  };

  const cleanupMediaAndTimers = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    if (timerRef.current) clearInterval(timerRef.current);
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") mediaRecorderRef.current.stop();
  };

  const uploadFinalInterview = async () => {
    if (!videoBlob) {
      setTimeout(uploadFinalInterview, 500); return;
    }

    setAnalyzing(true);
    setStep("analyzing");
    setProgress(10);
    cleanupMediaAndTimers();

    const formData = new FormData();
    formData.append("video", videoBlob, "interview.webm");
    formData.append("answers", JSON.stringify(answers));
    formData.append("timestamps", JSON.stringify(timestampsRef.current));
    formData.append("questions", JSON.stringify(questions));

    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded?.userId) formData.append("studentId", decoded.userId);
        if (courseId) formData.append("courseId", courseId);
      } catch (err) {}
    }

    try {
      const res = await apiClient.post(`/api/aiInterview/complete-interview`, formData);
      const { reportId, sessionId } = res.data || {};
      pollForReport(reportId || sessionId || courseId);
    } catch (err) {
      setAnalyzing(false);
      toast.error("Failed to upload interview. Please try again.");
    }
  };

  const trimmedTranscript = liveTranscript?.trim() || "";
  const isEmptyAnswer = !trimmedTranscript;

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans relative overflow-hidden">
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar={true} />

      {/* Ambient Backgrounds */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-indigo-400/10 blur-[120px] -z-10 pointer-events-none" />

      <div className="flex-1 flex flex-col px-4 py-8 max-w-6xl mx-auto w-full z-10">
        
        {/* --- 1. INTRO / DEVICE CHECK --- */}
        {step === "intro" && (
          <motion.div {...fadeUp} className="flex flex-col items-center justify-center h-full w-full max-w-3xl mx-auto mt-10">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl mb-4 shadow-sm">
                <Camera size={24} />
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">System Check</h2>
              <p className="text-slate-500 text-base max-w-lg mx-auto leading-relaxed">
                Ensure your face is clearly visible and your microphone is working. Suspicious behavior will automatically terminate the session.
              </p>
            </div>

            <div className={`${cardBaseClass} p-3 w-full bg-white mb-8`}>
              <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video shadow-inner">
                <video ref={videoRef} autoPlay muted className="w-full h-full object-cover -scale-x-100" />
                <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-lg flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-white text-xs font-bold tracking-wider uppercase">Camera Active</span>
                </div>
              </div>
            </div>

            <button onClick={handleStart} className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all w-full sm:w-auto min-w-[200px]">
              Start Interview <ArrowRight size={18} />
            </button>
          </motion.div>
        )}

        {/* --- 2. ACTIVE INTERVIEW --- */}
        {step === "interview" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col w-full">
            
            {/* Header Stats */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                  {questionIndex + 1}/10
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 leading-tight">Live Interview</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1"><ShieldAlert size={10}/> Proctored Environment</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
                  <AlertTriangle size={14} className={remainingAttempts <= 1 ? "text-red-500" : "text-yellow-500"}/>
                  <span className="text-xs font-bold text-slate-600">Attempts Left: <span className={remainingAttempts <= 1 ? "text-red-600" : "text-slate-900"}>{remainingAttempts}</span></span>
                </div>
              </div>
            </div>

            {/* Warning Banner */}
            <AnimatePresence>
              {warningMessage && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} 
                  className="w-full mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 shadow-sm">
                  <AlertTriangle size={18} className="text-red-600 flex-shrink-0" />
                  <p className="text-sm font-bold text-red-700 leading-snug">{warningMessage}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Question Box */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6 shadow-sm relative">
              <p className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed pr-8">
                {currentQuestion}
              </p>
              {skipped.includes(questionIndex) && (
                <span className="inline-flex items-center gap-1 mt-3 px-2.5 py-1 bg-yellow-50 border border-yellow-200 text-yellow-700 text-[10px] font-bold uppercase tracking-wider rounded-md">
                  <FastForward size={12}/> Revisiting Skipped
                </span>
              )}
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  {phase === "reading" ? "Reading Time" : "Answering Time"}
                </span>
                <span className={`text-sm font-bold flex items-center gap-1.5 
                  ${phase === "reading" ? "text-yellow-600" : timeLeft <= 20 ? "text-red-600" : "text-emerald-600"}
                `}>
                  <Timer size={14} /> {timeLeft}s
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 linear
                    ${phase === "reading" ? "bg-yellow-400" : timeLeft <= 20 ? "bg-red-500" : "bg-emerald-500"}
                  `}
                  style={{ width: `${(timeLeft / (phase === "reading" ? READING_TIME : QUESTION_TIME)) * 100}%` }}
                />
              </div>
            </div>

            {/* Split Media Pane */}
            <div className="flex flex-col lg:flex-row gap-6 mb-8 h-[350px] sm:h-[400px]">
              
              {/* Video Feed */}
              <div className="w-full lg:w-2/3 h-full bg-slate-900 rounded-2xl overflow-hidden shadow-sm relative border border-slate-200/50">
                <video ref={videoRef} autoPlay muted className="w-full h-full object-cover -scale-x-100" />
                <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full animate-pulse ${recording ? "bg-red-500" : "bg-emerald-400"}`} />
                  <span className="text-white text-xs font-bold tracking-wider uppercase">
                    {recording ? "Recording" : "Live"}
                  </span>
                </div>
              </div>

              {/* Transcript Pane */}
              <div className="w-full lg:w-1/3 h-full bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                  <Mic size={16} className={phase === "answering" ? "text-blue-500" : "text-slate-400"} />
                  <h4 className="text-sm font-bold text-slate-800">Live Transcript</h4>
                </div>
                <div className="flex-1 p-5 overflow-y-auto scrollbar-thin">
                  {phase === "reading" ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
                      <Timer size={24} className="text-slate-400 mb-2"/>
                      <p className="text-sm font-medium text-slate-500">Read the question carefully.<br/>Microphone activates shortly.</p>
                    </div>
                  ) : isEmptyAnswer ? (
                    <p className="text-sm text-slate-400 italic">Listening... start speaking when ready.</p>
                  ) : (
                    <p className="text-sm font-medium text-slate-700 leading-relaxed whitespace-pre-line">
                      {liveTranscript}
                    </p>
                  )}
                </div>
              </div>

            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-slate-200/60 pt-6">
              <button
                onClick={() => handleSkip()}
                disabled={phase === "reading" || skipDisabled || timeLeft > 60}
                className="w-full sm:w-auto px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 hover:text-slate-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                Skip for now
              </button>
              <button
                onClick={() => handleNext()}
                disabled={loadingNextQuestion || isEmptyAnswer || phase === "reading"}
                className="w-full sm:w-auto px-8 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                {(() => {
                  const isLastNormalQuestion = skipped.length === 0 && questionIndex === 9;
                  const isFinalRevisit = skipDisabled && skipped.length === 1 && skipped[0] === questionIndex;
                  if (isLastNormalQuestion || isFinalRevisit) return <><CheckCircle size={16}/> Finish Interview</>;
                  return loadingNextQuestion ? "Loading..." : "Submit Answer";
                })()}
              </button>
            </div>

          </motion.div>
        )}

        {/* --- 3. ANALYZING / PROCESSING --- */}
        {step === "analyzing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-[70vh] text-center max-w-lg mx-auto">
            <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <Bot size={32} className="text-blue-600" />
            </div>
            
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Processing Interview</h3>
            <p className="text-sm font-medium text-slate-500 mb-8 animate-pulse">{analysisMessage}</p>

            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mb-2">
              <div className="bg-blue-600 h-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{progress}% Complete</p>
          </motion.div>
        )}

        {/* --- 4. COMPLETION / TERMINATION STATES --- */}
        {step === "complete" && (
          <motion.div {...fadeUp} className="flex flex-col items-center justify-center h-[70vh] text-center max-w-md mx-auto">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6 shadow-sm border border-emerald-200">
              <CheckCircle size={40} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Interview Complete</h3>
            <p className="text-sm text-slate-500">Your responses have been saved and are ready for review.</p>
          </motion.div>
        )}

        {step === "terminated" && !analyzing && (
          <motion.div {...fadeUp} className="flex flex-col items-center justify-center h-[70vh] text-center max-w-md mx-auto">
            <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6 shadow-sm border border-red-200">
              <XCircle size={40} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Interview Terminated</h3>
            <p className="text-sm text-slate-500">Multiple system violations were detected. The session was ended automatically.</p>
          </motion.div>
        )}

      </div>
    </div>
  );
};

export default AIInterview;