const express = require('express');
const { generateAndSaveCourse } = require('../controllers/ai.controller');
const { protect, authorize, restrictAdminWrite } = require('../middleware/auth.middleware');

const router = express.Router();

// Route to generate and save course via AI
// Requires Admin privileges
router.post('/generate-course', protect, authorize('admin'), restrictAdminWrite, generateAndSaveCourse);

module.exports = router;
