const Lab = require('../models/Lab');

// Get all labs
exports.getLabs = async (req, res) => {
  try {
    const labs = await Lab.find().sort({ createdAt: -1 });
    res.status(200).json(labs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch labs' });
  }
};

// Create a new lab (Admin/Instructor only)
exports.createLab = async (req, res) => {
  try {
    const { title, description, icon, status, labUrl, courseId } = req.body;
    
    const newLab = new Lab({
      title, description, icon, status, labUrl, courseId
    });
    
    await newLab.save();
    res.status(201).json({ message: 'Lab created successfully', lab: newLab });
  } catch (error) {
    console.error("Error creating lab:", error);
    res.status(500).json({ error: 'Failed to create lab' });
  }
};