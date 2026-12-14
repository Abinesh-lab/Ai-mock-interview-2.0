const User = require('../models/User');
const CompanyProfile = require('../models/CompanyProfile');
const InterviewSession = require('../models/InterviewSession');
const VideoSession = require('../models/VideoSession');
const SystemSetting = require('../models/SystemSetting');

// GET /api/superadmin/overview
const getOverview = async (req, res, next) => {
  try {
    const [
      totalCompanies,
      activeAdmins,
      teachersCount,
      studentsCount,
      textSessionsCount,
      videoSessionsCount,
      completedTextCount,
      completedVideoCount,
    ] = await Promise.all([
      CompanyProfile.countDocuments(),
      User.countDocuments({ role: { $in: ['admin', 'company'] }, status: 'active' }),
      User.countDocuments({ role: 'teacher' }),
      User.countDocuments({ role: 'student' }),
      InterviewSession.countDocuments(),
      VideoSession.countDocuments(),
      InterviewSession.countDocuments({ status: 'completed' }),
      VideoSession.countDocuments({ status: 'completed' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalCompanies,
          activeAdmins,
          teachersAndStudents: teachersCount + studentsCount,
          teachersCount,
          studentsCount,
          totalInterviews: textSessionsCount + videoSessionsCount,
          completedInterviews: completedTextCount + completedVideoCount,
          liveInterviews:
            textSessionsCount + videoSessionsCount - (completedTextCount + completedVideoCount),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/superadmin/companies
const getCompanies = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim().toLowerCase();
    const companies = await CompanyProfile.find()
      .populate('userId', 'name email role status createdAt')
      .sort({ createdAt: -1 });

    const filtered = q
      ? companies.filter(
          (c) =>
            c.companyName?.toLowerCase().includes(q) ||
            c.industry?.toLowerCase().includes(q) ||
            c.userId?.email?.toLowerCase().includes(q)
        )
      : companies;

    res.status(200).json({
      success: true,
      data: filtered,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/superadmin/companies
const createCompanyAndAdmin = async (req, res, next) => {
  try {
    const {
      companyName,
      domain = 'Technology',
      plan = 'Enterprise',
      adminName,
      adminEmail,
      adminRole = 'company',
    } = req.body;

    if (!companyName || !adminName || !adminEmail) {
      return res.status(400).json({
        success: false,
        message: 'Company name, admin name, and admin email are required.',
      });
    }

    const normalizedEmail = adminEmail.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    const assignedRole = ['admin', 'company'].includes(adminRole) ? adminRole : 'company';
    const user = await User.create({
      name: adminName.trim(),
      email: normalizedEmail,
      role: assignedRole,
      status: 'active',
    });

    const company = await CompanyProfile.create({
      userId: user._id,
      companyName: companyName.trim(),
      industry: domain.trim(),
      description: `${plan} tier organization managed by ${adminName.trim()}.`,
      hiringFocus: [domain.trim(), plan],
    });

    const populated = await CompanyProfile.findById(company._id).populate(
      'userId',
      'name email role status createdAt'
    );

    res.status(201).json({
      success: true,
      message: 'Company and assigned admin created successfully.',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/superadmin/companies/:id/status
const updateCompanyStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'blocked', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const company = await CompanyProfile.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found.' });
    }

    await User.findByIdAndUpdate(company.userId, { status });
    const updated = await CompanyProfile.findById(company._id).populate(
      'userId',
      'name email role status createdAt'
    );

    res.status(200).json({
      success: true,
      message: `Company status updated to ${status}.`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/superadmin/companies/:id
const deleteCompany = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found.' });
    }

    await User.findByIdAndDelete(company.userId);
    await CompanyProfile.findByIdAndDelete(company._id);

    res.status(200).json({
      success: true,
      message: 'Company and assigned admin removed.',
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/superadmin/users
const getUsers = async (req, res, next) => {
  try {
    const { role, q } = req.query;
    const filter = { role: { $ne: 'superadmin' } };
    if (role && role !== 'all') {
      filter.role = role === 'admins_teachers' ? { $in: ['admin', 'company', 'teacher'] } : role;
    }
    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/superadmin/users/:id/status
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'blocked', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.status(200).json({
      success: true,
      message: `User status updated to ${status}.`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/superadmin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (user.role === 'superadmin') {
      return res.status(403).json({ success: false, message: 'Cannot delete superadmin.' });
    }

    await User.findByIdAndDelete(user._id);
    res.status(200).json({
      success: true,
      message: 'User deleted.',
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/superadmin/logs
const getInterviewLogs = async (req, res, next) => {
  try {
    const [textSessions, videoSessions] = await Promise.all([
      InterviewSession.find()
        .populate('studentId', 'name email')
        .populate('companyId', 'companyName')
        .sort({ createdAt: -1 })
        .limit(40),
      VideoSession.find()
        .populate('studentId', 'name email')
        .sort({ createdAt: -1 })
        .limit(40),
    ]);

    const logs = [
      ...textSessions.map((s) => ({
        _id: s._id,
        mode: 'Text',
        studentName: s.studentId?.name || 'Student',
        studentEmail: s.studentId?.email || '',
        context: s.companyId?.companyName || 'General Practice',
        score: s.overallScore ?? null,
        status: s.status,
        createdAt: s.createdAt,
      })),
      ...videoSessions.map((v) => ({
        _id: v._id,
        mode: 'Video',
        studentName: v.studentId?.name || 'Student',
        studentEmail: v.studentId?.email || '',
        context: v.domain || 'Video Interview',
        score: v.overallScore ?? null,
        status: v.status,
        createdAt: v.createdAt,
      })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/superadmin/settings
const getSettings = async (req, res, next) => {
  try {
    let settings = await SystemSetting.findOne({ key: 'global' });
    if (!settings) {
      settings = await SystemSetting.create({ key: 'global' });
    }
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

// PUT /api/superadmin/settings
const updateSettings = async (req, res, next) => {
  try {
    const allowed = (({
      platformName,
      allowStudentSignup,
      allowTeacherSignup,
      otpExpiryMinutes,
      maintenanceMode,
      defaultAiProvider,
    }) => ({
      platformName,
      allowStudentSignup,
      allowTeacherSignup,
      otpExpiryMinutes,
      maintenanceMode,
      defaultAiProvider,
    }))(req.body);

    const settings = await SystemSetting.findOneAndUpdate(
      { key: 'global' },
      { $set: allowed },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'System settings saved.',
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  getCompanies,
  createCompanyAndAdmin,
  updateCompanyStatus,
  deleteCompany,
  getUsers,
  updateUserStatus,
  deleteUser,
  getInterviewLogs,
  getSettings,
  updateSettings,
};
