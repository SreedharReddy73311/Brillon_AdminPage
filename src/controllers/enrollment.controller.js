const enrollmentService = require('../services/enrollment.service');

exports.enroll = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const enrollment = await enrollmentService.enrollUser(req.user.id, courseId);
    res.status(201).json({ success: true, data: enrollment });
  } catch (err) {
    if (err.message === 'User already enrolled in this course') {
      return res.status(400).json({ success: false, error: err.message });
    }
    next(err);
  }
};

exports.getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await enrollmentService.getUserEnrollments(req.user.id);
    res.status(200).json({ success: true, count: enrollments.length, data: enrollments });
  } catch (err) { next(err); }
};

exports.getUserEnrollmentsAdmin = async (req, res, next) => {
  try {
    const enrollments = await enrollmentService.getUserEnrollments(req.params.userId);
    res.status(200).json({ success: true, count: enrollments.length, data: enrollments });
  } catch (err) { next(err); }
};

exports.getCourseEnrollments = async (req, res, next) => {
  try {
    const enrollments = await enrollmentService.getCourseEnrollments(req.params.courseId);
    res.status(200).json({ success: true, count: enrollments.length, data: enrollments });
  } catch (err) { next(err); }
};

exports.cancelEnrollment = async (req, res, next) => {
  try {
    const enrollment = await enrollmentService.cancelEnrollment(req.params.id, req.user.id, req.user.role);
    res.status(200).json({ success: true, data: enrollment });
  } catch (err) {
    if (err.message.includes('Not authorized') || err.message.includes('not found')) {
       return res.status(err.message.includes('not found') ? 404 : 403).json({ success: false, error: err.message });
    }
    next(err);
  }
};

exports.deleteEnrollment = async (req, res, next) => {
  try {
    await enrollmentService.deleteEnrollment(req.params.id, req.user.id, req.user.role);
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    if (err.message.includes('Not authorized') || err.message.includes('not found')) {
       return res.status(err.message.includes('not found') ? 404 : 403).json({ success: false, error: err.message });
    }
    next(err);
  }
};

exports.updateProgress = async (req, res, next) => {
  try {
    const enrollment = await enrollmentService.updateProgress(req.params.id, req.user.id, req.user.role, req.body);
    res.status(200).json({ success: true, data: enrollment });
  } catch (err) { next(err); }
};
