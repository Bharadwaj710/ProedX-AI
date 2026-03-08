const express = require("express");
const axios = require("axios");
const router = express.Router();
const multer = require("multer");
const CareerAssessment = require("../models/CareerAssessment");
const User = require("../models/User");
const { videoStorage } = require("../utlis/cloudinary");

const upload = multer({ storage: videoStorage });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    const { userId, domain } = req.body;
    let answers = req.body.answers;

    if (!userId || !domain || !answers) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!Array.isArray(answers)) {
      try { answers = JSON.parse(answers); } 
      catch (e) { return res.status(400).json({ error: "Invalid answers format" }); }
    }

    const userExists = await User.findById(userId);
    if (!userExists) return res.status(404).json({ error: "User not found" });

    // Inject Cloudinary URL into answers array
    if (req.file) {
      const filePath = req.file.path;
      const q10Index = answers.findIndex((a) => a.questionNumber === 10);
      if (q10Index !== -1) {
        answers[q10Index].answer = filePath;
      } else {
        answers.push({
          questionNumber: 10,
          questionText: "Upload a 1-minute video or audio introducing yourself and your career goal.",
          questionType: "file",
          answer: filePath,
        });
      }
    }

    const doc = await CareerAssessment.findOneAndUpdate(
      { userId },
      {
        $set: {
          domain,
          answers,
          submittedAt: new Date(),
          isProcessed: false // Reset flag on new submission
        },
      },
      { upsert: true, new: true }
    );

    // Trigger AI analysis in the background
    const aiURL = (process.env.AI_SERVICE_URL || "http://localhost:8000").replace(/\/$/, "");
    
    // Non-blocking asynchronous IIFE (NO RACE CONDITIONS!)
    (async () => {
      try {
        console.log(`[Assessment] Triggering full unified AI pipeline for user ${userId}`);
        
        // Only call /recommend. Python will handle downloading and analyzing the video itself.
        await axios.post(`${aiURL}/recommend`, { student_id: userId.toString(), refresh: false });
        
        console.log(`[Assessment] Full analysis complete for user ${userId}.`);
      } catch (err) {
        console.error(`[Assessment] Pipeline failed for user ${userId}:`, err.response?.data || err.message);
      }
    })();

    res.status(200).json({ message: "Assessment submitted and analysis triggered", doc });
  } catch (err) {
    console.error("[CareerAssessment] Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

router.get('/filters', async (req, res) => {
  try {
    const assessments = await CareerAssessment.find({}, 'profile_analysis.skills profile_analysis.domain skills');
    const domains = new Set();
    const skills = new Set();
    assessments.forEach(assessment => {
      if (assessment.profile_analysis?.domain) domains.add(assessment.profile_analysis.domain);
      if (Array.isArray(assessment.skills)) assessment.skills.forEach(skill => skills.add(skill));
    });
    res.json({ domains: Array.from(domains), skills: Array.from(skills) });
  } catch (error) {
    res.status(500).json({ error: 'Server Error' });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const mongoose = require("mongoose");
    let assessment = null;
    if (mongoose.Types.ObjectId.isValid(userId)) {
      assessment = await CareerAssessment.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    }
    if (!assessment) assessment = await CareerAssessment.findOne({ userId });
    if (!assessment) return res.status(404).json({ message: "Assessment not found" });
    res.json(assessment);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;