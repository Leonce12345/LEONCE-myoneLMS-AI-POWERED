const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  
  enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Staff' }],

  videoUrl: { type: String }, 
  documentUrl: { type: String },
  textContent: { type: String, default: '' }, // <-- NEW FIELD ADDED
  status: { type: String, default: 'Published' }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);