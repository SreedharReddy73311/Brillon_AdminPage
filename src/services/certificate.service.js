const Certificate = require('../models/Certificate');
const crypto = require('crypto');

exports.generateCertificate = async (userId, courseId) => {
  // Check if already generated
  const existing = await Certificate.findOne({ userId, courseId });
  if (existing) {
    throw new Error('Certificate already generated for this course');
  }

  const certificateNumber = `CERT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const certificateUrl = `https://mock-certificate-domain.com/${certificateNumber}.pdf`;

  return await Certificate.create({
    userId,
    courseId,
    certificateNumber,
    certificateUrl
  });
};

exports.getUserCertificates = async (userId) => {
  return await Certificate.find({ userId }).populate('courseId');
};

exports.getCertificateById = async (id) => {
  return await Certificate.findById(id).populate('courseId').populate('userId', 'name email');
};
