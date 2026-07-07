const { body } = require('express-validator');

exports.courseValidation = [
  body('domainId', 'Domain ID is required').not().isEmpty(),
  body('name', 'Name is required').not().isEmpty(),
  body('description', 'Description is required').not().isEmpty(),
  body('duration', 'Duration is required').not().isEmpty(),
  body('instructor', 'Instructor is required').not().isEmpty()
];

exports.moduleValidation = [
  body('courseId', 'Course ID is required').not().isEmpty(),
  body('name', 'Name is required').not().isEmpty(),
  body('order', 'Order is required and should be a number').isNumeric()
];

exports.subModuleValidation = [
  body('moduleId', 'Module ID is required').not().isEmpty(),
  body('name', 'Name is required').not().isEmpty(),
  body('order', 'Order is required and should be a number').isNumeric()
];

exports.videoValidation = [
  body('subModuleId', 'SubModule ID is required').not().isEmpty(),
  body('title', 'Title is required').not().isEmpty(),
  body('videoUrl', 'Video URL is required').not().isEmpty(),
  body('duration', 'Duration is required').not().isEmpty()
];

exports.assignmentValidation = [
  body('moduleId', 'Module ID is required').not().isEmpty(),
  body('title', 'Title is required').not().isEmpty(),
  body('description', 'Description is required').not().isEmpty(),
  body('maxMarks', 'Max Marks is required and should be a number').isNumeric()
];

exports.finalAssignmentValidation = [
  body('courseId', 'Course ID is required').not().isEmpty(),
  body('title', 'Title is required').not().isEmpty(),
  body('description', 'Description is required').not().isEmpty(),
  body('maxMarks', 'Max Marks is required and should be a number').isNumeric()
];
