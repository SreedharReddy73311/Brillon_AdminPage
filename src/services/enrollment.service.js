const Enrollment = require('../models/Enrollment');

const Course = require('../models/Course');
const Domain = require('../models/Domain');
const Category = require('../models/Category');

exports.enrollUser = async (userId, courseId) => {
  // Check if already enrolled
  const existing = await Enrollment.findOne({ userId, courseId });
  if (existing) {
    throw new Error('User already enrolled in this course');
  }

  // Fetch Hierarchy
  const course = await Course.findById(courseId);
  if (!course) throw new Error('Course not found');
  
  const domain = await Domain.findById(course.domainId);
  const category = await Category.findById(domain ? domain.categoryId : null);
  
  return await Enrollment.create({ 
    userId, 
    courseId,
    domainId: course.domainId,
    categoryId: domain ? domain.categoryId : null,
    departmentId: category ? category.departmentId : null
  });
};

exports.getUserEnrollments = async (userId) => {
  return await Enrollment.find({ userId })
    .populate('courseId')
    .populate('departmentId', 'name')
    .populate('categoryId', 'name')
    .populate('domainId', 'name');
};

exports.getCourseEnrollments = async (courseId) => {
  return await Enrollment.find({ courseId }).populate('userId', 'name email');
};

exports.cancelEnrollment = async (enrollmentId, userId, role) => {
  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) throw new Error('Enrollment not found');

  // Ensure only the owner or an admin can cancel
  if (enrollment.userId.toString() !== userId && role !== 'admin') {
    throw new Error('Not authorized to cancel this enrollment');
  }

  enrollment.status = 'cancelled';
  await enrollment.save();
  return enrollment;
};

exports.deleteEnrollment = async (enrollmentId, userId, role) => {
  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) throw new Error('Enrollment not found');

  // Ensure only the owner or an admin can delete
  if (enrollment.userId.toString() !== userId && role !== 'admin') {
    throw new Error('Not authorized to delete this enrollment');
  }

  await enrollment.deleteOne();
  return enrollment;
};

exports.updateProgress = async (enrollmentId, userId, role, data) => {
  const { status, subModuleId, moduleId } = data;
  const enrollment = await Enrollment.findById(enrollmentId);
  
  if (!enrollment) throw new Error('Enrollment not found');

  if (enrollment.userId.toString() !== userId && role !== 'admin') {
    throw new Error('Not authorized to update this enrollment');
  }

  if (data.forceComplete) {
    enrollment.progressPercentage = 100;
    enrollment.status = 'completed';
    await enrollment.save();
    return enrollment;
  }

  if (status) {
    enrollment.status = status;
  }

  // Add to unique array
  if (subModuleId && !enrollment.completedSubModules.includes(subModuleId)) {
    enrollment.completedSubModules.push(subModuleId);
  }
  if (moduleId && !enrollment.completedModules.includes(moduleId)) {
    enrollment.completedModules.push(moduleId);
    enrollment.noOfModulesCompleted = enrollment.completedModules.length;
  }

  // Calculate dynamic progress based on Option A (SubModule counts)
  const modules = await require('../models/Module').find({ courseId: enrollment.courseId });
  const moduleIds = modules.map(m => m._id);
  const totalSubModules = await require('../models/SubModule').countDocuments({ moduleId: { $in: moduleIds } });

  if (totalSubModules > 0) {
    enrollment.progressPercentage = Math.round((enrollment.completedSubModules.length / totalSubModules) * 100);
  } else {
    // If course has no submodules, fallback to old logic or 0
    enrollment.progressPercentage = 0;
  }
  
  // Auto-update status
  if (enrollment.progressPercentage === 100) {
    enrollment.status = 'completed';
  } else if (enrollment.progressPercentage > 0 && (enrollment.status === 'not started' || enrollment.status === 'active')) {
    enrollment.status = 'in progress';
  }

  await enrollment.save();
  return enrollment;
};
