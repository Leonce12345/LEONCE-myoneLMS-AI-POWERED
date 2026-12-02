const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { getLabs, createLab } = require('../controllers/labController');

router.get('/', protect, getLabs);
router.post('/', protect, authorize('admin', 'instructor'), createLab);

module.exports = router;