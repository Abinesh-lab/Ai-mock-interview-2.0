const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const publicController = require('../controllers/publicController');
const { contactLimiter, apiLimiter } = require('../middleware/rateLimiter');

const contactValidation = [
  body('name').trim().notEmpty().withMessage('Your name is required.'),
  body('email').isEmail().normalizeEmail().withMessage('A valid email address is required.'),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be between 10 and 2000 characters long.'),
];

router.get('/courses', apiLimiter, publicController.getCourses);
router.get('/courses/:slug', apiLimiter, publicController.getCourseBySlug);
router.get('/featured', apiLimiter, publicController.getFeaturedHighlights);
router.post('/contact', contactLimiter, contactValidation, publicController.submitContactMessage);

module.exports = router;

