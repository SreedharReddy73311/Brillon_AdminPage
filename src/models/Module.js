const mongoose = require('mongoose');

const ModuleSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Course',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a module name'],
    trim: true,
    maxlength: [100, 'Name can not be more than 100 characters']
  },
  order: {
    type: Number,
    required: [true, 'Please add a module order']
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Cascade delete submodules and assignments when a module is deleted
ModuleSchema.pre('remove', async function(next) {
  await this.model('SubModule').deleteMany({ moduleId: this._id });
  await this.model('Assignment').deleteMany({ moduleId: this._id });
  next();
});

// Reverse populate with virtuals
ModuleSchema.virtual('subModules', {
  ref: 'SubModule',
  localField: '_id',
  foreignField: 'moduleId',
  justOne: false
});

ModuleSchema.virtual('assignments', {
  ref: 'Assignment',
  localField: '_id',
  foreignField: 'moduleId',
  justOne: false
});

module.exports = mongoose.model('Module', ModuleSchema);
