const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const StudentProfile = require('../models/StudentProfile');
const InterviewTemplate = require('../models/InterviewTemplate');
const InterviewSession = require('../models/InterviewSession');
const VideoSession = require('../models/VideoSession');
const SkillProgress = require('../models/SkillProgress');
const StudyPlan = require('../models/StudyPlan');
const Course = require('../models/Course');
const Question = require('../models/Question');
const User = require('../models/User');
const CompanyProfile = require('../models/CompanyProfile');
const aiService = require('../services/aiService');

// Helper to update SkillProgress
const recordSkillScore = async (studentId, skillName, score) => {
  if (!skillName || typeof score !== 'number') return;
  const normalizedSkill = skillName.trim();
  const clamped = Math.max(0, Math.min(10, Math.round(score * 10) / 10));

  try {
    let progress = await SkillProgress.findOne({ studentId, skill: normalizedSkill });

    if (!progress) {
      let weaknessLevel = 'moderate';
      if (clamped < 5) weaknessLevel = 'weak';
      else if (clamped > 7) weaknessLevel = 'strong';

      await SkillProgress.create({
        studentId,
        skill: normalizedSkill,
        avgScore: clamped,
        attempts: 1,
        lastScore: clamped,
        weaknessLevel,
        history: [{ score: clamped, date: new Date() }],
      });
    } else {
      const newAttempts = progress.attempts + 1;
      const newAvg = parseFloat(((progress.avgScore * progress.attempts + clamped) / newAttempts).toFixed(1));
      let weaknessLevel = 'moderate';
      if (newAvg < 5) weaknessLevel = 'weak';
      else if (newAvg > 7) weaknessLevel = 'strong';

      progress.attempts = newAttempts;
      progress.avgScore = newAvg;
      progress.lastScore = clamped;
      progress.weaknessLevel = weaknessLevel;
      progress.history.push({ score: clamped, date: new Date() });
      await progress.save();
    }
  } catch (err) {
    console.warn('[studentController] Error updating skill progress:', err.message);
  }
};

// GET /api/student/profile
const getProfile = async (req, res, next) => {
  try {
    let profile = await StudentProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = await StudentProfile.create({
        userId: req.user._id,
        targetRoles: ['Full Stack Developer'],
        skills: ['JavaScript', 'React', 'Node.js'],
      });
    }

    res.status(200).json({
      success: true,
      data: profile,
      user: {
        name: req.user.name,
        email: req.user.email,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/student/profile
const updateProfile = async (req, res, next) => {
  try {
    const { college, degree, graduationYear, targetRoles, skills } = req.body;

    const profile = await StudentProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        college,
        degree,
        graduationYear: graduationYear ? parseInt(graduationYear, 10) : null,
        targetRoles: Array.isArray(targetRoles) ? targetRoles : (targetRoles || '').split(',').map((s) => s.trim()).filter(Boolean),
        skills: Array.isArray(skills) ? skills : (skills || '').split(',').map((s) => s.trim()).filter(Boolean),
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/resume (PDF/DOCX upload & AI parsing)
const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No resume file uploaded. Please select a PDF or DOCX file.',
      });
    }

    let extractedText = '';
    const fileMime = req.file.mimetype;
    const fileBuffer = req.file.buffer;

    if (fileMime === 'application/pdf') {
      try {
        const parsedPdf = await pdfParse(fileBuffer);
        extractedText = parsedPdf.text || '';
      } catch (parseErr) {
        return res.status(400).json({
          success: false,
          message: 'Failed to parse PDF. Please upload a valid, unencrypted PDF file.',
        });
      }
    } else if (
      fileMime.includes('word') ||
      fileMime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      fileMime === 'application/msword'
    ) {
      try {
        const parsedDoc = await mammoth.extractRawText({ buffer: fileBuffer });
        extractedText = parsedDoc.value || '';
      } catch (parseErr) {
        return res.status(400).json({
          success: false,
          message: 'Failed to parse Word document. Please upload a valid DOCX file.',
        });
      }
    } else {
      // Fallback text conversion
      extractedText = fileBuffer.toString('utf8');
    }

    if (!extractedText || extractedText.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract readable text from the document. Please ensure it is not scanned/empty.',
      });
    }

    // Call AI service to structure resume info
    const resumeData = await aiService.extractResume(extractedText);

    // Persist parsed information on student profile
    const profile = await StudentProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        resumeText: extractedText.slice(0, 10000), // retain excerpt
        resumeData,
        skills: Array.from(new Set([...(resumeData.skills || [])])),
        $addToSet: { targetRoles: resumeData.domain || 'Software Engineer' },
      },
      { new: true, upsert: true }
    );

    // Initialise initial skill progress entries for detected skills
    if (Array.isArray(resumeData.skills)) {
      for (const skill of resumeData.skills.slice(0, 5)) {
        const exists = await SkillProgress.findOne({ studentId: req.user._id, skill });
        if (!exists) {
          await SkillProgress.create({
            studentId: req.user._id,
            skill,
            avgScore: 7.0,
            attempts: 1,
            lastScore: 7.0,
            weaknessLevel: 'moderate',
            history: [{ score: 7.0, date: new Date() }],
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'Resume parsed and skills detected successfully.',
      data: {
        resumeData,
        skills: resumeData.skills,
        projects: resumeData.projects,
        domain: resumeData.domain,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/student/templates
const getAvailableTemplates = async (req, res, next) => {
  try {
    const { company, role, difficulty } = req.query;
    const filter = { isActive: true };

    if (difficulty && difficulty !== 'all') filter.difficulty = difficulty;
    if (role && role !== 'all') filter.role = new RegExp(role.trim(), 'i');

    let templates = await InterviewTemplate.find(filter)
      .populate('companyId', 'name email')
      .populate('courseId', 'title slug category')
      .sort({ createdAt: -1 });

    // Optional company name filter
    if (company && company !== 'all') {
      templates = templates.filter(
        (t) => t.companyId && new RegExp(company.trim(), 'i').test(t.companyId.name)
      );
    }

    // Also get active courses
    const courses = await Course.find({ isActive: true }).sort({ order: 1 });

    res.status(200).json({
      success: true,
      data: {
        templates,
        courses,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/sessions (Start text interview session)
const createSession = async (req, res, next) => {
  try {
    const { templateId, courseId, difficulty = 'medium', role = 'Software Engineer', skills = [], count = 5 } = req.body;
    let questions = [];
    let companyId = null;

    if (templateId) {
      const template = await InterviewTemplate.findById(templateId);
      if (template) {
        companyId = template.companyId;
        if (template.customQuestions && template.customQuestions.length > 0) {
          questions = template.customQuestions.map((q) => ({
            question: q.question,
            skill: q.skill || 'Technical Depth',
            type: q.type || 'technical',
          }));
        } else {
          // Generate AI questions tailored to template
          const compUser = await User.findById(template.companyId);
          const compProf = await CompanyProfile.findOne({ userId: template.companyId });
          const compName = compProf?.companyName || compUser?.name || 'Top Tech';
          questions = await aiService.generateQuestions({
            company: compName,
            role: template.role,
            skills: template.skills,
            difficulty: template.difficulty,
            count: template.questionCount || 5,
          });
        }
      }
    } else if (courseId) {
      const course = await Course.findById(courseId);
      if (course) {
        questions = await aiService.generateQuestions({
          company: 'Engineering Assessment',
          role: course.title,
          skills: course.skills,
          difficulty: course.difficulty || difficulty,
          count: count || 5,
        });
      }
    }

    // Fallback if no questions obtained yet
    if (questions.length === 0) {
      const targetSkills = Array.isArray(skills) && skills.length > 0 ? skills : ['Problem Solving', 'Data Structures', 'Communication'];
      questions = await aiService.generateQuestions({
        company: 'Premier Tech',
        role,
        skills: targetSkills,
        difficulty,
        count: count || 5,
      });
    }

    // Format answers array
    const answers = questions.map((q) => ({
      question: q.question,
      skill: q.skill || 'Software Engineering',
      answer: '',
      score: 0,
      strengths: [],
      weaknesses: [],
      betterAnswer: '',
      tip: '',
      followUp: '',
      timeTakenSec: 0,
    }));

    const session = await InterviewSession.create({
      studentId: req.user._id,
      templateId: templateId || null,
      companyId,
      status: 'in-progress',
      answers,
      startedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Interview session started.',
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/sessions/:id/answer
const answerQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionIndex, answer, timeTakenSec } = req.body;

    const session = await InterviewSession.findOne({ _id: id, studentId: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    if (session.status === 'completed') {
      return res.status(400).json({ success: false, message: 'This interview session has already ended.' });
    }

    const idx = parseInt(questionIndex, 10);
    if (isNaN(idx) || idx < 0 || idx >= session.answers.length) {
      return res.status(400).json({ success: false, message: 'Invalid question index.' });
    }

    const currentItem = session.answers[idx];

    // Determine company name context
    let companyName = 'Enterprise Tech';
    let roleName = 'Software Engineer';
    if (session.templateId) {
      const tpl = await InterviewTemplate.findById(session.templateId).populate('companyId', 'name');
      if (tpl) {
        roleName = tpl.role;
        companyName = tpl.companyId?.name || companyName;
      }
    }

    // Evaluate answer via AI
    const evaluation = await aiService.evaluateAnswer({
      company: companyName,
      role: roleName,
      question: currentItem.question,
      answer: answer || '',
      skill: currentItem.skill,
    });

    // Update session record
    currentItem.answer = answer || '';
    currentItem.score = evaluation.score;
    currentItem.strengths = evaluation.strengths;
    currentItem.weaknesses = evaluation.weaknesses;
    currentItem.betterAnswer = evaluation.betterAnswer;
    currentItem.tip = evaluation.tip;
    currentItem.timeTakenSec = parseInt(timeTakenSec, 10) || 0;

    await session.save();

    // Update skill progress in background
    await recordSkillScore(req.user._id, currentItem.skill, evaluation.score);

    res.status(200).json({
      success: true,
      message: 'Answer evaluated.',
      data: {
        questionIndex: idx,
        evaluation,
        answer: currentItem,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/sessions/:id/followup
const getFollowUpQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionIndex } = req.body;

    const session = await InterviewSession.findOne({ _id: id, studentId: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    const idx = parseInt(questionIndex, 10);
    const item = session.answers[idx];
    if (!item) {
      return res.status(400).json({ success: false, message: 'Question not found.' });
    }

    const followUpResult = await aiService.generateFollowUp({
      question: item.question,
      answer: item.answer || 'I built the component.',
      company: 'Premier Tech',
      role: 'Software Engineer',
    });

    item.followUp = followUpResult.followUp;
    await session.save();

    res.status(200).json({
      success: true,
      data: {
        followUp: followUpResult.followUp,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/sessions/:id/finish
const finishSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = await InterviewSession.findOne({ _id: id, studentId: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    // Compute overall score
    const scores = session.answers.map((a) => a.score || 0);
    const overallScore = scores.length > 0 ? parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)) : 0;

    // Generate comprehensive debrief feedback
    const overallFeedback = await aiService.generateOverallFeedback({ answers: session.answers });

    session.status = 'completed';
    session.overallScore = overallScore;
    session.overallFeedback = overallFeedback;
    session.completedAt = new Date();

    await session.save();

    res.status(200).json({
      success: true,
      message: 'Interview completed successfully.',
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/student/sessions
const getStudentSessions = async (req, res, next) => {
  try {
    const sessions = await InterviewSession.find({ studentId: req.user._id })
      .populate('templateId', 'title role difficulty')
      .populate('companyId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: sessions.length, data: sessions });
  } catch (error) {
    next(error);
  }
};

// GET /api/student/sessions/:id
const getSessionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = await InterviewSession.findOne({ _id: id, studentId: req.user._id })
      .populate('templateId')
      .populate('companyId', 'name email');

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    res.status(200).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

/* =========================================================================
   VIDEO INTERVIEW CONTROLLERS
   ========================================================================= */

// POST /api/student/video-sessions
const createVideoSession = async (req, res, next) => {
  try {
    const { templateId, domain = 'Web Development', company = 'Top Tech', difficulty = 'medium', questionCount = 4, recordingConsent } = req.body;

    // Fetch student's parsed resume
    const profile = await StudentProfile.findOne({ userId: req.user._id });
    const resumeData = profile?.resumeData || {
      skills: ['JavaScript', 'React', 'Node.js', 'System Design'],
      projects: [{ name: 'Full Stack App', summary: 'Scalable web application', tech: ['MERN'] }],
    };

    // Generate tailored resume questions
    const questions = await aiService.generateResumeQuestions({
      resumeData,
      domain,
      company,
      difficulty,
      count: questionCount || 4,
    });

    const firstQ = questions[0]?.question || `Welcome to your ${domain} video interview. Let's begin: Can you summarize your technical experience with ${domain}?`;

    const videoSession = await VideoSession.create({
      studentId: req.user._id,
      templateId: templateId || null,
      domain,
      resumeSnapshot: resumeData,
      recordingConsent: Boolean(recordingConsent),
      sharedWithCompany: false,
      status: 'in-progress',
      turns: [
        {
          question: firstQ,
          transcript: '',
          score: 0,
          feedback: '',
          wpm: 0,
          fillerCount: 0,
          eyeContactPct: 0,
          durationSec: 0,
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: {
        session: videoSession,
        firstQuestion: firstQ,
        totalQuestions: questions.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/video-sessions/:id/turn
const processVideoTurn = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { transcript = '', wpm = 0, fillerCount = 0, eyeContactPct = 85, durationSec = 30 } = req.body;

    const session = await VideoSession.findOne({ _id: id, studentId: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Video interview session not found.' });
    }

    if (session.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Video session is already finished.' });
    }

    const currentTurnIdx = session.turns.length - 1;
    const currentTurn = session.turns[currentTurnIdx];

    currentTurn.transcript = transcript;
    currentTurn.wpm = parseInt(wpm, 10) || 120;
    currentTurn.fillerCount = parseInt(fillerCount, 10) || 0;
    currentTurn.eyeContactPct = parseInt(eyeContactPct, 10) || 85;
    currentTurn.durationSec = parseInt(durationSec, 10) || 30;

    // Next turn evaluation
    const turnDecision = await aiService.nextTurn({
      history: session.turns,
      resumeData: session.resumeSnapshot || {},
      domain: session.domain,
    });

    currentTurn.score = turnDecision.score;
    currentTurn.feedback = turnDecision.feedback;

    // Check if we should conclude session (e.g. 4+ turns completed and action is "next")
    const isFinished = session.turns.length >= 4 && turnDecision.action === 'next';

    let nextQuestion = null;
    if (!isFinished) {
      nextQuestion = turnDecision.question;
      session.turns.push({
        question: nextQuestion,
        transcript: '',
        score: 0,
        feedback: '',
        wpm: 0,
        fillerCount: 0,
        eyeContactPct: 0,
        durationSec: 0,
      });
    }

    await session.save();

    res.status(200).json({
      success: true,
      data: {
        currentTurnScore: turnDecision.score,
        currentTurnFeedback: turnDecision.feedback,
        action: turnDecision.action,
        nextQuestion,
        isFinished,
        turnNumber: session.turns.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/video-sessions/:id/finish
const finishVideoSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = await VideoSession.findOne({ _id: id, studentId: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Video session not found.' });
    }

    const validTurns = session.turns.filter((t) => (t.transcript && t.transcript.length > 5) || t.score > 0);
    const contentScores = validTurns.map((t) => t.score || 6.5);
    const overallScore = contentScores.length > 0
      ? parseFloat((contentScores.reduce((a, b) => a + b, 0) / contentScores.length).toFixed(1))
      : 7.0;

    // Delivery score algorithm (Pace 110-150 WPM, low fillers, eye contact)
    const avgWpm = validTurns.length > 0 ? validTurns.reduce((a, b) => a + (b.wpm || 125), 0) / validTurns.length : 125;
    const totalFillers = validTurns.reduce((a, b) => a + (b.fillerCount || 0), 0);
    const avgEyeContact = validTurns.length > 0 ? validTurns.reduce((a, b) => a + (b.eyeContactPct || 85), 0) / validTurns.length : 85;

    let deliveryScore = 8.0;
    if (avgWpm < 100 || avgWpm > 170) deliveryScore -= 1.0;
    if (totalFillers > 8) deliveryScore -= 1.5;
    else if (totalFillers > 4) deliveryScore -= 0.8;
    if (avgEyeContact < 60) deliveryScore -= 1.2;
    else if (avgEyeContact > 80) deliveryScore += 0.5;

    deliveryScore = Math.max(1, Math.min(10, Math.round(deliveryScore * 10) / 10));

    // Generate comprehensive summary
    const report = {
      summary: `You completed your AI Video Interview in ${session.domain}. Your content demonstrated solid technical clarity (${overallScore}/10) with an executive delivery rating of ${deliveryScore}/10. Speaking pace averaged ${Math.round(avgWpm)} words per minute.`,
      strengths: [
        `Maintained steady eye contact and positive video presence (${Math.round(avgEyeContact)}% visual focus)`,
        `Handled project-anchored questions with clear technical vocabulary`,
        `Comfortable speaking pace within the professional target zone (${Math.round(avgWpm)} WPM)`,
      ],
      improvements: [
        totalFillers > 3 ? `Be mindful of conversational fillers (detected ${totalFillers} instances)` : 'Elaborate more on architectural edge cases',
        'Pause before answering rather than using vocal hesitation',
        'Conclude technical explanations with verifiable performance metrics',
      ],
      tips: [
        'Practice the 2-second breath rule before answering complex technical inquiries.',
        'Keep key architecture bullet points in mind rather than reciting scripted paragraphs.',
        'Review the MockPrep AI study plan to patch detected skill gaps.',
      ],
    };

    session.status = 'completed';
    session.overallScore = overallScore;
    session.deliveryScore = deliveryScore;
    session.report = report;
    await session.save();

    // Record skill progress for this domain
    await recordSkillScore(req.user._id, session.domain, overallScore);

    res.status(200).json({
      success: true,
      message: 'Video interview completed.',
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/student/video-sessions/:id/share (Student consent toggle)
const shareVideoSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { share } = req.body;

    const session = await VideoSession.findOne({ _id: id, studentId: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Video session not found.' });
    }

    session.sharedWithCompany = Boolean(share);
    await session.save();

    res.status(200).json({
      success: true,
      message: session.sharedWithCompany
        ? 'Report is now shared. Prospective hiring companies can review your video performance.'
        : 'Report is now private. Only you can view this report.',
      sharedWithCompany: session.sharedWithCompany,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/student/video-sessions
const getVideoSessions = async (req, res, next) => {
  try {
    const sessions = await VideoSession.find({ studentId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: sessions.length, data: sessions });
  } catch (error) {
    next(error);
  }
};

// GET /api/student/video-sessions/:id
const getVideoSessionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = await VideoSession.findOne({ _id: id, studentId: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Video session not found.' });
    }
    res.status(200).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/transcribe (Whisper audio transcription)
const transcribeAudio = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No audio file provided.' });
    }

    const transcript = await aiService.transcribeAudio(req.file.buffer, req.file.mimetype);

    res.status(200).json({
      success: true,
      data: {
        transcript,
      },
    });
  } catch (error) {
    next(error);
  }
};

/* =========================================================================
   SKILL PROGRESS & STUDY PLAN CONTROLLERS
   ========================================================================= */

// GET /api/student/progress
const getProgress = async (req, res, next) => {
  try {
    const progressList = await SkillProgress.find({ studentId: req.user._id }).sort({ avgScore: 1 });

    // Separate into weak, moderate, strong
    const weak = progressList.filter((p) => p.weaknessLevel === 'weak' || p.avgScore < 5);
    const moderate = progressList.filter((p) => p.weaknessLevel === 'moderate' || (p.avgScore >= 5 && p.avgScore <= 7));
    const strong = progressList.filter((p) => p.weaknessLevel === 'strong' || p.avgScore > 7);

    // Score trend points (from history across all skills)
    const historyPoints = [];
    progressList.forEach((p) => {
      p.history.forEach((h) => {
        historyPoints.push({
          skill: p.skill,
          score: h.score,
          date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          rawDate: new Date(h.date),
        });
      });
    });

    historyPoints.sort((a, b) => a.rawDate - b.rawDate);

    // Latest active study plan
    const latestPlan = await StudyPlan.findOne({ studentId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        all: progressList,
        weak,
        moderate,
        strong,
        trend: historyPoints.slice(-15),
        latestPlan,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/study-plan
const generateStudyPlan = async (req, res, next) => {
  try {
    const { role = 'Full Stack Engineer' } = req.body;

    // Identify weak and moderate skills from progress
    const progress = await SkillProgress.find({ studentId: req.user._id });
    let weakSkills = progress
      .filter((p) => p.weaknessLevel === 'weak' || p.avgScore < 6.5)
      .map((p) => p.skill);

    if (weakSkills.length === 0) {
      weakSkills = ['System Architecture', 'Database Optimization', 'Algorithm Design'];
    }

    const plan = await aiService.generateStudyPlan({ weakSkills, role });

    const savedPlan = await StudyPlan.create({
      studentId: req.user._id,
      weakSkills,
      plan,
    });

    res.status(201).json({
      success: true,
      message: '7-Day AI Study Plan created successfully.',
      data: savedPlan,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/student/study-plan
const getLatestStudyPlan = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOne({ studentId: req.user._id }).sort({ createdAt: -1 });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'No study plan found. Generate one now!' });
    }
    res.status(200).json({ success: true, data: plan });
  } catch (error) {
    next(error);
  }
};

// POST /api/student/practice (Quick practice drill on any weak skill)
const quickPracticeDrill = async (req, res, next) => {
  try {
    const { skill, question, answer } = req.body;

    if (!skill || !question || !answer) {
      return res.status(400).json({ success: false, message: 'Skill, question, and answer are required.' });
    }

    const evaluation = await aiService.evaluateAnswer({
      company: 'Premier Tech Practice',
      role: 'Software Engineer',
      question,
      answer,
      skill,
    });

    // Update skill progress directly
    await recordSkillScore(req.user._id, skill, evaluation.score);

    const updatedProgress = await SkillProgress.findOne({ studentId: req.user._id, skill });

    res.status(200).json({
      success: true,
      message: 'Practice answer evaluated.',
      data: {
        evaluation,
        progress: updatedProgress,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadResume,
  getAvailableTemplates,
  createSession,
  answerQuestion,
  getFollowUpQuestion,
  finishSession,
  getStudentSessions,
  getSessionById,
  createVideoSession,
  processVideoTurn,
  finishVideoSession,
  shareVideoSession,
  getVideoSessions,
  getVideoSessionById,
  transcribeAudio,
  getProgress,
  generateStudyPlan,
  getLatestStudyPlan,
  quickPracticeDrill,
};

