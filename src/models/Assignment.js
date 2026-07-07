const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
  moduleId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Module',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add an assignment title'],
    trim: true,
    maxlength: [100, 'Title can not be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  maxMarks: {
    type: Number,
    required: [true, 'Please add maximum marks for the assignment']
  },
  questions: [{
    question: String,
    options: [String],
    correctAnswer: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Assignment', AssignmentSchema);
