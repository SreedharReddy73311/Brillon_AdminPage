const Course = require('../models/Course');
const Module = require('../models/Module');
const SubModule = require('../models/SubModule');
const Video = require('../models/Video');
const Assignment = require('../models/Assignment');
const FinalAssignment = require('../models/FinalAssignment');

// --- Course Services ---
exports.createCourse = async (data) => await Course.create(data);
exports.getCourses = async (filter = {}) => await Course.find(filter).populate('modules').populate({
  path: 'domainId',
  populate: { path: 'categoryId' }
});
exports.getCourseById = async (id) => await Course.findById(id).populate({
  path: 'modules',
  populate: [
    { 
      path: 'subModules',
      populate: { path: 'videos' }
    },
    { path: 'assignments' }
  ]
});
exports.updateCourse = async (id, data) => await Course.findByIdAndUpdate(id, data, { new: true, runValidators: true });
exports.deleteCourse = async (id) => {
  const course = await Course.findById(id);
  if (course) await course.deleteOne();
  return course;
};

// --- Module Services ---
exports.createModule = async (data) => await Module.create(data);
exports.getModules = async (filter = {}) => await Module.find(filter).populate('subModules assignments');
exports.getModuleById = async (id) => await Module.findById(id).populate('subModules assignments');
exports.updateModule = async (id, data) => await Module.findByIdAndUpdate(id, data, { new: true, runValidators: true });
exports.deleteModule = async (id) => {
  const mod = await Module.findById(id);
  if (mod) await mod.deleteOne();
  return mod;
};

// --- SubModule Services ---
exports.createSubModule = async (data) => await SubModule.create(data);
exports.getSubModules = async (filter = {}) => await SubModule.find(filter).populate('videos');
exports.getSubModuleById = async (id) => await SubModule.findById(id).populate('videos');
exports.updateSubModule = async (id, data) => await SubModule.findByIdAndUpdate(id, data, { new: true, runValidators: true });
exports.deleteSubModule = async (id) => {
  const subMod = await SubModule.findById(id);
  if (subMod) await subMod.deleteOne();
  return subMod;
};

// --- Video Services ---
exports.createVideo = async (data) => await Video.create(data);
exports.getVideos = async (filter = {}) => await Video.find(filter);
exports.getVideoById = async (id) => await Video.findById(id);
exports.updateVideo = async (id, data) => await Video.findByIdAndUpdate(id, data, { new: true, runValidators: true });
exports.deleteVideo = async (id) => {
  const video = await Video.findById(id);
  if (video) await video.deleteOne();
  return video;
};

// --- Assignment Services ---
exports.createAssignment = async (data) => await Assignment.create(data);
exports.getAssignments = async (filter = {}) => await Assignment.find(filter);
exports.getAssignmentById = async (id) => await Assignment.findById(id);
exports.updateAssignment = async (id, data) => await Assignment.findByIdAndUpdate(id, data, { new: true, runValidators: true });
exports.deleteAssignment = async (id) => {
  const assignment = await Assignment.findById(id);
  if (assignment) await assignment.deleteOne();
  return assignment;
};

// --- Final Assignment Services ---
exports.createFinalAssignment = async (data) => await FinalAssignment.create(data);
exports.getFinalAssignments = async (filter = {}) => await FinalAssignment.find(filter);
exports.getFinalAssignmentById = async (id) => await FinalAssignment.findById(id);
exports.updateFinalAssignment = async (id, data) => await FinalAssignment.findByIdAndUpdate(id, data, { new: true, runValidators: true });
exports.deleteFinalAssignment = async (id) => {
  const fAssignment = await FinalAssignment.findById(id);
  if (fAssignment) await fAssignment.deleteOne();
  return fAssignment;
};
