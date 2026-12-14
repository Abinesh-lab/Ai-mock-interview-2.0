const mongoose = require('mongoose');

const systemSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'global',
    },
    platformName: {
      type: String,
      default: 'MockPrep AI',
    },
    allowStudentSignup: {
      type: Boolean,
      default: true,
    },
    allowTeacherSignup: {
      type: Boolean,
      default: true,
    },
    otpExpiryMinutes: {
      type: Number,
      default: 5,
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    defaultAiProvider: {
      type: String,
      enum: ['ollama', 'gemini', 'groq'],
      default: 'ollama',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SystemSetting', systemSettingSchema);
