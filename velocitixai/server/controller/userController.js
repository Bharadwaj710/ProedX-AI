const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { cloudinary } = require("../utlis/cloudinary");
const Course = require("../models/Course");

// GET /api/users - fetch all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// PUT /api/users/:id - update user (with image upload)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    let updateFields = {};

    if (req.body.name) updateFields.name = req.body.name;
    if (req.body.email) updateFields.email = req.body.email;
    if (req.body.role) updateFields.role = req.body.role;
    if (req.body.isAdmin !== undefined) updateFields.isAdmin = req.body.isAdmin;

    // ✅ If image file is present, upload to Cloudinary
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "profilePictures",
        public_id: `user_${id}`,
        overwrite: true,
      });
      updateFields.profilePicture = result.secure_url;
    }

    // Defensive: check if id is a valid ObjectId
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    // Defensive: ensure user exists before updating
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Actually update the user
    Object.assign(user, updateFields);
    await user.save();

    // Return updated user (without password)
    const updatedUser = await User.findById(id).select("-password");
    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete user" });
  }
};

// GET /api/stats/overview
const getOverviewStats = async (req, res) => {
  try {
    const [totalUsers, activeStudents, partnerColleges, activeHRs, totalCourses] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "college" }),
      User.countDocuments({ role: "hr" }),
      Course.countDocuments()
    ]);

    res.json({
      totalUsers,
      activeStudents,
      partnerColleges,
      activeHRs,
      totalCourses,
    });
  } catch (err) {
    console.error("Failed to fetch overview stats:", err);
    res.status(500).json({ message: "Failed to fetch overview stats" });
  }
};

// GET /api/users/:id - fetch single user
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user)
      return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Get user by ID failed:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
// PUT /api/users/change-password/:id
const changePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Old password is incorrect" });
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to change password" });
  }
};

// PUT /api/users/upload-profile/:id
const uploadProfileImage = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    // req.file.path is already the Cloudinary URL (from multer-storage-cloudinary)
    const updated = await User.findByIdAndUpdate(
      id,
      { imageUrl: req.file.path }, // Save Cloudinary URL
      { new: true }
    ).select("-password");

    if (!updated) return res.status(404).json({ message: "User not found" });

    res.status(200).json(updated);
  } catch (err) {
    console.error("Profile image upload error:", err);
    res.status(500).json({ message: "Image upload failed" });
  }
};

module.exports = {
  getAllUsers,
  updateUser,
  deleteUser,
  getOverviewStats,
  getUserById,
  changePassword,
  uploadProfileImage,
};
