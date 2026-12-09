const mongoose = require('mongoose');

const interviewTemplateSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    questionCount: {
      type: Number,
      default: 5,
      min: 1,
      max: 20,
    },
    durationMinutes: {
      type: Number,
      default: 30,
      min: 5,
      max: 120,
    },
    customQuestions: [
      {
        question: { type: String, required: true },
        skill: { type: String, default: 'General' },
        type: {
          type: String,
          enum: ['technical', 'behavioral', 'hr', 'situational'],
          default: 'technical',
        },
      },
    ],
    aiGenerated: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('InterviewTemplate', interviewTemplateSchema);

