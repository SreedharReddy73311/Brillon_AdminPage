const certificateService = require('../services/certificate.service');

exports.generate = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const certificate = await certificateService.generateCertificate(req.user.id, courseId);
    res.status(201).json({ success: true, data: certificate });
  } catch (err) {
    if (err.message === 'Certificate already generated for this course') {
      return res.status(400).json({ success: false, error: err.message });
    }
    next(err);
  }
};

exports.getMyCertificates = async (req, res, next) => {
  try {
    const certificates = await certificateService.getUserCertificates(req.user.id);
    res.status(200).json({ success: true, count: certificates.length, data: certificates });
  } catch (err) { next(err); }
};

exports.downloadCertificate = async (req, res, next) => {
  try {
    const certificate = await certificateService.getCertificateById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }
    // In a real app, this might generate a PDF or redirect to an S3 URL
    res.status(200).json({ success: true, url: certificate.certificateUrl });
  } catch (err) { next(err); }
};
