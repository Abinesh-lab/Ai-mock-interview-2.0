const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadResume, uploadAudio } = require('../middleware/upload');
const { apiLimiter, aiLimiter, uploadLimiter } = require('../middleware/rateLimiter');

// All student routes require authentication and student role
router.use(authenticate, authorize('student'));

// Profile & Resume
router.get('/profile', apiLimiter, studentController.getProfile);
router.put('/profile', apiLimiter, studentController.updateProfile);
router.post('/resume', uploadLimiter, uploadResume.single('resume'), studentController.uploadResume);

// Templates & Courses Browsing
router.get('/templates', apiLimiter, studentController.getAvailableTemplates);

// Text Mock Interview Sessions
router.post('/sessions', apiLimiter, studentController.createSession);
router.post('/sessions/:id/answer', aiLimiter, studentController.answerQuestion);
router.post('/sessions/:id/followup', aiLimiter, studentController.getFollowUpQuestion);
router.post('/sessions/:id/finish', apiLimiter, studentController.finishSession);
router.get('/sessions', apiLimiter, studentController.getStudentSessions);
router.get('/sessions/:id', apiLimiter, studentController.getSessionById);

// AI Video Interview Sessions
router.post('/video-sessions', apiLimiter, studentController.createVideoSession);
router.post('/video-sessions/:id/turn', aiLimiter, studentController.processVideoTurn);
router.post('/video-sessions/:id/finish', apiLimiter, studentController.finishVideoSession);
router.patch('/video-sessions/:id/share', apiLimiter, studentController.shareVideoSession);
router.get('/video-sessions', apiLimiter, studentController.getVideoSessions);
router.get('/video-sessions/:id', apiLimiter, studentController.getVideoSessionById);

// Speech & Audio Transcription (Whisper fallback)
router.post('/transcribe', uploadLimiter, uploadAudio.single('audio'), studentController.transcribeAudio);

// Progress, 7-Day Study Plan, Quick Practice Drill
router.get('/progress', apiLimiter, studentController.getProgress);
router.post('/study-plan', aiLimiter, studentController.generateStudyPlan);
router.get('/study-plan', apiLimiter, studentController.getLatestStudyPlan);
router.post('/practice', aiLimiter, studentController.quickPracticeDrill);

module.exports = router;

