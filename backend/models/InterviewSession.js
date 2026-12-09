const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  question: { type: String, required: true },
  skill: { type: String, default: 'General' },
  answer: { type: String, default: '' },
  score: { type: Number, min: 0, max: 10, default: 0 },
  strengths: { type: [String], default: [] },
  weaknesses: { type: [String], default: [] },
  betterAnswer: { type: String, default: '' },
  tip: { type: String, default: '' },
  followUp: { type: String, default: '' },
  timeTakenSec: { type: Number, default: 0 },
});

const interviewSessionSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewTemplate',
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed'],
      default: 'in-progress',
      index: true,
    },
    answers: [answerSchema],
    overallScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    overallFeedback: {
      summary: { type: String, default: '' },
      topStrengths: { type: [String], default: [] },
      topWeaknesses: { type: [String], default: [] },
      nextSteps: { type: [String], default: [] },
    },
    shortlistStatus: {
      type: String,
      enum: ['none', 'shortlisted', 'rejected'],
      default: 'none',
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

interviewSessionSchema.index({ studentId: 1, createdAt: -1 });

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);

