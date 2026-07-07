const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Course',
    required: true
  },
  videoId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Video',
    required: false
  },
  text: {
    type: String,
    required: [true, 'Please add note content']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Note', NoteSchema);
