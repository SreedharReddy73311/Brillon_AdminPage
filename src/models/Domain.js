const mongoose = require('mongoose');

const DomainSchema = new mongoose.Schema({
  categoryId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Category',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a domain name'],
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

// Cascade delete courses when a domain is deleted
DomainSchema.pre('remove', async function(next) {
  await this.model('Course').deleteMany({ domainId: this._id });
  next();
});

// Reverse populate with virtuals
DomainSchema.virtual('courses', {
  ref: 'Course',
  localField: '_id',
  foreignField: 'domainId',
  justOne: false
});

module.exports = mongoose.model('Domain', DomainSchema);
