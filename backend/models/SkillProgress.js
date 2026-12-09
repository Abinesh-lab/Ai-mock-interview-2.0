const mongoose = require('mongoose');

const skillProgressSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skill: {
      type: String,
      required: true,
      trim: true,
    },
    avgScore: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
      default: 0,
    },
    attempts: {
      type: Number,
      default: 1,
    },
    lastScore: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
      default: 0,
    },
    weaknessLevel: {
      type: String,
      enum: ['weak', 'moderate', 'strong'],
      required: true,
      default: 'moderate',
    },
    history: [
      {
        score: { type: Number, required: true },
        date: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

skillProgressSchema.index({ studentId: 1, skill: 1 }, { unique: true });

module.exports = mongoose.model('SkillProgress', skillProgressSchema);

