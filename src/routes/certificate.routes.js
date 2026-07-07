const express = require('express');
const { generate, getMyCertificates, downloadCertificate } = require('../controllers/certificate.controller');
const { generateValidation } = require('../validations/certificate.validation');
const { validateRequest } = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect); // Ensure user is logged in

router.post('/generate', generateValidation, validateRequest, generate);
router.get('/me', getMyCertificates);
router.get('/:id/download', downloadCertificate);

module.exports = router;
