// server/models/InterviewReport.js
const mongoose = require("mongoose");

// All score fields optional — report is created immediately with empty scores,
// then updated in the background after AI analysis completes.
const perQuestionSchema = new mongoose.Schema({
  index:    { type: Number, required: true },
  question: { type: String, required: true },
  answer:   { type: String },
  scores: {
    toneConfidence: Number,
    communication:  Number,
    technical:      Number,
    softSkills:     Number,
    eyeContact:     Number,
  },
  feedback: String,
});

const transcriptSchema = new mongoose.Schema({
  question: String,
  start:    Number,
  end:      Number,
  text:     String,
});

const interviewReportSchema = new mongoose.Schema(
  {
    student: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },
    session: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "InterviewSession",
      required: true,
    },
    course: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "Course",
      required: true,
    },
    videoUrl: { type: String, required: true },

    // Scores are optional — populated by background AI job
    overallScores: {
      toneConfidence: { type: Number, default: 0 },
      communication:  { type: Number, default: 0 },
      technical:      { type: Number, default: 0 },
      softSkills:     { type: Number, default: 0 },
      eyeContact:     { type: Number, default: 0 },
      total:          { type: Number, default: 0 },
    },

    perQuestion: [perQuestionSchema],
    transcripts: [transcriptSchema],

    // Flag: true once background AI job has finished updating scores
    analysisComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("InterviewReport", interviewReportSchema);
