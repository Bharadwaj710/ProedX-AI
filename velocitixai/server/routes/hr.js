// server/routes/hr.js
const express = require("express");
const router = express.Router();

// Import HR-related handlers
const {
  getAllStudents,
  getHRDetailsByUser,
  sendInvite,
  getStudentDetailsForHR,
  getAllInvitedStudents,
} = require("../controller/hrController");

// Import invitation-related handlers
const {
  getInvitedStudents,
  deleteInvitedStudent,
} = require("../controller/hireController");

// ─── Static / specific routes FIRST (before wildcard /:param routes) ──────────

// GET /api/hr/students — all students (HR can see everyone)
router.get("/students", getAllStudents);

// GET /api/hr/invited — all invited students (used by Dashboard.jsx)
router.get("/invited", getAllInvitedStudents);

// POST /api/hr/send-invite
router.post("/send-invite", sendInvite);

// DELETE /api/hr/invited-students/:invitationId
router.delete("/invited-students/:invitationId", deleteInvitedStudent);

// GET /api/hr/student-details/:studentId — MUST be before /:param wildcards
router.get("/student-details/:studentId", getStudentDetailsForHR);

// ─── Wildcard / dynamic routes LAST ──────────────────────────────────────────

// GET /api/hr/:userId/details — HR profile for a specific user
router.get("/:userId/details", getHRDetailsByUser);

// GET /api/hr/:hrId/invited-students — invitations scoped to one HR (legacy, kept for compatibility)
router.get("/:hrId/invited-students", getInvitedStudents);

module.exports = router;
