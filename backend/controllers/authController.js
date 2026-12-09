const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const CompanyProfile = require('../models/CompanyProfile');
const StudentProfile = require('../models/StudentProfile');

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET || 'supersecretjwtkey_mockprep_ai_2026_secure',
    { expiresIn: '7d' }
  );
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const { name, email, password, role = 'student', companyName, industry, college, degree } = req.body;

    // Disallow public registration of admin accounts
    if (role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Admin accounts cannot be registered through the public portal.',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Companies start in 'pending' status requiring admin approval; students start 'active'
    const status = role === 'company' ? 'pending' : 'active';

    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      status,
    });

    let profile = null;
    if (role === 'company') {
      profile = await CompanyProfile.create({
        userId: newUser._id,
        companyName: companyName ? companyName.trim() : `${name}'s Organization`,
        industry: industry || 'Technology',
        hiringFocus: ['Software Engineering', 'Full Stack Development'],
      });
    } else {
      profile = await StudentProfile.create({
        userId: newUser._id,
        college: college || '',
        degree: degree || '',
        targetRoles: ['Software Engineer', 'Full Stack Developer'],
        skills: ['JavaScript', 'React', 'Node.js'],
      });
    }

    // If company is pending, don't issue a login token immediately
    if (status === 'pending') {
      return res.status(201).json({
        success: true,
        message: 'Registration successful! Your company account is currently pending administrator verification. You will be notified once approved.',
        user: newUser,
        requiresApproval: true,
      });
    }

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: newUser,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const { email, password, expectedRole } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Role check if logging in via specific role tab
    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        success: false,
        message: `Account found, but it is registered as a ${user.role}. Please select the ${user.role} tab to sign in.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (user.status === 'blocked') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended or blocked by an administrator.',
      });
    }

    if (user.status === 'pending') {
      return res.status(403).json({
        success: false,
        message: 'Your company account is currently awaiting administrator approval. Please contact support if this is urgent.',
      });
    }

    const token = generateToken(user);

    let profile = null;
    if (user.role === 'company') {
      profile = await CompanyProfile.findOne({ userId: user._id });
    } else if (user.role === 'student') {
      profile = await StudentProfile.findOne({ userId: user._id });
    }

    res.status(200).json({
      success: true,
      message: 'Authentication successful.',
      token,
      user,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
const me = async (req, res, next) => {
  try {
    const user = req.user;
    let profile = null;
    if (user.role === 'company') {
      profile = await CompanyProfile.findOne({ userId: user._id });
    } else if (user.role === 'student') {
      profile = await StudentProfile.findOne({ userId: user._id });
    }

    res.status(200).json({
      success: true,
      user,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  me,
};

