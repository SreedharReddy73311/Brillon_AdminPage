const { body } = require('express-validator');

exports.enrollValidation = [
  body('courseId', 'Course ID is required').not().isEmpty()
];
