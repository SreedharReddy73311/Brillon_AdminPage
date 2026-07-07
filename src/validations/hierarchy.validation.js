const { body } = require('express-validator');

exports.departmentValidation = [
  body('name', 'Name is required').not().isEmpty()
];

exports.categoryValidation = [
  body('departmentId', 'Department ID is required').not().isEmpty(),
  body('name', 'Name is required').not().isEmpty()
];

exports.domainValidation = [
  body('categoryId', 'Category ID is required').not().isEmpty(),
  body('name', 'Name is required').not().isEmpty()
];

// END
