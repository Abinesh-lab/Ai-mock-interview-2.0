const CompanyProfile = require('../models/CompanyProfile');
const InterviewTemplate = require('../models/InterviewTemplate');
const InterviewSession = require('../models/InterviewSession');
const VideoSession = require('../models/VideoSession');
const StudentProfile = require('../models/StudentProfile');
const aiService = require('../services/aiService');

// GET /api/company/profile
const getProfile = async (req, res, next) => {
  try {
    let profile = await CompanyProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = await CompanyProfile.create({
        userId: req.user._id,
        companyName: req.user.name,
      });
    }
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

// PUT /api/company/profile
const updateProfile = async (req, res, next) => {
  try {
    const { companyName, industry, description, website, logoUrl, hiringFocus } = req.body;

    const profile = await CompanyProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        companyName: companyName ? companyName.trim() : req.user.name,
        industry,
        description,
        website,
        logoUrl,
        hiringFocus: Array.isArray(hiringFocus) ? hiringFocus : (hiringFocus || '').split(',').map((s) => s.trim()).filter(Boolean),
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Company profile updated successfully.',
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/company/dashboard
const getDashboard = async (req, res, next) => {
  try {
    const templates = await InterviewTemplate.find({ companyId: req.user._id }).sort({ createdAt: -1 });
    const templateIds = templates.map((t) => t._id);

    // Get all completed sessions for this company's templates or direct company sessions
    const sessions = await InterviewSession.find({
      $or: [{ templateId: { $in: templateIds } }, { companyId: req.user._id }],
      status: 'completed',
    })
      .populate('studentId', 'name email')
      .populate('templateId', 'title role difficulty')
      .sort({ overallScore: -1 });

    // Compute metrics per template
    const templateMetrics = templates.map((tpl) => {
      const matchedSessions = sessions.filter(
        (s) => s.templateId && s.templateId._id.toString() === tpl._id.toString()
      );
      const attempts = matchedSessions.length;
      const scoreSum = matchedSessions.reduce((acc, curr) => acc + (curr.overallScore || 0), 0);
      const avgScore = attempts > 0 ? (scoreSum / attempts).toFixed(1) : 0;

      return {
        ...tpl.toObject(),
        attempts,
        avgScore: parseFloat(avgScore),
      };
    });

    // Top candidates leaderboard
    const leaderboard = sessions.slice(0, 10).map((s) => ({
      sessionId: s._id,
      studentName: s.studentId?.name || 'Anonymous Student',
      studentEmail: s.studentId?.email || '',
      role: s.templateId?.role || 'Applicant',
      templateTitle: s.templateId?.title || 'General Assessment',
      score: s.overallScore,
      shortlistStatus: s.shortlistStatus,
      completedAt: s.completedAt || s.createdAt,
    }));

    res.status(200).json({
      success: true,
      data: {
        totalTemplates: templates.length,
        totalCandidates: sessions.length,
        shortlistedCount: sessions.filter((s) => s.shortlistStatus === 'shortlisted').length,
        templates: templateMetrics,
        leaderboard,
      },
    });
  } catch (error) {
    next(error);
  }
};

// TEMPLATES CRUD
const getTemplates = async (req, res, next) => {
  try {
    const templates = await InterviewTemplate.find({ companyId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: templates });
  } catch (error) {
    next(error);
  }
};

const createTemplate = async (req, res, next) => {
  try {
    const { title, role, skills, difficulty, questionCount, durationMinutes, customQuestions, aiGenerated, courseId } = req.body;

    const template = await InterviewTemplate.create({
      companyId: req.user._id,
      courseId: courseId || null,
      title: title.trim(),
      role: role.trim(),
      skills: Array.isArray(skills) ? skills : (skills || '').split(',').map((s) => s.trim()).filter(Boolean),
      difficulty: difficulty || 'medium',
      questionCount: questionCount || 5,
      durationMinutes: durationMinutes || 30,
      customQuestions: Array.isArray(customQuestions) ? customQuestions : [],
      aiGenerated: Boolean(aiGenerated),
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Interview template created successfully.',
      data: template,
    });
  } catch (error) {
    next(error);
  }
};

const updateTemplate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const template = await InterviewTemplate.findOneAndUpdate(
      { _id: id, companyId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found or unauthorized.' });
    }

    res.status(200).json({ success: true, message: 'Template updated successfully.', data: template });
  } catch (error) {
    next(error);
  }
};

const deleteTemplate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const template = await InterviewTemplate.findOneAndDelete({ _id: id, companyId: req.user._id });
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found or unauthorized.' });
    }
    res.status(200).json({ success: true, message: 'Template deleted.' });
  } catch (error) {
    next(error);
  }
};

// POST /api/company/templates/generate-questions
const generateAiQuestions = async (req, res, next) => {
  try {
    const { role, skills, difficulty, count } = req.body;
    const profile = await CompanyProfile.findOne({ userId: req.user._id });
    const companyName = profile?.companyName || req.user.name;

    const questions = await aiService.generateQuestions({
      company: companyName,
      role: role || 'Software Engineer',
      skills: Array.isArray(skills) ? skills : (skills || '').split(',').map((s) => s.trim()).filter(Boolean),
      difficulty: difficulty || 'medium',
      count: count ? Math.min(Math.max(parseInt(count, 10), 1), 10) : 5,
    });

    res.status(200).json({
      success: true,
      message: 'AI questions generated successfully.',
      data: questions,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/company/results?templateId=
const getResults = async (req, res, next) => {
  try {
    const { templateId, shortlistStatus } = req.query;
    const templates = await InterviewTemplate.find({ companyId: req.user._id }, '_id');
    const templateIds = templates.map((t) => t._id);

    const filter = {
      $or: [{ templateId: { $in: templateIds } }, { companyId: req.user._id }],
      status: 'completed',
    };

    if (templateId) {
      filter.templateId = templateId;
    }
    if (shortlistStatus && shortlistStatus !== 'all') {
      filter.shortlistStatus = shortlistStatus;
    }

    const results = await InterviewSession.find(filter)
      .populate('studentId', 'name email')
      .populate('templateId', 'title role difficulty skills durationMinutes')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/company/results/:sessionId
const getCandidateResultDetail = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const session = await InterviewSession.findById(sessionId)
      .populate('studentId', 'name email')
      .populate('templateId');

    if (!session) {
      return res.status(404).json({ success: false, message: 'Interview session record not found.' });
    }

    // Verify ownership: session template must belong to this company OR companyId matches
    let authorized = false;
    if (session.companyId && session.companyId.toString() === req.user._id.toString()) {
      authorized = true;
    } else if (session.templateId) {
      const template = await InterviewTemplate.findById(session.templateId._id || session.templateId);
      if (template && template.companyId.toString() === req.user._id.toString()) {
        authorized = true;
      }
    }

    if (!authorized) {
      return res.status(403).json({ success: false, message: 'Access denied to this candidate result.' });
    }

    // Fetch student profile for resume/skills insight
    const studentProfile = await StudentProfile.findOne({ userId: session.studentId._id });

    // Check if candidate has shared video interviews
    const sharedVideos = await VideoSession.find({
      studentId: session.studentId._id,
      sharedWithCompany: true,
      status: 'completed',
    }).select('domain overallScore deliveryScore report createdAt turns');

    res.status(200).json({
      success: true,
      data: {
        session,
        studentProfile,
        sharedVideos,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/company/results/:sessionId/shortlist
const updateShortlistStatus = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { shortlistStatus } = req.body;

    if (!['none', 'shortlisted', 'rejected'].includes(shortlistStatus)) {
      return res.status(400).json({ success: false, message: 'Status must be none, shortlisted, or rejected.' });
    }

    const session = await InterviewSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Interview session record not found.' });
    }

    session.shortlistStatus = shortlistStatus;
    await session.save();

    res.status(200).json({
      success: true,
      message: `Candidate updated to ${shortlistStatus}.`,
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/company/video-reports/:id (ONLY if shared)
const getSharedVideoReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const videoSession = await VideoSession.findById(id).populate('studentId', 'name email');

    if (!videoSession) {
      return res.status(404).json({ success: false, message: 'Video interview report not found.' });
    }

    // Strict privacy boundary check
    if (!videoSession.sharedWithCompany) {
      return res.status(403).json({
        success: false,
        message: 'This video interview report is private. The student has not granted permission to share this report with prospective companies.',
      });
    }

    res.status(200).json({
      success: true,
      data: videoSession,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getDashboard,
  getTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  generateAiQuestions,
  getResults,
  getCandidateResultDetail,
  updateShortlistStatus,
  getSharedVideoReport,
};

