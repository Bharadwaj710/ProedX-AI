const InterviewSession = require("../models/InterviewSession");
const InterviewReport = require("../models/InterviewReport");
const { cloudinary } = require("../utlis/cloudinary");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");
const { jwtDecode } = require("jwt-decode");

const RAW_AI_SERVICE = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
const AI_SERVICE_BASE = RAW_AI_SERVICE.replace(/\/$/, "");

const safe = (v, fallback) => (typeof v === "undefined" ? fallback : v);

const uploadToCloudinary = async (file, opts = {}) => {
  if (!file) throw new Error("No file provided for upload");

  if (file.buffer && file.buffer instanceof Buffer) {
    const mime = file.mimetype || "application/octet-stream";
    const base64 = file.buffer.toString("base64");
    const dataUri = `data:${mime};base64,${base64}`;
    const res = await cloudinary.uploader.upload(dataUri, {
      resource_type: "auto",
      ...opts,
    });
    return res;
  }

  if (file.path && fs.existsSync(file.path)) {
    const res = await cloudinary.uploader.upload(file.path, {
      resource_type: "auto",
      ...opts,
    });
    try { fs.unlinkSync(file.path); } catch (e) {}
    return res;
  }

  if (file.secure_url || file.url) {
    return { secure_url: file.secure_url || file.url };
  }

  throw new Error("Unsupported file object for Cloudinary upload");
};

exports.startInterview = async (req, res) => {
  try {
    const courseId = req.query.courseId;
    const userId = req.user?.id || req.body.studentId;

    if (!courseId) return res.status(400).json({ error: "Missing courseId in request" });

    try {
      await axios.post(`${AI_SERVICE_BASE}/reset/${userId}`, {}, { timeout: 4000 });
    } catch (err) {
      console.warn("⚠️ Could not reset python detector:", err?.message || err);
    }

    let firstQuestion;
    try {
      const profileRes = await axios.get(
        `${AI_SERVICE_BASE}/initial-question/${userId}?courseId=${courseId}`,
        { timeout: 30000 }
      );
      firstQuestion = profileRes.data.question;
    } catch (err) {
      console.error("❌ Could not fetch first question:", err?.message || err);
      return res.status(500).json({ error: "AI service unavailable, try again later." });
    }

    let session = await InterviewSession.findOne({ student: userId, course: courseId });

    if (!session) {
      session = new InterviewSession({
        student: userId,
        course: courseId,
        answers: [],
        questions: [{ index: 0, question: firstQuestion }],
        skippedQuestions: [],
        notAttemptedQuestions: [],
        timestamps: [],
        lastGeneratedQuestion: { index: 0, question: firstQuestion },
        status: "in-progress",
        cheatingAttempts: 3,
        cheatingDetected: false,
        cheatingWarning: false,
      });
      await session.save();
    } else {
      session.status = "in-progress";
      session.cheatingAttempts = 3;
      session.cheatingDetected = false;
      session.cheatingWarning = false;
      session.answers = [];
      session.skippedQuestions = [];
      session.notAttemptedQuestions = [];
      session.timestamps = [];
      session.questions = [{ index: 0, question: firstQuestion }];
      session.lastGeneratedQuestion = { index: 0, question: firstQuestion };
      await session.save();
    }

    return res.json({ question: firstQuestion });
  } catch (err) {
    return res.status(500).json({ error: "Failed to start interview." });
  }
};

exports.nextQuestion = async (req, res) => {
  const { answer, transcript, skip, timedOut } = req.body;
  const userId = req.user?.id || req.body.studentId;
  const courseId = req.query.courseId;

  try {
    const session = await InterviewSession.findOne({ student: userId, course: courseId });
    if (!session) return res.status(404).json({ error: "Session not found" });

    const lastQ = session.lastGeneratedQuestion || {};
    const currentIndex = typeof lastQ.index === "number" ? lastQ.index : 0;
    const currentText = lastQ.question || "";
    const isSkip = !!skip;
    const isTimedOut = !!timedOut;

    const alreadyAnswered = session.answers.some((a) => a.index === currentIndex && a.answer.trim() !== "");

    if (isTimedOut && currentText && !alreadyAnswered) {
      session.skippedQuestions = session.skippedQuestions.filter((q) => q.index !== currentIndex);
      session.notAttemptedQuestions = session.notAttemptedQuestions.filter((q) => q.index !== currentIndex);
      session.notAttemptedQuestions.push({ index: currentIndex, question: currentText });
      session.markModified("notAttemptedQuestions");
      session.markModified("skippedQuestions");
      await session.save();
    }

    if (isSkip && currentText) {
      const alreadyInSkip = session.skippedQuestions.some((q) => q.index === currentIndex);
      if (!alreadyInSkip) {
        session.skippedQuestions.push({ index: currentIndex, question: currentText });
        session.markModified("skippedQuestions");
      }
    }

    const generatedIndexes = new Set([
      ...session.questions.map((q) => q.index),
      ...session.notAttemptedQuestions.map((q) => q.index),
      ...session.answers.map((q) => q.index),
      ...session.skippedQuestions.map((q) => q.index),
    ]);

    if (generatedIndexes.size >= 10) {
      const revisit = session.skippedQuestions.sort((a, b) => a.index - b.index)[0];
      if (revisit) {
        session.lastGeneratedQuestion = { index: revisit.index, question: revisit.question };
        session.markModified("lastGeneratedQuestion");
        await session.save();
        return res.json({ question: revisit.question, revisitIndex: revisit.index, finished: false, isRevisit: true, disableSkip: true });
      }
      return res.json({ finished: true });
    }

    const usedIndexes = new Set([
      ...session.questions, ...session.answers, ...session.notAttemptedQuestions, ...session.skippedQuestions
    ].map((q) => q.index));

    let nextIndex = 0;
    while (usedIndexes.has(nextIndex)) nextIndex++;

    const latest = await InterviewSession.findOne({ student: userId, course: courseId });
    const already = latest.questions.find((q) => q.index === nextIndex);
    if (already) {
      session.lastGeneratedQuestion = { index: already.index, question: already.question };
      await session.save();
      return res.json({ question: already.question, index: already.index, finished: false });
    }

    const token = req.headers.authorization?.split(" ")[1];
    const decoded = token ? jwtDecode(token) : {};
    const proficiency = decoded?.proficiency || "Beginner";

    const usedQuestionsText = new Set([
      ...session.questions, ...session.skippedQuestions, ...session.notAttemptedQuestions
    ].map((q) => q.question.trim().toLowerCase()));

    let finalQuestion = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const aiRes = await axios.post(
          `${AI_SERVICE_BASE}/generate-next-question`,
          {
            previousAnswer: isSkip ? "Skipped" : isTimedOut ? "" : transcript || answer,
            questionIndex: nextIndex,
            studentId: userId,
            courseId,
            proficiency,
            skip: isSkip,
            timedOut: isTimedOut,
          },
          { timeout: 30000 }
        );

        const generated = aiRes.data?.nextQuestion?.trim();
        if (generated && !usedQuestionsText.has(generated.toLowerCase())) {
          finalQuestion = generated;
          break;
        }
      } catch (e) {}
    }

    if (!finalQuestion) return res.status(409).json({ error: "Duplicate question after retries" });

    session.questions.push({ index: nextIndex, question: finalQuestion });
    session.lastGeneratedQuestion = { index: nextIndex, question: finalQuestion };
    session.markModified("questions");
    session.markModified("lastGeneratedQuestion");
    await session.save();

    return res.json({ question: finalQuestion, index: nextIndex, finished: false });
  } catch (err) {
    return res.status(500).json({ error: "Failed to generate next question" });
  }
};

exports.saveAnswer = async (req, res) => {
  const { question, answer, index, studentId, timedOut, skip, courseId } = req.body;

  try {
    const session = await InterviewSession.findOneAndUpdate(
      { student: studentId, course: courseId },
      {
        $setOnInsert: {
          student: studentId,
          course: courseId,
          status: "in-progress",
          answers: [],
          questions: [],
          skippedQuestions: [],
          notAttemptedQuestions: [],
          lastGeneratedQuestion: { index: 0, question: "" },
          cheatingAttempts: 3,
          cheatingDetected: false,
          cheatingWarning: false,
        },
      },
      { new: true, upsert: true }
    );

    const finalIndex = typeof index === "number" ? index : 0;
    const questionText = question?.trim() || "";
    const trimmedAnswer = typeof answer === "string" ? answer.trim() : "";

    if (trimmedAnswer === "" && !timedOut && !skip) {
      return res.status(400).json({ error: "Empty answer without skip or timeout" });
    }

    if (timedOut && trimmedAnswer === "" && questionText) {
      session.skippedQuestions = session.skippedQuestions.filter((q) => q.index !== finalIndex);
      session.notAttemptedQuestions = session.notAttemptedQuestions.filter((q) => q.index !== finalIndex);
      session.notAttemptedQuestions.push({ index: finalIndex, question: questionText });
      session.answers = session.answers.filter((a) => a.index !== finalIndex);

      session.markModified("answers");
      session.markModified("skippedQuestions");
      session.markModified("notAttemptedQuestions");

      await session.save();
      return res.json({ message: "Timeout: moved to notAttempted" });
    }

    if (skip && questionText) {
      if (!session.skippedQuestions.some((q) => q.index === finalIndex)) {
        session.skippedQuestions.push({ index: finalIndex, question: questionText });
        session.markModified("skippedQuestions");
      }
      if (!session.questions.some((q) => q.index === finalIndex)) {
        session.questions.push({ index: finalIndex, question: questionText });
        session.markModified("questions");
      }
      await session.save();
      return res.json({ message: "Skipped" });
    }

    if (trimmedAnswer !== "") {
      const existing = session.answers.find((a) => a.index === finalIndex);
      if (existing) {
        existing.answer = trimmedAnswer;
      } else {
        session.answers.push({ index: finalIndex, answer: trimmedAnswer });
      }

      session.skippedQuestions = session.skippedQuestions.filter((q) => q.index !== finalIndex);
      session.notAttemptedQuestions = session.notAttemptedQuestions.filter((q) => q.index !== finalIndex);

      if (!session.questions.some((q) => q.index === finalIndex)) {
        session.questions.push({ index: finalIndex, question: questionText });
        session.markModified("questions");
      }

      session.markModified("answers");
      await session.save();
      return res.json({ message: "Answer saved" });
    }

    return res.status(400).json({ error: "Invalid request" });
  } catch (err) {
    return res.status(500).json({ error: "Failed to save answer" });
  }
};

exports.checkCheating = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Missing frame" });

    const form = new FormData();
    form.append("frame", req.file.buffer, req.file.originalname);

    let result;
    try {
      result = await axios.post(`${AI_SERVICE_BASE}/check-frame`, form, { headers: form.getHeaders(), timeout: 8000 });
    } catch (err) {
      return res.status(500).json({ error: "Cheating service unavailable" });
    }

    const { cheating, critical = [], reasons = [], baseline_ready = false } = result.data || {};

    if (!req.user?.id) return res.json({ ...result.data });

    const session = await InterviewSession.findOne({ student: req.user.id });
    if (!session) return res.status(404).json({ error: "Session not found" });

    if (typeof session.cheatingAttempts !== "number") {
      session.cheatingAttempts = 3;
      await session.save();
    }

    if (session.status === "terminated") {
      return res.json({ ...result.data, cheatingAttempts: session.cheatingAttempts, status: "terminated" });
    }

    if (!baseline_ready) {
      return res.json({
        ...result.data, cheating: false, critical: [], reasons: [],
        cheatingAttempts: session.cheatingAttempts ?? 3,
        status: session.status || "in-progress",
        toastType: "info", toastMessage: "Calibrating face baseline — please face the camera steadily.",
      });
    }

    let attempts = session.cheatingAttempts ?? 3;

    if (Array.isArray(critical) && critical.length > 0) {
      if (cheating) {
        const updated = await InterviewSession.findOneAndUpdate(
          { _id: session._id, cheatingAttempts: { $gt: 0 } },
          { $inc: { cheatingAttempts: -1 } },
          { new: true }
        );

        const updatedAttempts = updated ? updated.cheatingAttempts : attempts;

        if (updatedAttempts <= 0) {
          await InterviewSession.findByIdAndUpdate(session._id, { cheatingAttempts: 0, cheatingDetected: true, status: "terminated" });
          return res.json({
            ...result.data, cheatingAttempts: 0, status: "terminated",
            toastType: "critical", toastMessage: "🚨 Interview terminated: too many critical violations.",
          });
        }

        return res.json({
          ...result.data, cheatingAttempts: updatedAttempts, status: "in-progress",
          toastType: "critical", toastMessage: `❌ ${critical.join(" | ")}. Attempts left: ${updatedAttempts}`,
        });
      } else {
        return res.json({
          ...result.data, cheatingAttempts: session.cheatingAttempts ?? 3, status: "in-progress",
          toastType: "critical", toastMessage: `❌ ${critical.join(" | ")} — please face the camera.`,
        });
      }
    }
    if (Array.isArray(reasons) && reasons.length > 0) {
      await InterviewSession.findByIdAndUpdate(session._id, { cheatingWarning: true });
      const isHeadTilt = reasons.some((r) => r.toLowerCase().includes("head turned") || r.toLowerCase().includes("head tilted"));
      return res.json({
        ...result.data, cheatingAttempts: session.cheatingAttempts ?? 3, status: session.status || "in-progress",
        toastType: isHeadTilt ? "critical" : "warning",
        toastMessage: `${isHeadTilt ? "❌" : "⚠️"} ${reasons.join(" | ")} — please look at the camera.`,
      });
    }
    
    return res.json({ ...result.data, cheatingAttempts: session.cheatingAttempts ?? 3, status: session.status || "in-progress", toastType: "none" });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.terminateInterview = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No video uploaded" });

    const studentId = req.user.id;
    const courseId = req.body.courseId; // ✅ FIX: Pulled safely from body

    const uploadResult = await uploadToCloudinary(req.file, { folder: "ai_interviews" });
    const videoUrl = uploadResult.secure_url || uploadResult.url;

    const session = await InterviewSession.findOneAndUpdate(
      { student: studentId, course: courseId }, // ✅ FIX: Targets exact session
      { $set: { status: "terminated", cheatingDetected: true } },
      { new: true }
    );
    if (!session) return res.status(404).json({ error: "Session not found" });

    await InterviewReport.deleteMany({ student: studentId, course: courseId }); // ✅ FIX

    const answersMap = (session.answers || []).reduce((acc, a) => { acc[a.index] = a.answer || ""; return acc; }, {});
    const transcriptsToSave = (session.questions || []).map((q) => ({
      question: q.question, start: null, end: null, text: answersMap[q.index] || "",
    }));

    const report = await InterviewReport.create({
      student: studentId,
      session: session._id,
      course: courseId,
      videoUrl,
      overallScores: {},          
      perQuestion: [],
      transcripts: transcriptsToSave,
      analysisComplete: false, // ✅ Explicit flag for polling 
    });

    res.json({
      message: "Interview terminated. AI analysis running in background.",
      reportId: report._id,
      sessionId: session._id,
    });

    setImmediate(async () => {
      try {
        const { data } = await axios.post(`${AI_SERVICE_BASE}/analyze-session`, {
            videoUrl, answers: session.answers, timestamps: session.timestamps, questions: session.questions, studentId, terminated: true,
          }, { timeout: 180000 }
        );

        const enrichedTranscripts = data.transcripts?.length > 0 ? data.transcripts.map((t) => ({ question: t.question, start: t.start, end: t.end, text: t.text || "" })) : transcriptsToSave;

        await InterviewReport.findByIdAndUpdate(report._id, {
          overallScores: data.overallScores || {},
          perQuestion: data.perQuestion || [],
          transcripts: enrichedTranscripts,
          analysisComplete: true,
        });
      } catch (bgErr) {
        console.warn(`[Terminate] Background AI analysis failed (report still usable)`);
        // ✅ CRITICAL FIX: Unlock report even on failure so frontend redirects!
        await InterviewReport.findByIdAndUpdate(report._id, { analysisComplete: true });
      }
    });

  } catch (err) {
    res.status(500).json({ error: "Failed to terminate interview" });
  }
};

exports.completeInterview = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No video uploaded" });

    const studentId = req.user.id;
    const { answers, timestamps, questions, courseId } = req.body; // ✅ FIX: extract courseId safely

    let uploadResult = await uploadToCloudinary(req.file, { folder: "ai_interviews" });
    const videoUrl = uploadResult.secure_url || uploadResult.url;

    const parsedAnswers    = JSON.parse(answers   || "[]");
    const parsedTimestamps = JSON.parse(timestamps || "[]");
    const parsedQuestions  = JSON.parse(questions  || "[]");

    const session = await InterviewSession.findOneAndUpdate(
      { student: studentId, course: courseId }, // ✅ FIX: Target exact session
      {
        $set: {
          status: "completed",
          answers:    parsedAnswers,
          timestamps: parsedTimestamps,
          questions:  parsedQuestions,
        },
      },
      { new: true }
    );

    if (!session) return res.status(404).json({ error: "Session not found" });

    await InterviewReport.deleteMany({ student: studentId, course: courseId });

    const answersMap = parsedAnswers.reduce((acc, a) => { acc[a.index] = a.answer || ""; return acc; }, {});
    const transcriptsToSave = parsedQuestions.map((q) => ({
      question: q.question, start: null, end: null, text: answersMap[q.index] || "",
    }));

    const report = await InterviewReport.create({
      student:       studentId,
      session:       session._id,
      course:        courseId,
      videoUrl,
      overallScores: {},       
      perQuestion:   [],
      transcripts:   transcriptsToSave,
      analysisComplete: false, // ✅ Explicitly tell frontend to wait
    });

    res.json({
      message: "Interview uploaded. AI analysis running in background.",
      reportId: report._id,
      sessionId: session._id,
    });

    setImmediate(async () => {
      try {
        const { data: analysis } = await axios.post(`${AI_SERVICE_BASE}/analyze-session`, {
            videoUrl, answers: parsedAnswers, timestamps: parsedTimestamps, questions: parsedQuestions, studentId,
          }, { timeout: 180000 }
        );

        const enrichedTranscripts = analysis.transcripts?.length > 0 ? analysis.transcripts.map((t) => ({ question: t.question, start: t.start, end: t.end, text: t.text || "" })) : transcriptsToSave;

        const perQuestionToSave = (analysis.perQuestion || []).map((p, i) => {
          const idx = typeof p.index === "number" ? p.index : parseInt(p.index || i, 10);
          const sessQ = parsedQuestions.find((q) => q.index === idx);
          return {
            index:    idx,
            question: p.question || sessQ?.question || `Question ${idx}`,
            answer:   p.answer || parsedAnswers.find((a) => a.index === idx)?.answer || "",
            scores:   p.scores || {},
            feedback: p.feedback || "",
          };
        });

        await InterviewReport.findByIdAndUpdate(report._id, {
          overallScores: analysis.overallScores || {},
          perQuestion:   perQuestionToSave,
          transcripts:   enrichedTranscripts,
          analysisComplete: true,
        });
      } catch (bgErr) {
        console.warn(`[Complete] Background AI analysis failed (report still usable)`);
        // ✅ CRITICAL FIX: Unlock report even on failure so frontend redirects!
        await InterviewReport.findByIdAndUpdate(report._id, { analysisComplete: true });
      }
    });

  } catch (err) {
    res.status(500).json({ error: "Failed to complete interview." });
  }
};

exports.getReport = async (req, res) => {
  try {
    const { sessionId } = req.params;

    let report = null;
    if (sessionId.match(/^[0-9a-fA-F]{24}$/)) report = await InterviewReport.findById(sessionId).populate("session");
    if (!report) report = await InterviewReport.findOne({ session: sessionId }).populate("session");
    if (!report) report = await InterviewReport.findOne({ course: sessionId }).populate("session");

    if (!report) {
      return res.status(202).json({ status: "processing", message: "Report is still being generated. Please retry.", sessionId });
    }

    if (!report.analysisComplete) {
      return res.status(202).json({ status: "processing", message: "AI analysis still running. Please retry.", sessionId });
    }

    const session = (report.session?._id && (await InterviewSession.findById(report.session._id))) ||
      (await InterviewSession.findOne({ course: report.course, student: report.student }));

    if (session) {
      report = {
        ...report.toObject(),
        sessionDetails: {
          questions: session.questions || [],
          answers: session.answers || [],
          skippedQuestions: session.skippedQuestions || [],
          notAttemptedQuestions: session.notAttemptedQuestions || [],
          cheatingDetected: session.cheatingDetected || false,
          cheatingWarning: session.cheatingWarning || false,
          cheatingAttempts: session.cheatingAttempts ?? 3,
        },
      };
    }

    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch report" });
  }
};

exports.getAllReports = async (req, res) => {
  try {
    const reports = await InterviewReport.find({}, "student course createdAt");
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch reports" });
  }
};

exports.getLatestSession = async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ student: req.params.studentId }).sort({ createdAt: -1 }).exec();
    if (!session) return res.status(404).json({ error: "No session found" });
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch latest session" });
  }
};

exports.getSessionByCourse = async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ student: req.params.studentId, course: req.params.courseId });
    if (!session) return res.status(404).json({ message: "No session found" });
    const reportExists = await InterviewReport.exists({ session: session._id });
    res.json({ ...session.toObject(), hasReport: !!reportExists });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch session" });
  }
};