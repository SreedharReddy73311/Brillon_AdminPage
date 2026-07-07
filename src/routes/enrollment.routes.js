const express = require('express');
const { enroll, getMyEnrollments, getUserEnrollmentsAdmin, getCourseEnrollments, cancelEnrollment, deleteEnrollment, updateProgress } = require('../controllers/enrollment.controller');
const { enrollValidation } = require('../validations/enrollment.validation');
const { validateRequest } = require('../middleware/validate.middleware');
const { protect, authorize, restrictAdminWrite } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect); // Ensure user is logged in
router.use(restrictAdminWrite);

router.post('/', enrollValidation, validateRequest, enroll);
router.get('/me', getMyEnrollments);
router.get('/user/:userId', authorize('admin'), getUserEnrollmentsAdmin);
router.get('/course/:courseId', authorize('admin'), getCourseEnrollments); // Admin only can see all users in a course
router.put('/:id/cancel', cancelEnrollment); // Cancel handles its own ownership vs admin checks
router.delete('/:id', deleteEnrollment); // Permanently delete an enrollment
router.put('/:id/progress', updateProgress);

module.exports = router;
