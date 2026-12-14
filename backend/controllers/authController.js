const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const CompanyProfile = require('../models/CompanyProfile');
const StudentProfile = require('../models/StudentProfile');
const OtpCode = require('../models/OtpCode');
const { sendOtpEmail } = require('../services/emailService');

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

    const rawIdentifier = String(req.body.identifier || req.body.email || '').trim();
    const { password, expectedRole } = req.body;

    // Secret Superadmin check on standard login
    const expectedSaUser = (process.env.SUPERADMIN_USERNAME || '').trim();
    const expectedSaPass = (process.env.SUPERADMIN_PASSWORD || '').trim();
    if (
      expectedSaUser &&
      expectedSaPass &&
      rawIdentifier === expectedSaUser &&
      password === expectedSaPass
    ) {
      const saEmail = `${expectedSaUser.toLowerCase()}@mockprep.ai`;
      let saUser = await User.findOne({ email: saEmail });
      if (!saUser) {
        saUser = await User.create({
          name: 'Platform Superadmin',
          username: expectedSaUser.toLowerCase(),
          email: saEmail,
          role: 'superadmin',
          status: 'active',
        });
      } else if (saUser.role !== 'superadmin') {
        saUser.role = 'superadmin';
        saUser.status = 'active';
        await saUser.save();
      }
      const token = generateToken(saUser);
      return res.status(200).json({
        success: true,
        message: 'Superadmin authenticated.',
        token,
        user: saUser,
        profile: null,
      });
    }

    const normalized = rawIdentifier.toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalized }, { username: normalized }],
    });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username/email or password.',
      });
    }

    // Role check if logging in via specific role tab
    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        success: false,
        message: `Account found, but it is registered as a ${user.role}. Please select the ${user.role} tab to sign in.`,
      });
    }

    if (!user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: 'This account has no password set. Please sign up or reset your password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username/email or password.',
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

// POST /api/auth/send-otp
const sendOtp = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const role = req.body.role === 'teacher' ? 'teacher' : 'student';

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 8);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await OtpCode.findOneAndUpdate(
      { email: normalizedEmail, role },
      { otpHash, expiresAt, attempts: 0 },
      { upsert: true, new: true }
    );

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[DEV OTP] Email: ${normalizedEmail} | Role: ${role} | OTP: ${otp}`);
    }

    res.status(200).json({
      success: true,
      message: `A 6-digit OTP has been sent to ${normalizedEmail}.`,
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {}),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/verify-otp
const verifyOtp = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const role = req.body.role === 'teacher' ? 'teacher' : 'student';
    const otp = String(req.body.otp || '').trim();

    const record = await OtpCode.findOne({ email: normalizedEmail, role });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired or was not requested. Please request a new OTP.',
      });
    }

    if (record.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many invalid OTP attempts. Please request a new OTP.',
      });
    }

    const isMatch = await bcrypt.compare(otp, record.otpHash);
    if (!isMatch) {
      record.attempts += 1;
      await record.save();
      return res.status(401).json({
        success: false,
        message: 'Invalid 6-digit OTP. Please try again.',
      });
    }

    await OtpCode.deleteOne({ _id: record._id });

    let user = await User.findOne({ email: normalizedEmail });
    if (user) {
      if (user.status === 'blocked') {
        return res.status(403).json({
          success: false,
          message: 'Your account has been suspended. Please contact support.',
        });
      }
    } else {
      const defaultName = normalizedEmail.split('@')[0];
      user = await User.create({
        name: defaultName,
        email: normalizedEmail,
        role,
        status: 'active',
      });

      if (role === 'student') {
        await StudentProfile.create({ userId: user._id });
      }
    }

    const token = generateToken(user);
    res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/superadmin-login
const superadminLogin = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '').trim();

    const expectedUsername = (process.env.SUPERADMIN_USERNAME || '').trim();
    const expectedPassword = (process.env.SUPERADMIN_PASSWORD || '').trim();

    if (!expectedUsername || !expectedPassword) {
      return res.status(503).json({
        success: false,
        message: 'Superadmin portal is not configured on this server.',
      });
    }

    if (username !== expectedUsername || password !== expectedPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Superadmin credentials.',
      });
    }

    const saEmail = `${expectedUsername.toLowerCase()}@mockprep.ai`;
    let user = await User.findOne({ email: saEmail });
    if (!user) {
      user = await User.create({
        name: 'Platform Superadmin',
        email: saEmail,
        role: 'superadmin',
        status: 'active',
      });
    } else if (user.role !== 'superadmin') {
      user.role = 'superadmin';
      user.status = 'active';
      await user.save();
    }

    const token = generateToken(user);
    res.status(200).json({
      success: true,
      message: 'Superadmin authenticated.',
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/send-signup-otp
const sendSignupOtp = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const normalizedUsername = req.body.username.toLowerCase().trim();
    const role = req.body.role === 'teacher' ? 'teacher' : 'student';

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          existingUser.email === normalizedEmail
            ? 'An account with this email already exists.'
            : 'This username is already taken.',
      });
    }

    const existingOtp = await OtpCode.findOne({ email: normalizedEmail, role });
    if (existingOtp && existingOtp.updatedAt) {
      const secondsSinceLast = (Date.now() - new Date(existingOtp.updatedAt).getTime()) / 1000;
      if (secondsSinceLast < 30) {
        return res.status(429).json({
          success: false,
          message: `Please wait ${Math.ceil(30 - secondsSinceLast)}s before requesting a new OTP.`,
        });
      }
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otp, 8);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await OtpCode.findOneAndUpdate(
      { email: normalizedEmail, role },
      { otpHash, expiresAt, attempts: 0 },
      { upsert: true, new: true }
    );

    try {
      await sendOtpEmail({ to: normalizedEmail, otp, role });
    } catch (smtpError) {
      await OtpCode.deleteOne({ email: normalizedEmail, role });
      return res.status(500).json({
        success: false,
        message: smtpError.message || 'Failed to send verification email via SMTP.',
      });
    }

    res.status(200).json({
      success: true,
      message: `A 6-digit verification code has been sent to ${normalizedEmail}.`,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/verify-signup-otp
const verifySignupOtp = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const { name, password } = req.body;
    const normalizedEmail = req.body.email.toLowerCase().trim();
    const normalizedUsername = req.body.username.toLowerCase().trim();
    const role = req.body.role === 'teacher' ? 'teacher' : 'student';
    const otp = String(req.body.otp || '').trim();

    const record = await OtpCode.findOne({ email: normalizedEmail, role });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired or was not requested. Please request a new OTP.',
      });
    }

    if (record.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many invalid OTP attempts. Please request a new OTP.',
      });
    }

    const isMatch = await bcrypt.compare(otp, record.otpHash);
    if (!isMatch) {
      record.attempts += 1;
      await record.save();
      return res.status(401).json({
        success: false,
        message: 'Invalid 6-digit OTP. Please try again.',
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or username already exists.',
      });
    }

    await OtpCode.deleteOne({ _id: record._id });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
      role,
      status: 'active',
    });

    if (role === 'student') {
      await StudentProfile.create({ userId: user._id });
    }

    const token = generateToken(user);
    res.status(201).json({
      success: true,
      message: 'Account created and verified successfully.',
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/forgot-password/send-otp
const forgotPasswordSendOtp = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    // Always return generic success if account does not exist so we don't leak emails
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists for this email, a 6-digit reset OTP has been sent.',
      });
    }

    const existingOtp = await OtpCode.findOne({
      email: normalizedEmail,
      role: 'password-reset',
    });
    if (existingOtp && existingOtp.updatedAt) {
      const secondsSinceLast = (Date.now() - new Date(existingOtp.updatedAt).getTime()) / 1000;
      if (secondsSinceLast < 30) {
        return res.status(429).json({
          success: false,
          message: `Please wait ${Math.ceil(30 - secondsSinceLast)}s before requesting a new OTP.`,
        });
      }
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otp, 8);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await OtpCode.findOneAndUpdate(
      { email: normalizedEmail, role: 'password-reset' },
      { otpHash, expiresAt, attempts: 0 },
      { upsert: true, new: true }
    );

    try {
      await sendOtpEmail({ to: normalizedEmail, otp, role: 'password-reset' });
    } catch (smtpError) {
      await OtpCode.deleteOne({ email: normalizedEmail, role: 'password-reset' });
      return res.status(500).json({
        success: false,
        message: smtpError.message || 'Failed to send password reset email via SMTP.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'If an account exists for this email, a 6-digit reset OTP has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/forgot-password/reset
const forgotPasswordReset = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const otp = String(req.body.otp || '').trim();
    const newPassword = String(req.body.newPassword || '');

    const record = await OtpCode.findOne({
      email: normalizedEmail,
      role: 'password-reset',
    });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Reset OTP has expired or was not requested. Please request a new OTP.',
      });
    }

    if (record.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many invalid OTP attempts. Please request a new OTP.',
      });
    }

    const isMatch = await bcrypt.compare(otp, record.otpHash);
    if (!isMatch) {
      record.attempts += 1;
      await record.save();
      return res.status(401).json({
        success: false,
        message: 'Invalid 6-digit OTP. Please try again.',
      });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Account not found.',
      });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    await OtpCode.deleteOne({ _id: record._id });

    res.status(200).json({
      success: true,
      message: 'Password reset successfully. You can now sign in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  me,
  sendOtp,
  verifyOtp,
  sendSignupOtp,
  verifySignupOtp,
  forgotPasswordSendOtp,
  forgotPasswordReset,
  superadminLogin,
};

