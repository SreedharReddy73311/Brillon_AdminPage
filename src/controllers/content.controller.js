const contentService = require('../services/content.service');

// Generic handler generator to avoid repetitive code
const createController = (serviceMethod) => async (req, res, next) => {
  try {
    const result = await serviceMethod(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
};

const getController = (serviceMethod, filterField) => async (req, res, next) => {
  try {
    let filter = {};
    if (filterField && req.query[filterField]) {
      filter[filterField] = req.query[filterField];
    }
    const results = await serviceMethod(filter);
    res.status(200).json({ success: true, count: results.length, data: results });
  } catch (err) { next(err); }
};

const getByIdController = (serviceMethod) => async (req, res, next) => {
  try {
    const result = await serviceMethod(req.params.id);
    if (!result) return res.status(404).json({ success: false, error: 'Resource not found' });
    res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
};

const updateController = (serviceMethod) => async (req, res, next) => {
  try {
    const result = await serviceMethod(req.params.id, req.body);
    if (!result) return res.status(404).json({ success: false, error: 'Resource not found' });
    res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
};

const deleteController = (serviceMethod) => async (req, res, next) => {
  try {
    const result = await serviceMethod(req.params.id);
    if (!result) return res.status(404).json({ success: false, error: 'Resource not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) { next(err); }
};

// Course Controllers
exports.createCourse = async (req, res, next) => {
  try {
    const result = await contentService.createCourse(req.body);
    
    // Asynchronously broadcast email to all users
    const { sendNewCourseEmailNotification } = require('../services/emailService');
    sendNewCourseEmailNotification(result).catch(err => 
      console.error('Failed to send course release email:', err.message)
    );

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};
exports.getCourses = getController(contentService.getCourses, 'domainId');
exports.getCourse = getByIdController(contentService.getCourseById);
exports.updateCourse = updateController(contentService.updateCourse);
exports.deleteCourse = deleteController(contentService.deleteCourse);

// Module Controllers
exports.createModule = createController(contentService.createModule);
exports.getModules = getController(contentService.getModules, 'courseId');
exports.getModule = getByIdController(contentService.getModuleById);
exports.updateModule = updateController(contentService.updateModule);
exports.deleteModule = deleteController(contentService.deleteModule);

// SubModule Controllers
exports.createSubModule = createController(contentService.createSubModule);
exports.getSubModules = getController(contentService.getSubModules, 'moduleId');
exports.getSubModule = getByIdController(contentService.getSubModuleById);
exports.updateSubModule = updateController(contentService.updateSubModule);
exports.deleteSubModule = deleteController(contentService.deleteSubModule);

// Video Controllers
exports.createVideo = createController(contentService.createVideo);
exports.getVideos = getController(contentService.getVideos, 'subModuleId');
exports.getVideo = getByIdController(contentService.getVideoById);
exports.updateVideo = updateController(contentService.updateVideo);
exports.deleteVideo = deleteController(contentService.deleteVideo);

// Assignment Controllers
exports.createAssignment = createController(contentService.createAssignment);
exports.getAssignments = getController(contentService.getAssignments, 'moduleId');
exports.getAssignment = getByIdController(contentService.getAssignmentById);
exports.updateAssignment = updateController(contentService.updateAssignment);
exports.deleteAssignment = deleteController(contentService.deleteAssignment);

// FinalAssignment Controllers
exports.createFinalAssignment = createController(contentService.createFinalAssignment);
exports.getFinalAssignments = getController(contentService.getFinalAssignments, 'courseId');
exports.getFinalAssignment = getByIdController(contentService.getFinalAssignmentById);
exports.updateFinalAssignment = updateController(contentService.updateFinalAssignment);
exports.deleteFinalAssignment = deleteController(contentService.deleteFinalAssignment);
