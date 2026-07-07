const { body } = require('express-validator');

exports.registerValidation = [
  body('name', 'Name is required').not().isEmpty(),
  body('email', 'Please include a valid email').isEmail(),
  body('registerNumber', 'Register number is required').not().isEmpty()
];

exports.loginValidation = [
  body('email', 'Please include a valid email').isEmail(),
  body('password', 'Password is required').exists()
];

exports.changePasswordValidation = [
  body('currentPassword', 'Current password is required').exists(),
  body('newPassword', 'Please enter a new password with 6 or more characters').isLength({ min: 6 })
];
