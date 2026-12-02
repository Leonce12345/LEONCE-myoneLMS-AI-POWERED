const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  platformName: { type: String, default: 'LearnHub LMS' },
  supportEmail: { type: String, default: 'support@learnhub.com' },
  maintenanceMode: { type: String, default: 'Disabled' }
}, { timestamps: true });

module.exports = mongoose.model('Setting', settingSchema);