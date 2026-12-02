const mongoose = require('mongoose');

const labSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, default: '🧪' }, // Emoji icon
  status: { type: String, enum: ['Available', 'Locked'], default: 'Available' },
  labUrl: { type: String, required: true }, // The external link (e.g., Jupyter, Replit)
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' } // Optional: link to specific course
}, { timestamps: true });

module.exports = mongoose.model('Lab', labSchema);