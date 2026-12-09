const Course = require('../models/Course');
const ContactMessage = require('../models/ContactMessage');
const InterviewTemplate = require('../models/InterviewTemplate');
const CompanyProfile = require('../models/CompanyProfile');
const { validationResult } = require('express-validator');

// GET /api/public/courses?category=&q=
const getCourses = async (req, res, next) => {
  try {
    const { category, q } = req.query;
    const filter = { isActive: true };

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (q) {
      filter.$or = [
        { title: { $regex: q.trim(), $options: 'i' } },
        { description: { $regex: q.trim(), $options: 'i' } },
        { skills: { $in: [new RegExp(q.trim(), 'i')] } },
      ];
    }

    const courses = await Course.find(filter).sort({ order: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/public/courses/:slug
const getCourseBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const course = await Course.findOne({ slug: slug.toLowerCase(), isActive: true });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    // Also fetch interview templates tied to this course if any
    const relatedTemplates = await InterviewTemplate.find({ courseId: course._id, isActive: true })
      .populate('companyId', 'name email');

    res.status(200).json({
      success: true,
      data: {
        ...course.toObject(),
        relatedTemplates,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/public/contact
const submitContactMessage = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const { name, email, message } = req.body;

    const savedMessage = await ContactMessage.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      message: message.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Our team has received your message and will respond shortly.',
      data: savedMessage,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/public/featured
const getFeaturedHighlights = async (req, res, next) => {
  try {
    const courses = await Course.find({ isActive: true }).sort({ order: 1 }).limit(6);
    const companies = await CompanyProfile.find().limit(6);

    res.status(200).json({
      success: true,
      data: {
        courses,
        companies,
        sampleEvaluation: {
          question: 'How do you prevent cache stampedes in distributed microservices?',
          skill: 'System Architecture',
          score: 8.5,
          strengths: ['Mentioned probabilistic early expiration', 'Addressed distributed mutex locking'],
          tip: 'Quantify throughput impact with Redis cluster benchmarks',
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getCourseBySlug,
  submitContactMessage,
  getFeaturedHighlights,
};

