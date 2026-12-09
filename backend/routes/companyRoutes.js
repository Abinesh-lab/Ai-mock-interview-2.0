const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { authenticate, authorize } = require('../middleware/auth');
const { apiLimiter, aiLimiter } = require('../middleware/rateLimiter');

// All company routes require authentication and company role
router.use(authenticate, authorize('company'));

// Profile
router.get('/profile', apiLimiter, companyController.getProfile);
router.put('/profile', apiLimiter, companyController.updateProfile);

// Dashboard
router.get('/dashboard', apiLimiter, companyController.getDashboard);

// Templates CRUD & AI Generation
router.get('/templates', apiLimiter, companyController.getTemplates);
router.post('/templates', apiLimiter, companyController.createTemplate);
router.put('/templates/:id', apiLimiter, companyController.updateTemplate);
router.delete('/templates/:id', apiLimiter, companyController.deleteTemplate);
router.post('/templates/generate-questions', aiLimiter, companyController.generateAiQuestions);

// Candidate Results & Shortlisting
router.get('/results', apiLimiter, companyController.getResults);
router.get('/results/:sessionId', apiLimiter, companyController.getCandidateResultDetail);
router.patch('/results/:sessionId/shortlist', apiLimiter, companyController.updateShortlistStatus);

// Shared Video Reports (strictly gated by student share permission)
router.get('/video-reports/:id', apiLimiter, companyController.getSharedVideoReport);

module.exports = router;

