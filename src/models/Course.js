const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  domainId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Domain',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a course name'],
    trim: true,
    maxlength: [100, 'Name can not be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description can not be more than 1000 characters']
  },
  duration: {
    type: String,
    required: [true, 'Please add a duration (e.g., 4 Weeks)']
  },
  instructor: {
    type: String,
    required: [true, 'Please add an instructor name']
  },
  totalModules: {
    type: Number,
    default: 10
  },
  thumbnail: {
    type: String,
    default: 'no-photo.jpg'
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Cascade delete modules, final assignments, enrollments when a course is deleted
CourseSchema.pre('deleteOne', { document: true, query: false }, async function() {
  const modules = await this.model('Module').find({ courseId: this._id });
  const moduleIds = modules.map(m => m._id);

  const subModules = await this.model('SubModule').find({ moduleId: { $in: moduleIds } });
  const subModuleIds = subModules.map(sm => sm._id);

  // Deep cascade delete children
  await this.model('Video').deleteMany({ subModuleId: { $in: subModuleIds } });
  await this.model('Assignment').deleteMany({ moduleId: { $in: moduleIds } });
  await this.model('SubModule').deleteMany({ moduleId: { $in: moduleIds } });
  await this.model('Module').deleteMany({ courseId: this._id });
  
  // Delete other course-level associations
  await this.model('FinalAssignment').deleteMany({ courseId: this._id });
  await this.model('Enrollment').deleteMany({ courseId: this._id });
  await this.model('Certificate').deleteMany({ courseId: this._id });
});

// Reverse populate with virtuals
CourseSchema.virtual('modules', {
  ref: 'Module',
  localField: '_id',
  foreignField: 'courseId',
  justOne: false
});

module.exports = mongoose.model('Course', CourseSchema);
