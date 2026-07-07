const { body } = require('express-validator');

exports.generateValidation = [
  body('courseId', 'Course ID is required').not().isEmpty()
];
