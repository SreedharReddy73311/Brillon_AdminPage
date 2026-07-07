const mongoose = require('mongoose');

const EnrollmentSchema = new mongoose.Schema({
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
  departmentId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Department'
  },
  categoryId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Category'
  },
  domainId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Domain'
  },
  noOfModulesCompleted: {
    type: Number,
    default: 0
  },
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['not started', 'in progress', 'active', 'review', 'completed', 'cancelled'],
    default: 'not started'
  },
  completedModules: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Module'
  }],
  completedSubModules: [{
    type: mongoose.Schema.ObjectId,
    ref: 'SubModule'
  }],
  progressPercentage: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Prevent duplicate enrollments
EnrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', EnrollmentSchema);
