const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const UserModel = require("../models/User");
const Notification = require("../models/Notification");
const Student = require("../models/Student");
const HRModel = require("../models/HR");
const nodemailer = require("nodemailer");
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const signup = async (req, res) => {
  try {
    const { name, email, password, isAdmin = false, role = "student" } = req.body;

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists, you can login", success: false });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new UserModel({ name, email, password: hashedPassword, isAdmin, role });
    await user.save();

    // Create notification
    await Notification.create({
      type: "user_registered",
      message: `${user.name} registered as ${user.role}`,
      userId: user._id,
      meta: { email: user.email, role: user.role }
    });

    res.status(201).json({ message: "Signup successful", success: true });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Internal server error", success: false });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Login attempt for:', email);

    const user = await UserModel.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password", success: false });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(401).json({ message: "Invalid email or password", success: false });

    const token = jwt.sign({
      userId: user._id,
      isAdmin: user.isAdmin,
      role: user.role,
      collegeSlug: user.collegeSlug || null
    }, process.env.JWT_SECRET, { expiresIn: "24h" });

    let hrInfo = null;
    if (user.role === 'hr') {
      hrInfo = await HRModel.findOne({ user: user._id });
    }

    res.status(200).json({
      message: "Login successful",
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: Boolean(user.isAdmin),
        role: user.role,
        collegeSlug: user.collegeSlug || null,
        imageUrl: user.imageUrl || null
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: "Internal server error", success: false });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await UserModel.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found", success: false });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "15m" }); // match email text
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const resetLink = `${frontendUrl}/reset-password/${token}`;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });

    await transporter.sendMail({
      from: `"Velocitix AI" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Reset Your Password",
      html: `<p>Click <a href="${resetLink}">here</a> to reset your password. This link expires in 15 minutes.</p>`
    });

    res.json({ message: "Reset link sent to your email", success: true });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Something went wrong", success: false });
  }
};

const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findById(decoded.id);

    if (!user) return res.status(404).json({ message: "User not found", success: false });

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({ message: "New password cannot be the same as the old password", success: false });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.json({ message: "Password reset successful", success: true });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Invalid or expired token", success: false });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const { email, name } = ticket.getPayload();

    let user = await UserModel.findOne({ email });

    if (!user) {
      user = new UserModel({ name, email, password: "google-auth", role: "student" });
      await user.save();

      await Notification.create({
        type: "user_registered",
        message: `${user.name} registered via Google as ${user.role}`,
        userId: user._id
      });
    }

    const jwtToken = jwt.sign({
      userId: user._id,
      isAdmin: user.isAdmin,
      role: user.role
    }, process.env.JWT_SECRET, { expiresIn: "24h" });

    res.status(200).json({
      message: "Google login successful",
      success: true,
      token: jwtToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        imageUrl: user.imageUrl || null
      }
    });
  } catch (err) {
    console.error("Google Login Error:", err);
    res.status(401).json({ success: false, message: "Invalid token" });
  }
};

const googleSignup = async (req, res) => {
  try {
    const { token } = req.body;

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const { email, name } = ticket.getPayload();

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists. Please login instead." });
    }

    const newUser = new UserModel({ name, email, password: "google-auth", role: "student" });
    await newUser.save();

    await Notification.create({
      type: "user_registered",
      message: `${newUser.name} registered via Google as ${newUser.role}`,
      userId: newUser._id
    });

    const jwtToken = jwt.sign({
      userId: newUser._id,
      isAdmin: newUser.isAdmin,
      role: newUser.role
    }, process.env.JWT_SECRET, { expiresIn: "24h" });

    res.status(201).json({
      success: true,
      message: "Google signup successful",
      token: jwtToken,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        imageUrl: newUser.imageUrl || null
      }
    });
  } catch (err) {
    console.error("Google Signup Error:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

module.exports = {
  signup,
  login,
  forgotPassword,
  resetPassword,
  googleLogin,
  googleSignup
};
