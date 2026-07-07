const mongoose = require('mongoose');

const CertificateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Course',
    required: true
  },
  certificateNumber: {
    type: String,
    required: [true, 'Please add a certificate number'],
    unique: true
  },
  issuedDate: {
    type: Date,
    default: Date.now
  },
  certificateUrl: {
    type: String,
    required: [true, 'Please add a certificate URL']
  }
}, {
  timestamps: true
});

// One certificate per user per course
CertificateSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('Certificate', CertificateSchema);
