const mongoose = require('mongoose');

const DepartmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a department name (e.g., Technical, Non Technical)'],
    unique: true,
    trim: true,
    maxlength: [50, 'Name can not be more than 50 characters']
  },
  description: {
    type: String,
    default: '',
    maxlength: [500, 'Description can not be more than 500 characters']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Cascade delete categories when a department is deleted
DepartmentSchema.pre('remove', async function(next) {
  await this.model('Category').deleteMany({ departmentId: this._id });
  next();
});

// Reverse populate with virtuals
DepartmentSchema.virtual('categories', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'departmentId',
  justOne: false
});

module.exports = mongoose.model('Department', DepartmentSchema);
