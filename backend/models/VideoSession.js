const mongoose = require('mongoose');

const turnSchema = new mongoose.Schema({
  question: { type: String, required: true },
  transcript: { type: String, default: '' },
  score: { type: Number, min: 0, max: 10, default: 0 },
  feedback: { type: String, default: '' },
  wpm: { type: Number, default: 0 },
  fillerCount: { type: Number, default: 0 },
  eyeContactPct: { type: Number, default: 0 },
  durationSec: { type: Number, default: 0 },
});

const videoSessionSchema = new mongoose.Schema(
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
    domain: {
      type: String,
      default: 'Web Development',
    },
    resumeSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    turns: [turnSchema],
    overallScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    deliveryScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    report: {
      summary: { type: String, default: '' },
      strengths: { type: [String], default: [] },
      improvements: { type: [String], default: [] },
      tips: { type: [String], default: [] },
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed'],
      default: 'in-progress',
      index: true,
    },
    recordingConsent: {
      type: Boolean,
      default: false,
    },
    sharedWithCompany: {
      type: Boolean,
      default: false,
      index: true,
    },
    recordingFileId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

videoSessionSchema.index({ studentId: 1, createdAt: -1 });

module.exports = mongoose.model('VideoSession', videoSessionSchema);

