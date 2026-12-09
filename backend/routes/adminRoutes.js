const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

// All admin routes require authentication and admin role
router.use(authenticate, authorize('admin'));

// Stats & Analytics
router.get('/stats', apiLimiter, adminController.getStats);

// User Management
router.get('/users', apiLimiter, adminController.getUsers);
router.patch('/users/:id/status', apiLimiter, adminController.updateUserStatus);

// Course Management CRUD
router.get('/courses', apiLimiter, adminController.getCourses);
router.post('/courses', apiLimiter, adminController.createCourse);
router.put('/courses/:id', apiLimiter, adminController.updateCourse);
router.delete('/courses/:id', apiLimiter, adminController.deleteCourse);

// Question Bank CRUD
router.get('/questions', apiLimiter, adminController.getQuestions);
router.post('/questions', apiLimiter, adminController.createQuestion);
router.put('/questions/:id', apiLimiter, adminController.updateQuestion);
router.delete('/questions/:id', apiLimiter, adminController.deleteQuestion);

// Sessions & Messages
router.get('/sessions', apiLimiter, adminController.getSessions);
router.get('/messages', apiLimiter, adminController.getMessages);
router.delete('/messages/:id', apiLimiter, adminController.deleteMessage);

module.exports = router;

