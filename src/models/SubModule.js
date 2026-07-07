const mongoose = require('mongoose');

const SubModuleSchema = new mongoose.Schema({
  moduleId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Module',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a submodule name'],
    trim: true,
    maxlength: [100, 'Name can not be more than 100 characters']
  },
  order: {
    type: Number,
    required: [true, 'Please add a submodule order']
  },
  content: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Cascade delete videos when a submodule is deleted
SubModuleSchema.pre('remove', async function(next) {
  await this.model('Video').deleteMany({ subModuleId: this._id });
  next();
});

// Reverse populate with virtuals
SubModuleSchema.virtual('videos', {
  ref: 'Video',
  localField: '_id',
  foreignField: 'subModuleId',
  justOne: false
});

module.exports = mongoose.model('SubModule', SubModuleSchema);
