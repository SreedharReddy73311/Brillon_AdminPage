const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
  departmentId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Department',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a category name'],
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

// Cascade delete domains when a category is deleted
CategorySchema.pre('remove', async function(next) {
  await this.model('Domain').deleteMany({ categoryId: this._id });
  next();
});

// Reverse populate with virtuals
CategorySchema.virtual('domains', {
  ref: 'Domain',
  localField: '_id',
  foreignField: 'categoryId',
  justOne: false
});

module.exports = mongoose.model('Category', CategorySchema);
