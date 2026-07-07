const mongoose = require('mongoose');

const FinalAssignmentSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Course',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add a final assignment title'],
    trim: true,
    maxlength: [100, 'Title can not be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  maxMarks: {
    type: Number,
    required: [true, 'Please add maximum marks for the final assignment']
  },
  questions: [{
    question: String,
    options: [String],
    correctAnswer: String
  }],
  interviewQuestion: {
    type: String,
    default: ''
  },
  idealAnswer: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('FinalAssignment', FinalAssignmentSchema);
