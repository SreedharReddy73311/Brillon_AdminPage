const express = require('express');
const {
  createCourse, getCourses, getCourse, updateCourse, deleteCourse,
  createModule, getModules, getModule, updateModule, deleteModule,
  createSubModule, getSubModules, getSubModule, updateSubModule, deleteSubModule,
  createVideo, getVideos, getVideo, updateVideo, deleteVideo,
  createAssignment, getAssignments, getAssignment, updateAssignment, deleteAssignment,
  createFinalAssignment, getFinalAssignments, getFinalAssignment, updateFinalAssignment, deleteFinalAssignment
} = require('../controllers/content.controller');

const {
  courseValidation, moduleValidation, subModuleValidation,
  videoValidation, assignmentValidation, finalAssignmentValidation
} = require('../validations/content.validation');

const { validateRequest } = require('../middleware/validate.middleware');
const { protect, authorize, restrictAdminWrite } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect); // Ensure user is logged in
router.use(restrictAdminWrite);

// --- Course Routes ---
router.route('/courses')
  .get(getCourses)
  .post(authorize('admin'), courseValidation, validateRequest, createCourse);
router.route('/courses/:id')
  .get(getCourse)
  .put(authorize('admin'), updateCourse)
  .delete(authorize('admin'), deleteCourse);

// --- Module Routes ---
router.route('/modules')
  .get(getModules)
  .post(authorize('admin'), moduleValidation, validateRequest, createModule);
router.route('/modules/:id')
  .get(getModule)
  .put(authorize('admin'), updateModule)
  .delete(authorize('admin'), deleteModule);

// --- SubModule Routes ---
router.route('/sub-modules')
  .get(getSubModules)
  .post(authorize('admin'), subModuleValidation, validateRequest, createSubModule);
router.route('/sub-modules/:id')
  .get(getSubModule)
  .put(authorize('admin'), updateSubModule)
  .delete(authorize('admin'), deleteSubModule);

// --- Video Routes ---
router.route('/videos')
  .get(getVideos)
  .post(authorize('admin'), videoValidation, validateRequest, createVideo);
router.route('/videos/:id')
  .get(getVideo)
  .put(authorize('admin'), updateVideo)
  .delete(authorize('admin'), deleteVideo);

// --- Assignment Routes ---
router.route('/assignments')
  .get(getAssignments)
  .post(authorize('admin'), assignmentValidation, validateRequest, createAssignment);
router.route('/assignments/:id')
  .get(getAssignment)
  .put(authorize('admin'), updateAssignment)
  .delete(authorize('admin'), deleteAssignment);

// --- Final Assignment Routes ---
router.route('/final-assignments')
  .get(getFinalAssignments)
  .post(authorize('admin'), finalAssignmentValidation, validateRequest, createFinalAssignment);
router.route('/final-assignments/:id')
  .get(getFinalAssignment)
  .put(authorize('admin'), updateFinalAssignment)
  .delete(authorize('admin'), deleteFinalAssignment);

module.exports = router;
