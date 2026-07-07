const express = require('express');
const { register, login, unifiedLogin, getMe, changePassword } = require('../controllers/auth.controller');
const { registerValidation, loginValidation, changePasswordValidation } = require('../validations/auth.validation');
const { validateRequest } = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/register', registerValidation, validateRequest, register);
router.post('/login', loginValidation, validateRequest, login);
router.post('/unified-login', loginValidation, validateRequest, unifiedLogin);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePasswordValidation, validateRequest, changePassword);

module.exports = router;
