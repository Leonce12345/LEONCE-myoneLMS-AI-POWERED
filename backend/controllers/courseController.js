const Course = require('../models/Course');
const CourseChunk = require('../models/CourseChunk');
const AcademicRecord = require('../models/AcademicRecord');
const fs = require('fs');
const pdf = require('pdf-parse');
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:5173",
    "X-Title": "LearnHub LMS",
  },
});

const chunkText = (text, maxChunkSize = 1000) => {
  const sentences = text.split(/(?<=[.?!])\s+/);
  const chunks = [];
  let currentChunk = '';
  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxChunkSize) {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = sentence + ' ';
    } else {
      currentChunk += sentence + ' ';
    }
  }
  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks;
};

// Background PDF vectorization helper (runs after HTTP response, batched embeddings)
const processPdfForAI = async (courseId, documentFile, courseTitle) => {
  try {
    console.log(`[AI] Processing PDF in background for course: ${courseTitle}`);

    const dataBuffer = await fs.promises.readFile(documentFile);
    const pdfData = await pdf(dataBuffer);
    const fullText = pdfData.text || '';
    const chunks = chunkText(fullText).filter(c => c && c.trim());

    if (chunks.length === 0) {
      console.log(`[AI] No text chunks found in PDF for course: ${courseTitle}`);
      return;
    }

    const BATCH_SIZE = 10;

    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);

      const embeddingResponse = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: batch,
      });

      const docs = batch.map((chunk, idx) => ({
        courseId: courseId.toString(),
        text: chunk,
        embedding: embeddingResponse.data[idx].embedding,
      }));

      await CourseChunk.insertMany(docs);
      console.log(`[AI] Vectorized batch ${Math.floor(i / BATCH_SIZE) + 1} (${docs.length} chunks) for course: ${courseTitle}`);
    }

    console.log(`[AI] Successfully vectorized ${chunks.length} chunks for course: ${courseTitle}`);
  } catch (error) {
    console.error(`[AI] Background PDF processing failed for course "${courseTitle}":`, error.message || error);
  }
};

const createCourse = async (req, res) => {
  try {
    const videoFile = req.files && req.files.video ? req.files.video[0].path : null;
    const documentFile = req.files && req.files.document ? req.files.document[0].path : null;

    const newCourse = new Course({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      price: req.body.price,
      instructorId: req.body.instructorId,
      videoUrl: videoFile,
      documentUrl: documentFile,
      textContent: req.body.textContent || ''
    });

    await newCourse.save();

    res.status(201).json({ message: 'Course created successfully', course: newCourse });

    if (documentFile) {
      processPdfForAI(newCourse._id, documentFile, newCourse.title);
    }
  } catch (error) { 
    console.error("Error creating course:", error);
    res.status(500).json({ message: 'Server error' }); 
  }
};

const getInstructorCourses = async (req, res) => {
  try {
    const courses = await Course.find({ instructorId: req.params.instructorId }).sort({ createdAt: -1 });
    res.status(200).json(courses);
  } catch (error) { res.status(500).json({ message: 'Server error' }); }
};

const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: 'Published' }).populate('instructorId', 'name').sort({ createdAt: -1 });
    res.status(200).json(courses);
  } catch (error) { res.status(500).json({ message: 'Server error' }); }
};

const enrollInCourse = async (req, res) => {
  try {
    const { studentId } = req.body;
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (course.enrolledStudents.includes(studentId)) return res.status(400).json({ message: 'Already enrolled' });
    course.enrolledStudents.push(studentId);
    await course.save();
    res.status(200).json({ message: 'Enrolled successfully', course });
  } catch (error) { res.status(500).json({ message: 'Server error' }); }
};

const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId)
      .populate('instructorId', 'name')
      .populate('enrolledStudents', 'name email');
      
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.status(200).json(course);
  } catch (error) { res.status(500).json({ message: 'Server error' }); }
};

const getInstructorCourseDetail = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId)
      .populate('instructorId', 'name')
      .populate('enrolledStudents', 'name email'); 
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.status(200).json(course);
  } catch (error) { res.status(500).json({ message: 'Server error' }); }
};

// ===== NEW: Update Course and Manage Files =====
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (req.body.title) course.title = req.body.title;
    if (req.body.description) course.description = req.body.description;
    if (req.body.category) course.category = req.body.category;
    if (req.body.price) course.price = req.body.price;
    if (req.body.textContent !== undefined) course.textContent = req.body.textContent;

    if (req.body.removeVideo === 'true' && course.videoUrl) {
      if (fs.existsSync(course.videoUrl)) fs.unlinkSync(course.videoUrl);
      course.videoUrl = null;
    }
    if (req.body.removeDocument === 'true' && course.documentUrl) {
      if (fs.existsSync(course.documentUrl)) fs.unlinkSync(course.documentUrl);
      await CourseChunk.deleteMany({ courseId: course._id.toString() });
      course.documentUrl = null;
    }

    let newDocumentForAI = null;

    if (req.files) {
      if (req.files.video) {
        if (course.videoUrl && fs.existsSync(course.videoUrl)) fs.unlinkSync(course.videoUrl);
        course.videoUrl = req.files.video[0].path;
      }
      if (req.files.document) {
        if (course.documentUrl && fs.existsSync(course.documentUrl)) fs.unlinkSync(course.documentUrl);
        await CourseChunk.deleteMany({ courseId: course._id.toString() });
        
        course.documentUrl = req.files.document[0].path;
        newDocumentForAI = course.documentUrl;
      }
    }

    await course.save();
    res.status(200).json({ message: 'Course updated successfully', course });

    if (newDocumentForAI) {
      processPdfForAI(course._id, newDocumentForAI, course.title);
    }
  } catch (error) {
    console.error("Error updating course:", error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ===== NEW: Delete Course (Instructor/Admin only) =====
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const userId = req.user._id ? req.user._id.toString() : req.user.id;
    const isOwner = course.instructorId && course.instructorId.toString() === userId;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this course' });
    }

    // Delete uploaded course files from disk (if present)
    if (course.videoUrl && fs.existsSync(course.videoUrl)) {
      try { fs.unlinkSync(course.videoUrl); } catch (e) { console.warn('Could not delete video file:', e.message); }
    }
    if (course.documentUrl && fs.existsSync(course.documentUrl)) {
      try { fs.unlinkSync(course.documentUrl); } catch (e) { console.warn('Could not delete document file:', e.message); }
    }

    // Delete AI vector chunks for this course
    await CourseChunk.deleteMany({ courseId: course._id.toString() });

    // Delete academic records tied to this course (attendance, assignments, results)
    await AcademicRecord.deleteMany({ courseId: course._id });

    // Delete the course itself
    await Course.findByIdAndDelete(req.params.courseId);

    res.status(200).json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error("Error deleting course:", error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createCourse,
  getInstructorCourses,
  getAllCourses,
  enrollInCourse,
  getCourseById,
  getInstructorCourseDetail,
  updateCourse,
  deleteCourse
};